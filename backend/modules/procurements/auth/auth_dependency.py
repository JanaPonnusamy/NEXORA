from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from modules.procurements.auth.jwt_handler import verify_token
from modules.procurements.auth.permissions import ROLE_PERMISSIONS

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        token = credentials.credentials

        payload = verify_token(token)

        return {
            "user_id": payload.get("user_id"),
            "username": payload.get("username"),
            "role": payload.get("role")
        }

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )


def require_roles(*allowed_roles):

    def role_checker(user=Depends(get_current_user)):

        if user["role"] not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )

        return user

    return role_checker


def require_permission(permission_name: str):

    def permission_checker(user=Depends(get_current_user)):

        role = user["role"]

        permissions = ROLE_PERMISSIONS.get(role, [])

        if "*" in permissions:
            return user

        if permission_name not in permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Permission denied"
            )

        return user

    return permission_checker
