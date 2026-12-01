from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Date
from datetime import datetime
from app.database.database import Base


class TenantProperty(Base):
    __tablename__ = "tenant_properties"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)
    start_date = Column(Date, nullable=False)
    status = Column(String, default="active", nullable=False)  # active, ended
    created_at = Column(DateTime, default=datetime.utcnow)
