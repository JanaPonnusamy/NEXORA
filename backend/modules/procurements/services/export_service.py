from modules.procurements.repository.export_repo import (
    ExportRepository
)


class ExportService:

    @staticmethod
    def create_export(request, user):

        return ExportRepository.create_export(
            request.cycle_id,
            request.supplier_code,
            request.export_batch_no,
            request.remarks,
            user["user_id"]
        )
