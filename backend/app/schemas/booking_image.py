from pydantic import BaseModel


class BookingImageResponse(BaseModel):
    id: int
    booking_id: int
    image_url: str
    image_type: str | None = None