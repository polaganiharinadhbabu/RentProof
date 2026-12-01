from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.dependencies.auth import get_current_user
from app.models.rental_request import RentalRequest
from app.models.property import Property
from app.models.tenant_property import TenantProperty
from app.models.user import User
from app.schemas.rental_request import RentalRequestCreate, RentalRequestReject
from app.services.notification import create_notification

router = APIRouter(
    prefix="/rental-requests",
    tags=["Rental Requests"]
)


# Create Rental Request
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_rental_request(
    request_data: RentalRequestCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    tenant_id = int(current_user["sub"])
    role = current_user.get("role", "customer")

    property_item = db.query(Property).filter(
        Property.id == request_data.property_id
    ).first()

    if not property_item:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    if property_item.status != "available":
        raise HTTPException(
            status_code=400,
            detail="Property is not available for rent"
        )

    # Prevent owner from requesting to rent their own property
    if property_item.owner_id == tenant_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot submit a rental request for a property you own"
        )

    # Prevent duplicate pending requests for the same property
    existing_request = db.query(RentalRequest).filter(
        RentalRequest.tenant_id == tenant_id,
        RentalRequest.property_id == request_data.property_id,
        RentalRequest.status == "pending"
    ).first()

    if existing_request:
        raise HTTPException(
            status_code=400,
            detail="You already have a pending rental request for this property"
        )

    tenant_user = db.query(User).filter(User.id == tenant_id).first()
    tenant_name = tenant_user.name if tenant_user else f"Applicant #{tenant_id}"

    try:
        new_request = RentalRequest(
            tenant_id=tenant_id,
            property_id=request_data.property_id,
            status="pending"
        )
        db.add(new_request)
        db.flush()

        # Notify Property Owner if property has an assigned owner
        if property_item.owner_id:
            create_notification(
                db=db,
                user_id=property_item.owner_id,
                title="New Rental Application",
                message=f"{tenant_name} has submitted a rental request for '{property_item.title}'.",
                type="rental_request",
                link="/owner-dashboard"
            )

        # Confirm to Tenant
        create_notification(
            db=db,
            user_id=tenant_id,
            title="Rental Request Submitted",
            message=f"Your application for '{property_item.title}' has been submitted for owner review.",
            type="rental_request",
            link="/my-rental"
        )

        db.commit()
        db.refresh(new_request)

        return {
            "message": "Rental request submitted successfully",
            "request_id": new_request.id,
            "property_id": new_request.property_id,
            "status": new_request.status,
            "created_at": new_request.created_at
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to submit rental request: {str(e)}"
        )


# Get Rental Requests
# Tenant/Customer -> views own submitted requests
# Owner -> views requests for properties they own
# Admin -> views all requests
@router.get("/")
def get_rental_requests(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = current_user.get("role", "customer").lower()

    if role == "admin":
        requests = db.query(RentalRequest).order_by(RentalRequest.created_at.desc()).all()
    elif role == "owner":
        # Owner only sees requests for their own properties
        requests = db.query(RentalRequest).join(
            Property, RentalRequest.property_id == Property.id
        ).filter(
            Property.owner_id == user_id
        ).order_by(RentalRequest.created_at.desc()).all()
    else:
        # Tenant/customer sees only their own requests
        requests = db.query(RentalRequest).filter(
            RentalRequest.tenant_id == user_id
        ).order_by(RentalRequest.created_at.desc()).all()

    # Enrich with property and tenant info
    enriched = []
    for req in requests:
        prop = db.query(Property).filter(Property.id == req.property_id).first()
        tenant = db.query(User).filter(User.id == req.tenant_id).first()
        enriched.append({
            "id": req.id,
            "tenant_id": req.tenant_id,
            "tenant_name": tenant.name if tenant else "Unknown Applicant",
            "tenant_email": tenant.email if tenant else "Unknown",
            "property_id": req.property_id,
            "property_title": prop.title if prop else "Unknown Property",
            "property_location": prop.location if prop else "Unknown Location",
            "property_rent": prop.rent if prop else 0,
            "status": req.status,
            "rejection_reason": req.rejection_reason,
            "created_at": req.created_at
        })

    return enriched


# Get Current Tenant's Active Rental
@router.get("/my-rental")
def get_my_rental(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])

    active_lease = db.query(TenantProperty).filter(
        TenantProperty.tenant_id == user_id,
        TenantProperty.status == "active"
    ).first()

    if not active_lease:
        return {
            "has_rental": False,
            "rental": None
        }

    prop = db.query(Property).filter(Property.id == active_lease.property_id).first()
    if not prop:
        return {
            "has_rental": False,
            "rental": None
        }

    owner = db.query(User).filter(User.id == prop.owner_id).first() if prop.owner_id else None

    return {
        "has_rental": True,
        "rental": {
            "lease_id": active_lease.id,
            "property_id": prop.id,
            "title": prop.title,
            "location": prop.location,
            "property_type": prop.property_type,
            "rent": prop.rent,
            "bedrooms": prop.bedrooms,
            "description": prop.description,
            "start_date": active_lease.start_date,
            "lease_status": active_lease.status,
            "property_status": prop.status,
            "owner_name": owner.name if owner else "Verified Owner",
            "owner_email": owner.email if owner else None
        }
    }


