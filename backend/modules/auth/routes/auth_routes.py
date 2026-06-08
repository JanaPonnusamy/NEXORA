
from fastapi import APIRouter

from modules.auth.schemas.auth_schema import LoginRequest

from modules.auth.services.auth_service import login_user

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

@router.post("/login")

def login(payload: LoginRequest):

    return login_user(
        payload.username,
        payload.password
    )
