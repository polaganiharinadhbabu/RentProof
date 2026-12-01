from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.models.review import Review
from app.models.booking import Booking
from app.schemas.review import ReviewCreate
from app.dependencies.auth import get_current_user

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)


# Create review
@router.post("/")
def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    customer_id = int(current_user["sub"])

    booking = db.query(Booking).filter(
        Booking.id == review_data.booking_id
    ).first()

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if booking.customer_id != customer_id:
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to review this booking"
        )

    if booking.status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Review can only be added after booking is completed"
        )

    new_review = Review(
        booking_id=review_data.booking_id,
        customer_id=customer_id,
        rating=review_data.rating,
        comment=review_data.comment
    )

    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    return new_review


# Get all reviews
@router.get("/")
def get_reviews(
    db: Session = Depends(get_db)
):
    reviews = db.query(Review).all()

    return reviews


# Get review by ID
@router.get("/{review_id}")
def get_review(
    review_id: int,
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(
        Review.id == review_id
    ).first()

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    return review


# Update review
@router.put("/{review_id}")
def update_review(
    review_id: int,
    review_data: ReviewCreate,
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(
        Review.id == review_id
    ).first()

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    review.booking_id = review_data.booking_id
    review.customer_id = review_data.customer_id
    review.rating = review_data.rating
    review.comment = review_data.comment

    db.commit()
    db.refresh(review)

    return review


# Delete review
@router.delete("/{review_id}")
def delete_review(
    review_id: int,
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(
        Review.id == review_id
    ).first()

    if not review:
        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    db.delete(review)
    db.commit()

    return {
        "message": "Review deleted successfully"
    }