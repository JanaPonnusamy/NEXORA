import "./BottomPanel.css";
import { useEffect, useState } from "react";

import BatchPanel from "/src/apps/stock-ui/components/BottomPanel/BatchPanel.jsx";
import PurchasePanel from "/src/apps/stock-ui/components/BottomPanel/PurchasePanel.jsx";
import SalesPanel from "/src/apps/stock-ui/components/BottomPanel/SalesPanel.jsx";
import BillPanel from "/src/apps/stock-ui/components/BottomPanel/BillPanel.jsx";
import ChartPanel from "/src/apps/stock-ui/components/BottomPanel/ChartPanel.jsx";

import { fetchBill } from "/src/apps/stock-ui/api/api.js";

export default function BottomPanel({
  batch,
  purchase,
  sales,
  chart,
  selected
}) {

  const [selectedBill, setSelectedBill] = useState(null);
  const [billData, setBillData] = useState([]);
  const [billLoading, setBillLoading] = useState(false);

  // ✅ AUTO SELECT FIRST ROW (IMPORTANT FIX)
  useEffect(() => {
    if (sales && sales.length > 0) {
      setSelectedBill(sales[0]);
    } else {
      setSelectedBill(null);
      setBillData([]);
    }
  }, [sales]);

  // ✅ LOAD BILL WHEN SELECTION CHANGES
  useEffect(() => {
    if (!selectedBill || !selected) return;

    let cancelled = false;

    async function loadBill() {
      setBillLoading(true);

      try {
        const res = await fetchBill(
          selected.store,
          selectedBill.BNumber,
          selectedBill.BillDate
        );

        if (!cancelled) setBillData(res || []);
      } catch {
        if (!cancelled) setBillData([]);
      }

      if (!cancelled) setBillLoading(false);
    }

    loadBill();

    return () => { cancelled = true };
  }, [selectedBill, selected]);

  return (
    <div className="bottom-panel">

      {/* LEFT */}
      <div className="col left-col">

        <div className="panel-box">
          <BatchPanel data={batch} selected={selected} />
        </div>

        <div className="panel-box">
          <PurchasePanel data={purchase} selected={selected} />
        </div>

      </div>

      {/* CENTER */}
      <div className="col center-col">

        <div className="panel-box">
          <SalesPanel
            data={sales}
            selected={selectedBill}
            onSelect={setSelectedBill}
          />
        </div>

        <div className="panel-box">
          <BillPanel
            data={billData}
            selected={selected}
            selectedBill={selectedBill}
            loading={billLoading}
          />
        </div>

      </div>

      {/* RIGHT */}
      <div className="col right-col">

        <div className="panel-box">
          <ChartPanel data={chart} selected={selected} />
        </div>

      </div>

    </div>
  );
}