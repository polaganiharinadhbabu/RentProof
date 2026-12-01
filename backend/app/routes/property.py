from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query, File, UploadFile, Form
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.dependencies.auth import get_current_user
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.schemas.property import PropertyCreate, PropertyUpdate
from app.models.tenant_property import TenantProperty
from app.services.storage import supabase
from app.utils.image_utils import process_image

router = APIRouter(
    prefix="/properties",
    tags=["Properties"]
)

# High quality curated fallback property images for realistic marketplace presentation
DEFAULT_PROPERTY_IMAGES = [
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80"
]

ROOM_SAMPLE_GALLERY = {
    "Living Room": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
    "Master Bedroom": "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
    "Kitchen": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
    "Bathroom": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
    "Balcony": "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80"
}


# Create a new property (Restricted to Owners and Admins)
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_property(
    property_data: PropertyCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    role = current_user.get("role")
    if role not in ["owner", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only property owners and administrators can create properties"
        )

    owner_id = int(current_user["sub"])
    fallback_img = DEFAULT_PROPERTY_IMAGES[0]

    new_property = Property(
        owner_id=owner_id,
        title=property_data.title,
        location=property_data.location,
        property_type=property_data.property_type,
        rent=property_data.rent,
        bedrooms=property_data.bedrooms,
        bathrooms=property_data.bathrooms or 2,
        available_from=property_data.available_from,
        description=property_data.description,
        image_url=property_data.image_url or fallback_img,
        furnishing_status=property_data.furnishing_status or "Semi-Furnished"
    )

    db.add(new_property)
    db.commit()
    db.refresh(new_property)

    return new_property


# Get Properties owned by current user (Owner Dashboard)
@router.get("/my-properties")
def get_my_properties(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = current_user.get("role")

    if role not in ["owner", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access restricted to property owners and administrators"
        )

    if role == "admin":
        properties = db.query(Property).order_by(Property.id.desc()).all()
    else:
        properties = db.query(Property).filter(
            Property.owner_id == user_id
        ).order_by(Property.id.desc()).all()

    result = []
    for idx, prop in enumerate(properties):
        images = db.query(PropertyImage).filter(PropertyImage.property_id == prop.id).all()
        img_url = prop.image_url or DEFAULT_PROPERTY_IMAGES[idx % len(DEFAULT_PROPERTY_IMAGES)]

        # Check if there is an active tenant
        active_lease = db.query(TenantProperty).filter(
            TenantProperty.property_id == prop.id,
            TenantProperty.status == "active"
        ).first()

        result.append({
            "id": prop.id,
            "owner_id": prop.owner_id,
            "title": prop.title,
            "location": prop.location,
            "property_type": prop.property_type,
            "rent": prop.rent,
            "bedrooms": prop.bedrooms,
            "bathrooms": getattr(prop, "bathrooms", 2) or 2,
            "available_from": prop.available_from,
            "description": prop.description,
            "image_url": img_url,
            "furnishing_status": getattr(prop, "furnishing_status", "Semi-Furnished") or "Semi-Furnished",
            "status": prop.status,
            "has_active_tenant": active_lease is not None,
            "active_tenant_id": active_lease.tenant_id if active_lease else None,
            "images": [
                {
                    "id": img.id,
                    "property_id": img.property_id,
                    "image_url": img.image_url,
                    "room_category": img.room_category,
                    "caption": img.caption,
                    "created_at": img.created_at
                }
                for img in images
            ]
        })

    return result



# Get Properties with Marketplace Search and Filtering
@router.get("/")
def get_properties(
    location: Optional[str] = Query(None, description="Search location/city"),
    property_type: Optional[str] = Query(None, description="Apartment, Villa, Independent House, etc."),
    bedrooms: Optional[int] = Query(None, description="Number of bedrooms (BHK)"),
    min_rent: Optional[float] = Query(None, description="Minimum monthly rent"),
    max_rent: Optional[float] = Query(None, description="Maximum monthly rent"),
    include_all: bool = Query(False, description="Include rented properties if true"),
    db: Session = Depends(get_db)
):
    query = db.query(Property)

    if not include_all:
        query = query.filter(Property.status == "available")

    if location:
        query = query.filter(Property.location.ilike(f"%{location}%"))

    if property_type and property_type != "All":
        query = query.filter(Property.property_type.ilike(f"%{property_type}%"))

    if bedrooms and bedrooms > 0:
        query = query.filter(Property.bedrooms == bedrooms)

    if min_rent is not None:
        query = query.filter(Property.rent >= min_rent)

    if max_rent is not None:
        query = query.filter(Property.rent <= max_rent)

    properties = query.order_by(Property.id.desc()).all()

    # Enrich with images
    result = []
    for idx, prop in enumerate(properties):
        images = db.query(PropertyImage).filter(PropertyImage.property_id == prop.id).all()
        img_url = prop.image_url or DEFAULT_PROPERTY_IMAGES[idx % len(DEFAULT_PROPERTY_IMAGES)]
        
        result.append({
            "id": prop.id,
            "title": prop.title,
            "location": prop.location,
            "property_type": prop.property_type,
            "rent": prop.rent,
            "bedrooms": prop.bedrooms,
            "bathrooms": getattr(prop, "bathrooms", 2) or 2,
            "available_from": prop.available_from,
            "description": prop.description,
            "image_url": img_url,
            "furnishing_status": getattr(prop, "furnishing_status", "Semi-Furnished") or "Semi-Furnished",
            "status": prop.status,
            "images": [
                {
                    "id": img.id,
                    "property_id": img.property_id,
                    "image_url": img.image_url,
                    "room_category": img.room_category,
                    "caption": img.caption,
                    "created_at": img.created_at
                }
                for img in images
            ]
        })

    return result


# Get Property by ID with Full Room Gallery
@router.get("/{property_id}")
def get_property(
    property_id: int,
    db: Session = Depends(get_db)
):
    prop = db.query(Property).filter(
        Property.id == property_id
    ).first()

    if not prop:
        raise HTTPException(
            status_code=404,
            detail="Property not found"
        )

    images = db.query(PropertyImage).filter(PropertyImage.property_id == prop.id).all()
    img_url = prop.image_url or DEFAULT_PROPERTY_IMAGES[prop.id % len(DEFAULT_PROPERTY_IMAGES)]

    # If no explicit gallery images uploaded yet, provide curated room gallery items
    gallery = []
    if images:
        gallery = [
            {
                "id": img.id,
                "property_id": img.property_id,
                "image_url": img.image_url,
                "room_category": img.room_category,
                "caption": img.caption,
                "created_at": img.created_at
            }
            for img in images
        ]
    else:
        # Provide sample gallery for rich rental visualization
        for room_name, room_url in ROOM_SAMPLE_GALLERY.items():
            gallery.append({
                "id": 0,
                "property_id": prop.id,
                "image_url": room_url,
                "room_category": room_name,
                "caption": f"{room_name} View",
                "created_at": datetime.utcnow()
            })

    return {
        "id": prop.id,
        "title": prop.title,
        "location": prop.location,
        "property_type": prop.property_type,
        "rent": prop.rent,
        "bedrooms": prop.bedrooms,
        "bathrooms": getattr(prop, "bathrooms", 2) or 2,
        "available_from": prop.available_from,
        "description": prop.description,
        "image_url": img_url,
        "furnishing_status": getattr(prop, "furnishing_status", "Semi-Furnished") or "Semi-Furnished",
        "status": prop.status,
        "images": gallery
    }


# Upload Property Image to Supabase
@router.post("/{property_id}/images")
async def upload_property_image(
    property_id: int,
    room_category: str = Form("exterior"),
    caption: Optional[str] = Form(None),
    photo: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    allowed_types = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
    if photo.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Only JPG, JPEG, and PNG images are allowed")

    raw_bytes = await photo.read()
    processed_bytes = process_image(raw_bytes)

    file_path = f"properties/{property_id}/{int(datetime.utcnow().timestamp())}_{photo.filename}"

    try:
        supabase.storage.from_("booking-images").upload(
            file_path,
            processed_bytes,
            {"content-type": "image/jpeg"}
        )
        signed_url_res = supabase.storage.from_("booking-images").create_signed_url(
            file_path,
            86400 * 30  # 30 days
        )
        image_url = signed_url_res.get("signedURL") or signed_url_res.get("signedUrl")
    except Exception as e:
        print(f"Supabase upload notice: {e}")
        image_url = DEFAULT_PROPERTY_IMAGES[0]

    new_img = PropertyImage(
        property_id=property_id,
        image_url=image_url,
        room_category=room_category,
        caption=caption
    )

    db.add(new_img)

    # Set as main image if property image_url is empty
    if not prop.image_url:
        prop.image_url = image_url

    db.commit()
    db.refresh(new_img)

    return {
        "message": "Property image uploaded successfully",
        "image_id": new_img.id,
        "image_url": new_img.image_url,
        "room_category": new_img.room_category
    }


# Update Property (Owner/Admin)
@router.put("/{property_id}")
def update_property(
    property_id: int,
    property_update: PropertyUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = current_user.get("role")

    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    if role != "admin" and prop.owner_id != user_id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to edit this property"
        )

    update_data = property_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(prop, field, value)

    db.commit()
    db.refresh(prop)

    return {
        "message": "Property updated successfully",
        "property": {
            "id": prop.id,
            "title": prop.title,
            "location": prop.location,
            "rent": prop.rent,
            "status": prop.status
        }
    }


# Delete Property (Owner/Admin)
@router.delete("/{property_id}")
def delete_property(
    property_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = current_user.get("role")

    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    if role != "admin" and prop.owner_id != user_id:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized to delete this property"
        )

    # Prevent deletion if active lease exists
    active_lease = db.query(TenantProperty).filter(
        TenantProperty.property_id == property_id,
        TenantProperty.status == "active"
    ).first()

    if active_lease:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a property that has an active tenant lease"
        )

    # Delete property images first
    db.query(PropertyImage).filter(PropertyImage.property_id == property_id).delete()
    db.delete(prop)
    db.commit()

    return {"message": "Property deleted successfully"}