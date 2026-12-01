from datetime import datetime

from pydantic import BaseModel


class BookingCreate(BaseModel):
    service_id: int
    address: str
    scheduled_date: datetime
    provider_id: int | None = None