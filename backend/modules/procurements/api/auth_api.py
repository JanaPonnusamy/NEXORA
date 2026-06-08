from fastapi import APIRouter

from modules.procurements.schemas.auth_schema import (
    LoginRequest
)

from modules.procurements.services.auth_service import (
    AuthService
)

router = APIRouter(
    prefix="/auth",
    tags=["AUTH"]
)


@router.post("/login")
async def login(request: LoginRequest):

    return AuthService.login(request)
