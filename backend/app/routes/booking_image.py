from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.dependencies.auth import get_current_user

from app.models.booking import Booking
from app.models.booking_image import BookingImage

from app.services.storage import supabase
from app.utils.image_utils import process_image

router = APIRouter(
    prefix="/booking-images",
    tags=["Booking Images"]
)


@router.post("/{booking_id}")
async def upload_booking_image(
    booking_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # Check booking
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    # Check whether the logged-in user owns the booking
    if booking.customer_id != int(current_user["sub"]):
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to upload images for this booking"
        )

    # Validate image type
    allowed_types = {
        "image/jpeg",
        "image/png"
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG and PNG images are allowed"
        )

    # Read image
    file_content = await file.read()
    file_content = process_image(file_content)

    # Validate file size (maximum 5 MB)
    max_size = 5 * 1024 * 1024

    if len(file_content) > max_size:
        raise HTTPException(
            status_code=400,
            detail="Image size must be less than 5 MB"
        )

    # Create file path
    file_path = f"{booking_id}/{file.filename}"

    # Upload to Supabase Storage
    supabase.storage.from_("booking-images").upload(
        file_path,
        file_content,
        {
            "content-type": file.content_type
        }
    )

    # Create a signed URL for the private image
    signed_url_response = supabase.storage.from_(
        "booking-images"
    ).create_signed_url(
        file_path,
        3600
    )

    image_url = signed_url_response["signedURL"]

    # Save image information in database
    new_image = BookingImage(
        booking_id=booking_id,
        image_url=image_url,
        image_type=file.content_type
    )

    db.add(new_image)
    db.commit()
    db.refresh(new_image)

    return {
        "message": "Image uploaded successfully",
        "image_id": new_image.id,
        "booking_id": booking_id,
        "image_url": image_url
    }