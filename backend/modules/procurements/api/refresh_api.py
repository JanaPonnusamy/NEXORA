from fastapi import APIRouter, Depends

from modules.procurements.schemas.refresh_schema import (
    RefreshCycleRequest
)

from modules.procurements.services.refresh_service import (
    RefreshService
)

from modules.procurements.auth.auth_dependency import (
    require_roles
)

from modules.procurements.auth.roles import (
    SUPER_ADMIN,
    ADMIN
)

router = APIRouter(
    prefix="/procurement/refresh",
    tags=["PROCUREMENT REFRESH"]
)


@router.post("/create")
async def refresh_cycle(
    request: RefreshCycleRequest,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN
        )
    )
):

    return RefreshService.refresh_cycle(
        request,
        user
    )
@router.get("/list/{cycle_id}")
async def get_refreshes(
    cycle_id: int,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN
        )
    )
):

    return RefreshService.get_refreshes(
        cycle_id
    )