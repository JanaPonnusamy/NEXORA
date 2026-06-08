from modules.procurements.repository.cycle_repo import (
    CycleRepository
)


class CycleService:


    @staticmethod
    def create_cycle(request, user):

        return CycleRepository.create_cycle(

            request.store_name,

            request.rolling_days,

            request.remarks,

            user["user_id"]

        )


    @staticmethod
    def close_cycle(request, user):

        return CycleRepository.close_cycle(

            request.cycle_id,

            request.remarks,

            user["user_id"]

        )


    @staticmethod
    def get_active_cycle(store_name):

        return CycleRepository.get_active_cycle(
            store_name
        )