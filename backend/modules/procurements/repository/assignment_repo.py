from modules.procurements.repository.sp_executor import SPExecutor


class AssignmentRepository:

    @staticmethod
    def create_assignment(
        order_item_id,
        cycle_id,
        refresh_id,
        product_code,
        supplier_code,
        assigned_qty,
        remarks,
        created_by
    ):

        return SPExecutor.execute_non_query(
            "nx_sp_CreateOrderAssignment",
            (
                order_item_id,
                cycle_id,
                refresh_id,
                product_code,
                supplier_code,
                assigned_qty,
                remarks,
                created_by
            )
        )
