from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.models.service import Service
from app.schemas.service import ServiceCreate


router = APIRouter(
    prefix="/services",
    tags=["Services"]
)
@router.post("/")
def create_service(
    service_data: ServiceCreate,
    db: Session = Depends(get_db)
):
    new_service = Service(
        name=service_data.name,
        description=service_data.description,
        category=service_data.category
    )

    db.add(new_service)
    db.commit()
    db.refresh(new_service)

    return new_service

@router.get("/")
def get_services(
    db: Session = Depends(get_db)
):
    services = db.query(Service).all()

    return services

@router.get("/{service_id}")
def get_service(
    service_id: int,
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if not service:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    return service
@router.put("/{service_id}")
def update_service(
    service_id: int,
    service_data: ServiceCreate,
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if not service:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    service.name = service_data.name
    service.description = service_data.description
    service.category = service_data.category

    db.commit()
    db.refresh(service)

    return service

@router.delete("/{service_id}")
def delete_service(
    service_id: int,
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if not service:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    db.delete(service)
    db.commit()

    return {
        "message": "Service deleted successfully"
    }