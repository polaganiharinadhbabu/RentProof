from sqlalchemy import Column, Integer, String, Text, Date, Float, ForeignKey
from app.database.database import Base


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    title = Column(String, nullable=False)
    location = Column(String, nullable=False)
    property_type = Column(String, nullable=False)
    rent = Column(Float, nullable=False)
    bedrooms = Column(Integer, nullable=False)
    bathrooms = Column(Integer, default=2, nullable=False)
    available_from = Column(Date, nullable=False)
    description = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    furnishing_status = Column(String, default="Semi-Furnished", nullable=True)
    status = Column(String, default="available", nullable=False)