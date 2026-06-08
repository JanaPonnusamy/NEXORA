from modules.procurements.repository.sp_executor import SPExecutor


class ExportRepository:

    @staticmethod
    def create_export(
        cycle_id,
        supplier_code,
        export_batch_no,
        remarks,
        created_by
    ):

        return SPExecutor.execute_fetch_one(
            "nx_sp_GenerateSupplierExport",
            (
                cycle_id,
                supplier_code,
                export_batch_no,
                remarks,
                created_by
            )
        )
