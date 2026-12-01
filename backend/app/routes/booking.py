from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.dependencies.auth import require_role
from app.dependencies.auth import get_current_user
from app.models.booking import Booking
from app.models.provider import Provider
from app.schemas.booking import BookingCreate


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)


# Customer creates booking
@router.post("/")
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("customer"))
):
    new_booking = Booking(
        customer_id=int(current_user["sub"]),
        service_id=booking_data.service_id,
        provider_id=booking_data.provider_id,
        address=booking_data.address,
        scheduled_date=booking_data.scheduled_date
    )

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return new_booking


# Get bookings
# Customer → their own bookings
# Provider → their assigned bookings
@router.get("/")
def get_bookings(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = current_user.get("role")

    if role == "customer":

        bookings = db.query(Booking).filter(
            Booking.customer_id == user_id
        ).all()

        return bookings

    if role == "provider":

        provider = db.query(Provider).filter(
            Provider.user_id == user_id
        ).first()

        if not provider:
            raise HTTPException(
                status_code=404,
                detail="Provider profile not found"
            )

        bookings = db.query(Booking).filter(
            Booking.provider_id == provider.id
        ).all()

        return bookings

    raise HTTPException(
        status_code=403,
        detail="Access denied"
    )


# Get booking by ID
@router.get("/{booking_id}")
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = (current_user.get("role") or "").lower()

    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if role in ["customer", "tenant"] and booking.customer_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied: unauthorized booking")

    if role == "provider":
        prov = db.query(Provider).filter(Provider.user_id == user_id).first()
        if not prov or booking.provider_id != prov.id:
            raise HTTPException(status_code=403, detail="Access denied: unauthorized booking")

    return booking


# Update booking
@router.put("/{booking_id}")
def update_booking(
    booking_id: int,
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    user_id = int(current_user["sub"])
    role = (current_user.get("role") or "").lower()

    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if role != "admin" and booking.customer_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    booking.service_id = booking_data.service_id
    booking.address = booking_data.address
    booking.scheduled_date = booking_data.scheduled_date

    db.commit()
    db.refresh(booking)

    return booking



# Provider accepts booking
@router.put("/{booking_id}/accept")
def accept_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("provider"))
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    provider = db.query(Provider).filter(
        Provider.user_id == int(current_user["sub"])
    ).first()

    if not provider:
        raise HTTPException(
            status_code=404,
            detail="Provider profile not found"
        )

    if booking.provider_id != provider.id:
        raise HTTPException(
            status_code=403,
            detail="You are not assigned to this booking"
        )

    if booking.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="Booking cannot be accepted"
        )

    booking.status = "accepted"

    db.commit()
    db.refresh(booking)

    return booking


# Provider starts booking
@router.put("/{booking_id}/start")
def start_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("provider"))
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    provider = db.query(Provider).filter(
        Provider.user_id == int(current_user["sub"])
    ).first()

    if not provider:
        raise HTTPException(
            status_code=404,
            detail="Provider profile not found"
        )

    if booking.provider_id != provider.id:
        raise HTTPException(
            status_code=403,
            detail="You are not assigned to this booking"
        )

    if booking.status != "accepted":
        raise HTTPException(
            status_code=400,
            detail="Booking must be accepted before starting"
        )

    booking.status = "in_progress"

    db.commit()
    db.refresh(booking)

    return booking


# Provider completes booking
@router.put("/{booking_id}/complete")
def complete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("provider"))
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    provider = db.query(Provider).filter(
        Provider.user_id == int(current_user["sub"])
    ).first()

    if not provider:
        raise HTTPException(
            status_code=404,
            detail="Provider profile not found"
        )

    if booking.provider_id != provider.id:
        raise HTTPException(
            status_code=403,
            detail="You are not assigned to this booking"
        )

    if booking.status != "in_progress":
        raise HTTPException(
            status_code=400,
            detail="Booking must be in progress before completing"
        )

    booking.status = "completed"

    db.commit()
    db.refresh(booking)

    return booking


# Delete booking
@router.delete("/{booking_id}")
def delete_booking(
    booking_id: int,
    db: Session = Depends(get_db)
):
    booking = db.query(Booking).filter(
        Booking.id == booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    db.delete(booking)
    db.commit()

    return {
        "message": "Booking deleted successfully"
    }