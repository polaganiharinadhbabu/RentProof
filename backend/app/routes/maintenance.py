from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Form, File, UploadFile
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.dependencies.auth import get_current_user, require_role
from app.models.maintenance_request import MaintenanceRequest
from app.models.tenant_property import TenantProperty
from app.models.property import Property
from app.models.provider import Provider
from app.models.service import Service
from app.models.user import User
from app.schemas.maintenance_request import MaintenanceRequestCreate
from app.services.storage import supabase
from app.utils.image_utils import process_image
from app.services.notification import create_notification

router = APIRouter(

    prefix="/maintenance",
    tags=["Maintenance Requests"]
)


# Create a new maintenance request (Supports JSON and Form with Photo)
@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_maintenance_request(
    property_id: int = Form(...),
    category: str = Form(...),
    description: str = Form(...),
    service_id: Optional[int] = Form(None),
    provider_id: Optional[int] = Form(None),
    photo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    tenant_id = int(current_user["sub"])

    # Verify property exists
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    # Verify tenant has active lease or is tenant of property
    lease = db.query(TenantProperty).filter(
        TenantProperty.tenant_id == tenant_id,
        TenantProperty.property_id == property_id,
        TenantProperty.status == "active"
    ).first()

    if not lease:
        raise HTTPException(
            status_code=403,
            detail="You can only raise maintenance requests for your currently rented property"
        )

    # Auto-match service if not explicitly provided
    assigned_service_id = service_id
    if not assigned_service_id:
        matched_service = db.query(Service).filter(
            Service.category.ilike(f"%{category}%") | Service.name.ilike(f"%{category}%")
        ).first()
        if matched_service:
            assigned_service_id = matched_service.id

    # Auto-match provider if not explicitly provided
    assigned_provider_id = provider_id
    req_status = "pending"
    if not assigned_provider_id:
        matched_provider = db.query(Provider).filter(
            Provider.specialization.ilike(f"%{category}%"),
            Provider.status == "available"
        ).first()
        if matched_provider:
            assigned_provider_id = matched_provider.id
            req_status = "assigned"
    else:
        req_status = "assigned"

    image_url = None
    if photo and photo.filename:
        allowed_types = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
        if photo.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, JPEG, and PNG images are allowed"
            )

        raw_bytes = await photo.read()
        processed_bytes = process_image(raw_bytes)
        file_path = f"maintenance/{tenant_id}_{int(datetime.utcnow().timestamp())}_{photo.filename}"

        try:
            supabase.storage.from_("booking-images").upload(
                file_path,
                processed_bytes,
                {"content-type": "image/jpeg"}
            )
            signed_url_res = supabase.storage.from_("booking-images").create_signed_url(
                file_path,
                86400 * 7
            )
            image_url = signed_url_res.get("signedURL") or signed_url_res.get("signedUrl")
        except Exception as e:
            print(f"Supabase storage notice: {e}")

    new_maintenance = MaintenanceRequest(
        tenant_id=tenant_id,
        property_id=property_id,
        service_id=assigned_service_id,
        provider_id=assigned_provider_id,
        category=category,
        description=description,
        status=req_status,
        image_url=image_url
    )

    db.add(new_maintenance)
    db.flush()

    # Notify Tenant
    create_notification(
        db=db,
        user_id=tenant_id,
        title="Maintenance Request Submitted",
        message=f"Your {category} issue for '{prop.title}' has been submitted for review.",
        type="maintenance",
        link="/maintenance"
    )

    # Notify Property Owner
    if prop.owner_id:
        create_notification(
            db=db,
            user_id=prop.owner_id,
            title="Tenant Maintenance Report",
            message=f"A tenant reported a {category} issue for your property '{prop.title}'.",
            type="maintenance",
            link="/owner-dashboard"
        )

    # Notify Assigned Provider if any
    if assigned_provider_id:
        prov = db.query(Provider).filter(Provider.id == assigned_provider_id).first()
        if prov:
            create_notification(
                db=db,
                user_id=prov.user_id,
                title="New Maintenance Job Assigned",
                message=f"You have been assigned to handle a {category} request at {prop.title}.",
                type="maintenance",
                link="/provider-dashboard"
            )

    db.commit()
    db.refresh(new_maintenance)

    return {
        "message": "Maintenance request submitted successfully",
        "maintenance_id": new_maintenance.id,
        "status": new_maintenance.status,
        "provider_id": new_maintenance.provider_id,
        "category": new_maintenance.category,
        "created_at": new_maintenance.created_at
    }


