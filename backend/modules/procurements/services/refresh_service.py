from modules.procurements.repository.refresh_repo import (
    RefreshRepository
)


class RefreshService:

    @staticmethod
    def refresh_cycle(request, user):

        return RefreshRepository.refresh_cycle(
            request.cycle_id,
            request.min_days,
            request.max_days,
            request.remarks,
            user["user_id"]
        )
    @staticmethod
    def get_refreshes(cycle_id):

        return RefreshRepository.get_refreshes(
            cycle_id
        )