from fastapi import APIRouter, Depends

from modules.procurements.schemas.assignment_schema import (
    CreateAssignmentRequest
)

from modules.procurements.services.assignment_service import (
    AssignmentService
)

from modules.procurements.auth.auth_dependency import (
    require_roles
)

from modules.procurements.auth.roles import (
    SUPER_ADMIN,
    PURCHASE
)

router = APIRouter(
    prefix="/procurement/assignment",
    tags=["PROCUREMENT ASSIGNMENT"]
)


@router.post("/create")
async def create_assignment(
    request: CreateAssignmentRequest,
    user=Depends(
        require_roles(
            SUPER_ADMIN,
            PURCHASE
        )
    )
):

    return AssignmentService.create_assignment(
        request,
        user
    )
