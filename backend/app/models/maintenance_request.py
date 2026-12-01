from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text
from datetime import datetime
from app.database.database import Base


class MaintenanceRequest(Base):
    __tablename__ = "maintenance_requests"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=True)
    provider_id = Column(Integer, ForeignKey("providers.id"), nullable=True)
    category = Column(String, nullable=False)  # AC Repair, Plumbing, Electrical, Cleaning, Carpentry, Appliance Repair, Other
    description = Column(Text, nullable=False)
    status = Column(String, default="pending", nullable=False)  # pending, assigned, accepted, in_progress, completed, cancelled
    image_url = Column(String, nullable=True)
    repair_image_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
