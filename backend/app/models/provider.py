from sqlalchemy import Column, Integer, String, ForeignKey

from app.database.database import Base


class Provider(Base):
    __tablename__ = "providers"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    business_name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    specialization = Column(String, nullable=False)
    status = Column(String, default="available", nullable=False)