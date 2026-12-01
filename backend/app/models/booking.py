from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from datetime import datetime

from app.database.database import Base


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)

    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    provider_id = Column(Integer, ForeignKey("providers.id"), nullable=True)
    status = Column(String, default="pending", nullable=False)
    address = Column(String, nullable=False)
    scheduled_date = Column(DateTime, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)