from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class MaintenanceRequestCreate(BaseModel):
    property_id: int
    category: str  # AC Repair, Plumbing, Electrical, Cleaning, Carpentry, Appliance Repair, Other
    description: str
    service_id: Optional[int] = None
    provider_id: Optional[int] = None


class MaintenanceStatusUpdate(BaseModel):
    status: str  # pending, assigned, accepted, in_progress, completed, cancelled
    provider_id: Optional[int] = None


class MaintenanceRequestResponse(BaseModel):
    id: int
    tenant_id: int
    property_id: int
    service_id: Optional[int] = None
    provider_id: Optional[int] = None
    category: str
    description: str
    status: str
    image_url: Optional[str] = None
    repair_image_url: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
