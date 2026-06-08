
from modules.procurements.repository.session_repo import (
    SessionRepository
)

class SessionService:

    @staticmethod
    def get_cycles(store_name):

        return SessionRepository.get_cycles(
            store_name
        )

    @staticmethod
    def get_refreshes(cycle_id):

        return SessionRepository.get_refreshes(
            cycle_id
        )

    @staticmethod
    def open_workspace(payload, user):

        return SessionRepository.open_workspace(
            payload.get("refresh_id"),
            user.get("user_id"),
            user.get("role")
        )