# Approve Rental Request
@router.put("/{request_id}/approve")
def approve_rental_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    current_user_id = int(current_user["sub"])
    role = current_user.get("role", "customer").lower()

    rental_request = db.query(RentalRequest).filter(
        RentalRequest.id == request_id
    ).first()

    if not rental_request:
        raise HTTPException(
            status_code=404,
            detail="Rental request not found"
        )

    # Customer/tenant must NOT be allowed to approve their own request
    if rental_request.tenant_id == current_user_id and role != "admin":
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to approve your own rental request"
        )

    property_item = db.query(Property).filter(
        Property.id == rental_request.property_id
    ).first()

    if not property_item:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    # Verify that the current user owns this property (or is admin)
    if role != "admin" and property_item.owner_id != current_user_id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to approve requests for properties you do not own"
        )

    if rental_request.status != "pending":
        raise HTTPException(
            status_code=400,
            detail=f"Rental request cannot be approved because it is currently '{rental_request.status}'"
        )

    try:
        # 1. Update request and property status
        rental_request.status = "approved"
        property_item.status = "rented"

        # 2. Create or activate active TenantProperty lease
        start_date = property_item.available_from or datetime.utcnow().date()
        tenant_property = TenantProperty(
            tenant_id=rental_request.tenant_id,
            property_id=rental_request.property_id,
            start_date=start_date,
            status="active"
        )
        db.add(tenant_property)

        # 3. Automatically reject any other pending requests for this now-rented property
        other_pending_requests = db.query(RentalRequest).filter(
            RentalRequest.property_id == rental_request.property_id,
            RentalRequest.id != rental_request.id,
            RentalRequest.status == "pending"
        ).all()

        for other_req in other_pending_requests:
            other_req.status = "rejected"
            other_req.rejection_reason = "Property has already been rented to another applicant."
            create_notification(
                db=db,
                user_id=other_req.tenant_id,
                title="Rental Application Update",
                message=f"Your application for '{property_item.title}' was closed because the property has been rented.",
                type="rental_rejection",
                link="/my-rental"
            )

        # 4. Notify the approved tenant
        create_notification(
            db=db,
            user_id=rental_request.tenant_id,
            title="Rental Application Approved! 🎉",
            message=f"Congratulations! Your rental request for '{property_item.title}' has been approved. You can now access your lease details and complete your digital move-in inspection.",
            type="rental_approval",
            link="/my-rental"
        )

        db.commit()
        db.refresh(rental_request)
        db.refresh(tenant_property)

        return {
            "message": "Rental request approved successfully",
            "request_id": rental_request.id,
            "property_id": rental_request.property_id,
            "tenant_id": rental_request.tenant_id,
            "status": rental_request.status,
            "lease_id": tenant_property.id,
            "start_date": str(tenant_property.start_date)
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to approve rental request: {str(e)}"
        )


# Reject Rental Request (Mandatory Rejection Reason Required)
@router.put("/{request_id}/reject")
def reject_rental_request(
    request_id: int,
    reject_data: RentalRequestReject,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    current_user_id = int(current_user["sub"])
    role = current_user.get("role", "customer").lower()

    if not reject_data.reason or not reject_data.reason.strip():
        raise HTTPException(
            status_code=400,
            detail="A rejection reason is mandatory"
        )

    rental_request = db.query(RentalRequest).filter(
        RentalRequest.id == request_id
    ).first()

    if not rental_request:
        raise HTTPException(
            status_code=404,
            detail="Rental request not found"
        )

    # Customer/tenant cannot reject requests on behalf of the owner
    if rental_request.tenant_id == current_user_id and role != "admin":
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to perform this action"
        )

    property_item = db.query(Property).filter(
        Property.id == rental_request.property_id
    ).first()

    if not property_item:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    # Verify that the current user owns this property (or is admin)
    if role != "admin" and property_item.owner_id != current_user_id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to reject requests for properties you do not own"
        )

    if rental_request.status != "pending":
        raise HTTPException(
            status_code=400,
            detail=f"Rental request cannot be rejected because it is currently '{rental_request.status}'"
        )

    try:
        reason_text = reject_data.reason.strip()
        rental_request.status = "rejected"
        rental_request.rejection_reason = reason_text

        # Notify tenant with the explicit rejection reason
        create_notification(
            db=db,
            user_id=rental_request.tenant_id,
            title="Rental Application Decision",
            message=f"Your application for '{property_item.title}' was rejected by the owner. Reason: {reason_text}",
            type="rental_rejection",
            link="/my-rental"
        )

        db.commit()
        db.refresh(rental_request)

        return {
            "message": "Rental request rejected successfully",
            "request_id": rental_request.id,
            "property_id": rental_request.property_id,
            "status": rental_request.status,
            "rejection_reason": rental_request.rejection_reason
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to reject rental request: {str(e)}"
        )