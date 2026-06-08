import { saveProcureRow } from "../api/procureApi";

export default function useSaveWorkflow() {

  const saveRow = async (
    row,
    onSuccess,
    onFail
  ) => {

    try{

      // =====================================
      // OPTIMISTIC
      // =====================================

      const optimisticRow = {

        ...row,

        status:"saving"
      };

      onSuccess?.(
        optimisticRow,
        "OPTIMISTIC"
      );

      // =====================================
      // API
      // =====================================

      const response =
        await saveProcureRow(row);

      // =====================================
      // SUCCESS
      // =====================================

      if(response.success){

        const successRow = {

          ...row,

          status:"assigned",

          remarks:
            row.remarks || "Assigned"
        };

        onSuccess?.(
          successRow,
          "SUCCESS"
        );

        return;
      }

      // =====================================
      // FAILURE
      // =====================================

      const failedRow = {

        ...row,

        status:"failed",

        remarks:"Save Failed"
      };

      onFail?.(
        failedRow,
        response.message
      );

    }catch(error){

      console.error(error);

      const failedRow = {

        ...row,

        status:"failed",

        remarks:"Save Failed"
      };

      onFail?.(
        failedRow,
        error.message
      );
    }
  };

  return {

    saveRow
  };
}
