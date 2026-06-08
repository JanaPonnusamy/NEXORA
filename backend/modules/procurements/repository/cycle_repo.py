from modules.procurements.repository.sp_executor import (
    SPExecutor
)


class CycleRepository:


    @staticmethod
    def create_cycle(
        store_name,
        rolling_days,
        remarks,
        created_by
    ):

        return SPExecutor.execute_fetch_one(

            "nx_sp_CreateOrderCycle",

            (
                store_name,
                rolling_days,
                remarks,
                created_by
            ),

            commit=True
        )


    @staticmethod
    def close_cycle(
        cycle_id,
        remarks,
        updated_by
    ):

        return SPExecutor.execute_non_query(

            "nx_sp_CloseOrderCycle",

            (
                cycle_id,
                remarks,
                updated_by
            )

        )


    @staticmethod
    def get_active_cycle(store_name):

        return SPExecutor.execute_fetch_one(

            "nx_sp_GetActiveOrderCycle",

            (
                store_name,
            )

        )