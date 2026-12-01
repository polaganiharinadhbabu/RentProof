from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class InspectionRoomCreate(BaseModel):
    room_name: str
    notes: Optional[str] = None
    has_issues: bool = False
    issue_description: Optional[str] = None


class InspectionRoomResponse(BaseModel):
    id: int
    inspection_id: int
    room_name: str
    notes: Optional[str] = None
    has_issues: bool
    issue_description: Optional[str] = None
    image_url: Optional[str] = None
    ai_analysis: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class InspectionCreate(BaseModel):
    property_id: int
    inspection_type: str = "move_in"


class InspectionResponse(BaseModel):
    id: int
    property_id: int
    tenant_id: int
    inspection_type: str
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    rooms: List[InspectionRoomResponse] = []

    class Config:
        from_attributes = True
