from fastapi import APIRouter, Depends

from modules.procurements.schemas.export_schema import (
    CreateExportRequest
)

from modules.procurements.services.export_service import (
    ExportService
)

from modules.procurements.auth.auth_dependency import (
    require_roles
)

from modules.procurements.auth.roles import (
    SUPER_ADMIN,
    PURCHASE
)

router = APIRouter(
    prefix="/procurement/export",
    tags=["PROCUREMENT EXPORT"]
)


@router.post("/create")
async def create_export(
    request: CreateExportRequest,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            PURCHASE
        )
    )
):

    return ExportService.create_export(
        request,
        user
    )