# Get Maintenance Requests
@router.get("/")
def get_maintenance_requests(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = (current_user.get("role") or "customer").lower()

    if role in ["customer", "tenant"]:
        requests = db.query(MaintenanceRequest).filter(
            MaintenanceRequest.tenant_id == user_id
        ).order_by(MaintenanceRequest.created_at.desc()).all()
    elif role == "owner":
        # Owner views requests for properties they own
        owner_props = db.query(Property.id).filter(Property.owner_id == user_id).all()
        prop_ids = [p[0] for p in owner_props]
        requests = db.query(MaintenanceRequest).filter(
            MaintenanceRequest.property_id.in_(prop_ids)
        ).order_by(MaintenanceRequest.created_at.desc()).all()
    elif role == "provider":
        provider = db.query(Provider).filter(Provider.user_id == user_id).first()
        if not provider:
            return []
        # Return requests explicitly assigned to this provider OR open unassigned requests matching category/specialization
        is_general = "general" in (provider.specialization or "").lower()
        if is_general:
            filter_condition = (MaintenanceRequest.provider_id == provider.id) | (
                (MaintenanceRequest.provider_id == None) &
                (MaintenanceRequest.status.in_(["pending", "assigned"]))
            )
        else:
            spec = provider.specialization or ""
            filter_condition = (MaintenanceRequest.provider_id == provider.id) | (
                (MaintenanceRequest.provider_id == None) &
                (MaintenanceRequest.status.in_(["pending", "assigned"])) &
                (MaintenanceRequest.category.ilike(f"%{spec}%"))
            )
        requests = db.query(MaintenanceRequest).filter(filter_condition).order_by(MaintenanceRequest.created_at.desc()).all()
    else:
        # Admin
        requests = db.query(MaintenanceRequest).order_by(MaintenanceRequest.created_at.desc()).all()


    enriched = []
    for req in requests:
        prop = db.query(Property).filter(Property.id == req.property_id).first()
        service = db.query(Service).filter(Service.id == req.service_id).first() if req.service_id else None
        prov = db.query(Provider).filter(Provider.id == req.provider_id).first() if req.provider_id else None
        tenant = db.query(User).filter(User.id == req.tenant_id).first()

        enriched.append({
            "id": req.id,
            "tenant_id": req.tenant_id,
            "tenant_name": tenant.name if tenant else "Tenant",
            "property_id": req.property_id,
            "property_title": prop.title if prop else "Unknown Property",
            "property_location": prop.location if prop else "Unknown Location",
            "service_id": req.service_id,
            "service_name": service.name if service else req.category,
            "provider_id": req.provider_id,
            "provider_name": prov.business_name if prov else "Unassigned",
            "category": req.category,
            "description": req.description,
            "status": req.status,
            "image_url": req.image_url,
            "repair_image_url": req.repair_image_url,
            "created_at": req.created_at,
            "updated_at": req.updated_at
        })

    return enriched


# Get single maintenance request details
@router.get("/{maintenance_id}")
def get_maintenance_request(
    maintenance_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == maintenance_id
    ).first()

    if not req:
        raise HTTPException(status_code=404, detail="Maintenance request not found")

    prop = db.query(Property).filter(Property.id == req.property_id).first()
    service = db.query(Service).filter(Service.id == req.service_id).first() if req.service_id else None
    prov = db.query(Provider).filter(Provider.id == req.provider_id).first() if req.provider_id else None
    tenant = db.query(User).filter(User.id == req.tenant_id).first()

    return {
        "id": req.id,
        "tenant_id": req.tenant_id,
        "tenant_name": tenant.name if tenant else "Tenant",
        "property_id": req.property_id,
        "property_title": prop.title if prop else "Unknown Property",
        "property_location": prop.location if prop else "Unknown Location",
        "service_id": req.service_id,
        "service_name": service.name if service else req.category,
        "provider_id": req.provider_id,
        "provider_name": prov.business_name if prov else "Unassigned",
        "category": req.category,
        "description": req.description,
        "status": req.status,
        "image_url": req.image_url,
        "repair_image_url": req.repair_image_url,
        "created_at": req.created_at,
        "updated_at": req.updated_at
    }


# Provider accepts maintenance request
@router.put("/{maintenance_id}/accept")
def accept_maintenance_request(
    maintenance_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("provider"))
):
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == maintenance_id
    ).first()

    if not req:
        raise HTTPException(status_code=404, detail="Maintenance request not found")

    provider = db.query(Provider).filter(
        Provider.user_id == int(current_user["sub"])
    ).first()

    if not provider:
        raise HTTPException(status_code=404, detail="Provider profile not found")

    if req.provider_id and req.provider_id != provider.id:
        raise HTTPException(status_code=403, detail="You are not assigned to this job")

    # If unassigned, assign to this accepting provider
    if not req.provider_id:
        req.provider_id = provider.id

    if req.status not in ["pending", "assigned"]:
        raise HTTPException(status_code=400, detail="Maintenance request cannot be accepted in current state")

    req.status = "accepted"

    # Notify Tenant
    create_notification(
        db=db,
        user_id=req.tenant_id,
        title="Maintenance Request Accepted",
        message=f"{provider.business_name} has accepted your '{req.category}' request and will begin service soon.",
        type="maintenance",
        link="/maintenance"
    )

    db.commit()
    db.refresh(req)

    return {"message": "Maintenance request accepted successfully", "status": req.status}


