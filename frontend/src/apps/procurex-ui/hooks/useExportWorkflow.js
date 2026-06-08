import { exportOrders } from "../api/exportApi";

import { useExportStore } from "../state/exportStore";

export default function useExportWorkflow() {

  const selectedSuppliers =
    useExportStore(
      state => state.selectedSuppliers
    );

  const setExportLoading =
    useExportStore(
      state => state.setExportLoading
    );

  const setExportCompleted =
    useExportStore(
      state => state.setExportCompleted
    );

  const executeExport = async () => {

    // =====================================
    // FILTER CHECKED
    // =====================================

    const suppliers =
      selectedSuppliers.filter(
        item => item.checked
      );

    // =====================================
    // EMPTY
    // =====================================

    if(suppliers.length === 0){

      console.log(
        "[EXPORT] NO SUPPLIERS"
      );

      return;
    }

    // =====================================
    // CONFIRM
    // =====================================

    const confirmed =
      window.confirm(

        `Export orders for ${suppliers.length} suppliers?`
      );

    if(!confirmed){
      return;
    }

    try{

      // ===================================
      // START
      // ===================================

      setExportLoading(true);

      setExportCompleted(false);

      console.log(
        "[EXPORT] STARTED"
      );

      // ===================================
      // API
      // ===================================

      const response =
        await exportOrders({
          suppliers
        });

      // ===================================
      // SUCCESS
      // ===================================

      if(response.success){

        console.log(
          "[EXPORT] SUCCESS",
          response
        );

        setExportCompleted(true);
      }

    }catch(error){

      console.error(
        "[EXPORT ERROR]",
        error
      );

    }finally{

      setExportLoading(false);
    }
  };

  return {

    executeExport
  };
}
