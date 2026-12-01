from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class RentalRequestCreate(BaseModel):
    property_id: int


class RentalRequestReject(BaseModel):
    reason: str


class RentalRequestResponse(BaseModel):
    id: int
    tenant_id: int
    property_id: int
    status: str
    rejection_reason: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True