
from modules.procurements.repository.sp_executor import (
    SPExecutor
)

class SessionRepository:

    @staticmethod
    def get_cycles(store_name):

        return SPExecutor.execute_fetch_all(
            "nx_sp_GetCyclesByStore",
            (
                store_name,
            )
        )

    @staticmethod
    def get_refreshes(cycle_id):

        return SPExecutor.execute_fetch_all(
            "nx_sp_GetRefreshesByCycleLatest",
            (
                cycle_id,
            )
        )

    @staticmethod
    def open_workspace(
        refresh_id,
        user_id,
        role_name
    ):

        return SPExecutor.execute_fetch_one(
            "nx_sp_OpenProcureWorkspace",
            (
                refresh_id,
                user_id,
                role_name
            )
        )
