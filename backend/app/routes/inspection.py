import json
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Form, File, UploadFile
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.dependencies.auth import get_current_user
from app.models.inspection import Inspection, InspectionRoom
from app.models.tenant_property import TenantProperty
from app.models.property import Property
from app.schemas.inspection import InspectionCreate
from app.services.storage import supabase
from app.utils.image_utils import process_image
from app.services.ai_vision import vision_service

router = APIRouter(
    prefix="/inspections",
    tags=["Inspections"]
)


# Start or retrieve active inspection
@router.post("/", status_code=status.HTTP_201_CREATED)
def start_inspection(
    inspection_data: InspectionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    tenant_id = int(current_user["sub"])

    # Verify tenant has lease or permission for this property
    lease = db.query(TenantProperty).filter(
        TenantProperty.tenant_id == tenant_id,
        TenantProperty.property_id == inspection_data.property_id,
        TenantProperty.status == "active"
    ).first()

    if not lease:
        raise HTTPException(
            status_code=403,
            detail="You are not an active tenant of this property"
        )

    # Check for existing in_progress inspection
    existing = db.query(Inspection).filter(
        Inspection.tenant_id == tenant_id,
        Inspection.property_id == inspection_data.property_id,
        Inspection.status == "in_progress"
    ).first()

    if existing:
        return {
            "message": "Resuming existing in-progress inspection",
            "inspection_id": existing.id,
            "status": existing.status,
            "created_at": existing.created_at
        }

    new_inspection = Inspection(
        property_id=inspection_data.property_id,
        tenant_id=tenant_id,
        inspection_type=inspection_data.inspection_type,
        status="in_progress"
    )

    db.add(new_inspection)
    db.commit()
    db.refresh(new_inspection)

    return {
        "message": "Inspection started successfully",
        "inspection_id": new_inspection.id,
        "status": new_inspection.status,
        "created_at": new_inspection.created_at
    }


# Get all inspections for current tenant
@router.get("/")
def get_my_inspections(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    tenant_id = int(current_user["sub"])

    inspections = db.query(Inspection).filter(
        Inspection.tenant_id == tenant_id
    ).order_by(Inspection.created_at.desc()).all()

    result = []
    for insp in inspections:
        rooms = db.query(InspectionRoom).filter(
            InspectionRoom.inspection_id == insp.id
        ).all()
        prop = db.query(Property).filter(Property.id == insp.property_id).first()

        result.append({
            "id": insp.id,
            "property_id": insp.property_id,
            "property_title": prop.title if prop else "Unknown",
            "inspection_type": insp.inspection_type,
            "status": insp.status,
            "created_at": insp.created_at,
            "completed_at": insp.completed_at,
            "room_count": len(rooms),
            "issue_count": sum(1 for r in rooms if r.has_issues)
        })

    return result


# Get inspection details with rooms
@router.get("/{inspection_id}")
def get_inspection_details(
    inspection_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    tenant_id = int(current_user["sub"])
    role = current_user.get("role")

    inspection = db.query(Inspection).filter(
        Inspection.id == inspection_id
    ).first()

    if not inspection:
        raise HTTPException(
            status_code=404,
            detail="Inspection not found"
        )

    if inspection.tenant_id != tenant_id and role not in ["admin", "owner"]:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    rooms = db.query(InspectionRoom).filter(
        InspectionRoom.inspection_id == inspection_id
    ).order_by(InspectionRoom.created_at.asc()).all()

    prop = db.query(Property).filter(Property.id == inspection.property_id).first()

    return {
        "id": inspection.id,
        "property_id": inspection.property_id,
        "property_title": prop.title if prop else "Unknown Property",
        "property_location": prop.location if prop else "",
        "tenant_id": inspection.tenant_id,
        "inspection_type": inspection.inspection_type,
        "status": inspection.status,
        "created_at": inspection.created_at,
        "completed_at": inspection.completed_at,
        "rooms": [
            {
                "id": r.id,
                "room_name": r.room_name,
                "notes": r.notes,
                "has_issues": r.has_issues,
                "issue_description": r.issue_description,
                "image_url": r.image_url,
                "ai_analysis": json.loads(r.ai_analysis) if r.ai_analysis else None,
                "created_at": r.created_at
            }
            for r in rooms
        ]
    }


# Add or record a room inspection with optional photo upload
@router.post("/{inspection_id}/rooms")
async def add_inspection_room(
    inspection_id: int,
    room_name: str = Form(...),
    notes: Optional[str] = Form(None),
    has_issues: bool = Form(False),
    issue_description: Optional[str] = Form(None),
    photo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    tenant_id = int(current_user["sub"])

    inspection = db.query(Inspection).filter(
        Inspection.id == inspection_id
    ).first()

    if not inspection:
        raise HTTPException(
            status_code=404,
            detail="Inspection not found"
        )

    if inspection.tenant_id != tenant_id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to update this inspection"
        )

    image_url = None
    ai_result_str = None

    if photo and photo.filename:
        allowed_types = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
        if photo.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, JPEG, and PNG images are supported"
            )

        raw_bytes = await photo.read()
        processed_bytes = process_image(raw_bytes)

        file_path = f"inspections/{inspection_id}/{datetime.utcnow().timestamp()}_{photo.filename}"

        # Upload to Supabase
        try:
            supabase.storage.from_("booking-images").upload(
                file_path,
                processed_bytes,
                {"content-type": "image/jpeg"}
            )
            signed_url_res = supabase.storage.from_("booking-images").create_signed_url(
                file_path,
                86400 * 7  # 7 days signed validity
            )
            image_url = signed_url_res.get("signedURL") or signed_url_res.get("signedUrl")
        except Exception as e:
            # Fallback or error logging
            print(f"Supabase upload warning: {e}")

        # AI Vision analysis abstraction
        ai_analysis = vision_service.analyze_property_image(
            image_bytes=processed_bytes,
            room_name=room_name,
            notes=notes or issue_description
        )
        ai_result_str = json.dumps(ai_analysis)
    elif notes or issue_description:
        ai_analysis = vision_service.analyze_property_image(
            image_bytes=b"",
            room_name=room_name,
            notes=notes or issue_description
        )
        ai_result_str = json.dumps(ai_analysis)

    new_room = InspectionRoom(
        inspection_id=inspection_id,
        room_name=room_name,
        notes=notes,
        has_issues=has_issues,
        issue_description=issue_description,
        image_url=image_url,
        ai_analysis=ai_result_str
    )

    db.add(new_room)
    db.commit()
    db.refresh(new_room)

    return {
        "message": f"Room '{room_name}' added to inspection successfully",
        "room_id": new_room.id,
        "image_url": new_room.image_url,
        "ai_analysis": json.loads(new_room.ai_analysis) if new_room.ai_analysis else None
    }


# Complete inspection
@router.put("/{inspection_id}/complete")
def complete_inspection(
    inspection_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    tenant_id = int(current_user["sub"])

    inspection = db.query(Inspection).filter(
        Inspection.id == inspection_id
    ).first()

    if not inspection:
        raise HTTPException(
            status_code=404,
            detail="Inspection not found"
        )

    if inspection.tenant_id != tenant_id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to complete this inspection"
        )

    inspection.status = "completed"
    inspection.completed_at = datetime.utcnow()

    # Notify Property Owner
    prop = db.query(Property).filter(Property.id == inspection.property_id).first()
    if prop and prop.owner_id:
        from app.services.notification import create_notification
        create_notification(
            db=db,
            user_id=prop.owner_id,
            title="Move-In Inspection Completed",
            message=f"The tenant has completed their digital move-in inspection for '{prop.title}'.",
            type="inspection",
            link="/owner-dashboard"
        )

    db.commit()
    db.refresh(inspection)

    return {

        "message": "Inspection completed successfully",
        "inspection_id": inspection.id,
        "status": inspection.status,
        "completed_at": inspection.completed_at
    }
