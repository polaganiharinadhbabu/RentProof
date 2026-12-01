from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from datetime import datetime

from app.database.database import Base


class BookingImage(Base):
    __tablename__ = "booking_images"

    id = Column(Integer, primary_key=True, index=True)

    booking_id = Column(
        Integer,
        ForeignKey("bookings.id"),
        nullable=False
    )

    image_url = Column(String, nullable=False)

    image_type = Column(String, nullable=True)

    uploaded_at = Column(
        DateTime,
        default=datetime.utcnow
    )