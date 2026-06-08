
from fastapi import APIRouter, Depends

from modules.procurements.services.session_service import (
    SessionService
)

from modules.procurements.auth.auth_dependency import (
    require_roles
)

from modules.procurements.auth.roles import (
    SUPER_ADMIN,
    ADMIN,
    PURCHASE,
    VIEWER
)

router = APIRouter(
    prefix="/procurement/session",
    tags=["PROCUREMENT SESSION"]
)

@router.get("/cycles/{store_name}")
async def get_cycles(
    store_name: str,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN,
            PURCHASE,
            VIEWER
        )
    )
):

    return SessionService.get_cycles(
        store_name
    )

@router.get("/refreshes/{cycle_id}")
async def get_refreshes(
    cycle_id: int,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN,
            PURCHASE,
            VIEWER
        )
    )
):

    return SessionService.get_refreshes(
        cycle_id
    )

@router.post("/workspace/open")
async def open_workspace(
    payload: dict,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN,
            PURCHASE,
            VIEWER
        )
    )
):

    return SessionService.open_workspace(
        payload,
        user
    )
