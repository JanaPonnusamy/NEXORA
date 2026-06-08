from modules.procurements.repository.assignment_repo import (
    AssignmentRepository
)


class AssignmentService:

    @staticmethod
    def create_assignment(request, user):

        return AssignmentRepository.create_assignment(
            request.order_item_id,
            request.cycle_id,
            request.refresh_id,
            request.product_code,
            request.supplier_code,
            request.assigned_qty,
            request.remarks,
            user["user_id"]
        )
