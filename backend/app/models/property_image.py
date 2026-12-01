from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from datetime import datetime
from app.database.database import Base


class PropertyImage(Base):
    __tablename__ = "property_images"

    id = Column(Integer, primary_key=True, index=True)
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)
    image_url = Column(String, nullable=False)
    room_category = Column(String, default="exterior", nullable=False)  # exterior, living_room, bedroom, kitchen, bathroom, balcony, other
    caption = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
