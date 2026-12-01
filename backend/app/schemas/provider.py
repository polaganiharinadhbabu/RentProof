from pydantic import BaseModel


class ProviderCreate(BaseModel):
    user_id: int
    business_name: str
    phone: str
    specialization: str