# Provider rejects / declines maintenance request
@router.put("/{maintenance_id}/reject")
def reject_maintenance_request(
    maintenance_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("provider"))
):
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == maintenance_id
    ).first()

    if not req:
        raise HTTPException(status_code=404, detail="Maintenance request not found")

    provider = db.query(Provider).filter(
        Provider.user_id == int(current_user["sub"])
    ).first()

    if not provider:
        raise HTTPException(status_code=404, detail="Provider profile not found")

    if req.provider_id and req.provider_id != provider.id:
        raise HTTPException(status_code=403, detail="You are not assigned to this job")

    # Unassign and return to pending so another provider can take it
    req.provider_id = None
    req.status = "pending"

    create_notification(
        db=db,
        user_id=req.tenant_id,
        title="Maintenance Request Update",
        message=f"A technician was unavailable for your '{req.category}' request. The request has been returned to the pool for another specialist.",
        type="maintenance",
        link="/maintenance"
    )

    db.commit()
    db.refresh(req)

    return {"message": "Maintenance job declined and returned to available pool", "status": req.status}


# Provider starts maintenance request
@router.put("/{maintenance_id}/start")
@router.put("/{maintenance_id}/in-progress")
def start_maintenance_request(
    maintenance_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("provider"))
):
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == maintenance_id
    ).first()

    if not req:
        raise HTTPException(status_code=404, detail="Maintenance request not found")

    provider = db.query(Provider).filter(
        Provider.user_id == int(current_user["sub"])
    ).first()

    if not provider or req.provider_id != provider.id:
        raise HTTPException(status_code=403, detail="You are not assigned to this job")

    if req.status != "accepted":
        raise HTTPException(status_code=400, detail="Job must be accepted before starting")

    req.status = "in_progress"

    create_notification(
        db=db,
        user_id=req.tenant_id,
        title="Maintenance In Progress 🔧",
        message=f"Technician has begun working on your '{req.category}' request.",
        type="maintenance",
        link="/maintenance"
    )

    db.commit()
    db.refresh(req)

    return {"message": "Maintenance job started", "status": req.status}


# Provider completes maintenance request
@router.put("/{maintenance_id}/complete")
def complete_maintenance_request(
    maintenance_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("provider"))
):
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == maintenance_id
    ).first()

    if not req:
        raise HTTPException(status_code=404, detail="Maintenance request not found")

    provider = db.query(Provider).filter(
        Provider.user_id == int(current_user["sub"])
    ).first()

    if not provider or req.provider_id != provider.id:
        raise HTTPException(status_code=403, detail="You are not assigned to this job")

    if req.status != "in_progress":
        raise HTTPException(status_code=400, detail="Job must be in progress before completing")

    req.status = "completed"

    create_notification(
        db=db,
        user_id=req.tenant_id,
        title="Maintenance Completed ✅",
        message=f"Your '{req.category}' maintenance request has been marked as completed. Please review.",
        type="maintenance",
        link="/maintenance"
    )

    db.commit()
    db.refresh(req)

    return {"message": "Maintenance job completed successfully", "status": req.status}


# Upload Repair Photo (Before/After)
@router.post("/{maintenance_id}/upload-repair-photo")
async def upload_repair_photo(
    maintenance_id: int,
    photo: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == maintenance_id
    ).first()

    if not req:
        raise HTTPException(status_code=404, detail="Maintenance request not found")

    allowed_types = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
    if photo.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only JPG, JPEG, and PNG images are allowed")

    raw_bytes = await photo.read()
    processed_bytes = process_image(raw_bytes)
    file_path = f"repairs/{maintenance_id}_{int(datetime.utcnow().timestamp())}_{photo.filename}"

    try:
        supabase.storage.from_("booking-images").upload(
            file_path,
            processed_bytes,
            {"content-type": "image/jpeg"}
        )
        signed_url_res = supabase.storage.from_("booking-images").create_signed_url(
            file_path,
            86400 * 7
        )
        repair_url = signed_url_res.get("signedURL") or signed_url_res.get("signedUrl")
    except Exception as e:
        print(f"Supabase storage repair upload warning: {e}")
        repair_url = None

    req.repair_image_url = repair_url

    create_notification(
        db=db,
        user_id=req.tenant_id,
        title="Repair Evidence Uploaded 📸",
        message=f"Technician uploaded photo proof of completed work for your '{req.category}' request.",
        type="maintenance",
        link="/maintenance"
    )

    db.commit()
    db.refresh(req)

    return {
        "message": "Repair photo uploaded successfully",
        "repair_image_url": req.repair_image_url
    }

