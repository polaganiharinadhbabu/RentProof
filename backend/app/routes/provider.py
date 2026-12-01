from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.models.provider import Provider
from app.schemas.provider import ProviderCreate


router = APIRouter(
    prefix="/providers",
    tags=["Providers"]
)


# Create provider
@router.post("/")
def create_provider(
    provider_data: ProviderCreate,
    db: Session = Depends(get_db)
):
    new_provider = Provider(
        user_id=provider_data.user_id,
        business_name=provider_data.business_name,
        phone=provider_data.phone,
        specialization=provider_data.specialization
    )

    db.add(new_provider)
    db.commit()
    db.refresh(new_provider)

    return new_provider


# Get all providers
@router.get("/")
def get_providers(
    db: Session = Depends(get_db)
):
    providers = db.query(Provider).all()

    return providers


# Get provider by ID
@router.get("/{provider_id}")
def get_provider(
    provider_id: int,
    db: Session = Depends(get_db)
):
    provider = db.query(Provider).filter(
        Provider.id == provider_id
    ).first()

    if not provider:
        raise HTTPException(
            status_code=404,
            detail="Provider not found"
        )

    return provider


# Update provider
@router.put("/{provider_id}")
def update_provider(
    provider_id: int,
    provider_data: ProviderCreate,
    db: Session = Depends(get_db)
):
    provider = db.query(Provider).filter(
        Provider.id == provider_id
    ).first()

    if not provider:
        raise HTTPException(
            status_code=404,
            detail="Provider not found"
        )

    provider.user_id = provider_data.user_id
    provider.business_name = provider_data.business_name
    provider.phone = provider_data.phone
    provider.specialization = provider_data.specialization

    db.commit()
    db.refresh(provider)

    return provider


# Delete provider
@router.delete("/{provider_id}")
def delete_provider(
    provider_id: int,
    db: Session = Depends(get_db)
):
    provider = db.query(Provider).filter(
        Provider.id == provider_id
    ).first()

    if not provider:
        raise HTTPException(
            status_code=404,
            detail="Provider not found"
        )

    db.delete(provider)
    db.commit()

    return {
        "message": "Provider deleted successfully"
    }