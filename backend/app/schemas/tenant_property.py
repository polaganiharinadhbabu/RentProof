from datetime import date, datetime
from pydantic import BaseModel
from app.schemas.property import PropertyCreate


class TenantPropertyBase(BaseModel):
    property_id: int
    start_date: date
    status: str = "active"


class TenantPropertyResponse(BaseModel):
    id: int
    tenant_id: int
    property_id: int
    start_date: date
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
