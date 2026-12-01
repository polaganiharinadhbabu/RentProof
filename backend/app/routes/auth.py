from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, LoginRequest
from app.services.auth import hash_password, verify_password, create_access_token


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


from app.models.provider import Provider
from app.services.notification import create_notification


@router.post("/register")
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    role_normalized = user_data.role.strip().lower()
    if role_normalized == "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin accounts cannot be registered publicly"
        )

    allowed_roles = ["customer", "tenant", "owner", "provider"]
    if role_normalized not in allowed_roles:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid role. Allowed roles are: {', '.join(allowed_roles)}"
        )

    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=role_normalized
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # If provider, ensure a provider profile exists
    if role_normalized == "provider":
        existing_prov = db.query(Provider).filter(Provider.user_id == new_user.id).first()
        if not existing_prov:
            prov = Provider(
                user_id=new_user.id,
                business_name=f"{new_user.name} Services",
                phone="Not provided",
                specialization="General Maintenance",
                status="available"
            )
            db.add(prov)
            db.commit()

    # Welcome notification
    create_notification(
        db,
        user_id=new_user.id,
        title="Welcome to RentProof!",
        message=f"Welcome {new_user.name}! Your {role_normalized} account is ready.",
        type="general",
        link="/profile"
    )
    db.commit()

    return {
        "message": "User registered successfully",
        "user_id": new_user.id,
        "role": new_user.role
    }


@router.post("/login")
def login(user_data: LoginRequest, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(
        user_id=user.id,
        role=user.role,
        name=user.name,
        email=user.email
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }