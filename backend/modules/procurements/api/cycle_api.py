from fastapi import APIRouter, Depends

from modules.procurements.schemas.cycle_schema import (
    CreateCycleRequest,
    CloseCycleRequest
)

from modules.procurements.services.cycle_service import (
    CycleService
)

from modules.procurements.auth.auth_dependency import (
    require_roles
)

from modules.procurements.auth.roles import (
    SUPER_ADMIN,
    ADMIN
)

router = APIRouter(
    prefix="/procurement/cycle",
    tags=["PROCUREMENT CYCLE"]
)


# =========================================================
# CREATE CYCLE
# =========================================================

@router.post("/create")
async def create_cycle(
    request: CreateCycleRequest,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN
        )
    )
):

    return CycleService.create_cycle(
        request,
        user
    )


# =========================================================
# CLOSE CYCLE
# =========================================================

@router.post("/close")
async def close_cycle(
    request: CloseCycleRequest,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN
        )
    )
):

    return CycleService.close_cycle(
        request,
        user
    )


# =========================================================
# GET ACTIVE CYCLE
# =========================================================

@router.get("/active/{store_name}")
async def get_active_cycle(
    store_name: str,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            ADMIN
        )
    )
):

    return CycleService.get_active_cycle(
        store_name
    )