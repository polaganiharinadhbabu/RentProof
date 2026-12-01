from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text, Boolean
from datetime import datetime
from app.database.database import Base


class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(Integer, primary_key=True, index=True)
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)
    tenant_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    inspection_type = Column(String, default="move_in", nullable=False)
    status = Column(String, default="in_progress", nullable=False)  # in_progress, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)


class InspectionRoom(Base):
    __tablename__ = "inspection_rooms"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(Integer, ForeignKey("inspections.id"), nullable=False)
    room_name = Column(String, nullable=False)  # Living Room, Bedroom, Kitchen, Bathroom, Balcony, Other
    notes = Column(Text, nullable=True)
    has_issues = Column(Boolean, default=False, nullable=False)
    issue_description = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    ai_analysis = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
