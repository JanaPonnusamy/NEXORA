from modules.procurements.repository.sp_executor import (
    SPExecutor
)


class RefreshRepository:

    @staticmethod
    def refresh_cycle(
        cycle_id,
        min_days,
        max_days,
        remarks,
        created_by
    ):

        return SPExecutor.execute_fetch_one(
            "nx_sp_RefreshOrderCycle",
            (
                cycle_id,
                min_days,
                max_days,
                remarks,
                created_by
            ),
            commit=True
        )
    @staticmethod
    def get_refreshes(cycle_id):

        return SPExecutor.execute_fetch_all(
            "nx_sp_GetRefreshes",
            (
                cycle_id,
            )
        )