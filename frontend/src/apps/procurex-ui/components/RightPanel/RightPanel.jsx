import "./RightPanel.css";

import PurchaseHistoryPanel from "./PurchaseHistoryPanel";

import SalesAnalysisPanel from "./SalesAnalysisPanel";

import BillDetailsPanel from "./BillDetailsPanel";

import ProcurementChartPanel from "./ProcurementChartPanel";

export default function RightPanel() {

  return (

    <div className="right-panel">

      {/* =====================================
         PURCHASE HISTORY
      ===================================== */}

      <div className="rp-section purchase">

        <PurchaseHistoryPanel />

      </div>

      {/* =====================================
         SALES ANALYSIS
      ===================================== */}

      <div className="rp-section sales">

        <SalesAnalysisPanel />

      </div>

      {/* =====================================
         BILL DETAILS
      ===================================== */}

      <div className="rp-section bill">

        <BillDetailsPanel />

      </div>

      {/* =====================================
         CHARTS
      ===================================== */}

      <div className="rp-section chart">

        <ProcurementChartPanel />

      </div>

    </div>
  );
}
