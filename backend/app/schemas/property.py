from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel


class PropertyImageCreate(BaseModel):
    image_url: str
    room_category: str = "exterior"
    caption: Optional[str] = None


class PropertyImageResponse(BaseModel):
    id: int
    property_id: int
    image_url: str
    room_category: str
    caption: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PropertyCreate(BaseModel):
    title: str
    location: str
    property_type: str
    rent: float
    bedrooms: int
    bathrooms: Optional[int] = 2
    available_from: date
    description: Optional[str] = None
    image_url: Optional[str] = None
    furnishing_status: Optional[str] = "Semi-Furnished"


class PropertyResponse(BaseModel):
    id: int
    title: str
    location: str
    property_type: str
    rent: float
    bedrooms: int
    bathrooms: int
    available_from: date
    description: Optional[str] = None
    image_url: Optional[str] = None
    furnishing_status: Optional[str] = "Semi-Furnished"
    status: str
    images: List[PropertyImageResponse] = []

    class Config:
        from_attributes = True


class PropertyUpdate(BaseModel):
    title: Optional[str] = None
    location: Optional[str] = None
    property_type: Optional[str] = None
    rent: Optional[float] = None
    bedrooms: Optional[int] = None
    bathrooms: Optional[int] = None
    available_from: Optional[date] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    furnishing_status: Optional[str] = None
    status: Optional[str] = None