from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt

from app.core.config import JWT_SECRET_KEY, JWT_ALGORITHM


security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        return payload

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


def normalize_role(role: str) -> str:
    r = (role or "").strip().lower()
    if r in ["tenant", "customer"]:
        return "tenant"
    return r


def require_role(required_role: str):
    def role_checker(
        current_user=Depends(get_current_user)
    ):
        user_role = normalize_role(current_user.get("role"))
        target_role = normalize_role(required_role)

        # Admin has access to administrative and owner workflows
        if user_role == "admin":
            return current_user

        if user_role != target_role:
            raise HTTPException(
                status_code=403,
                detail="Access denied: unauthorized role"
            )

        return current_user

    return role_checker


def require_roles(*allowed_roles: str):
    def role_checker(
        current_user=Depends(get_current_user)
    ):
        user_role = normalize_role(current_user.get("role"))
        normalized_allowed = {normalize_role(r) for r in allowed_roles}

        if user_role == "admin" or user_role in normalized_allowed:
            return current_user

        raise HTTPException(
            status_code=403,
            detail="Access denied: unauthorized role"
        )

    return role_checker