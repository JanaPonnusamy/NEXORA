import "./PurchasePanel.css";

export default function PurchasePanel({ data = [], selected }) {

  const formatDate = (val) => {
    if (!val) return "-";
    const d = new Date(val);
    if (isNaN(d)) return "-";

    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);

    return `${dd}-${mm}-${yy}`;
  };

  const num = (v) => (v != null ? Number(v).toFixed(2) : "");
  const dis = (v) => (v != null ? Math.round(v) : "");

  return (
    <div className="purchase-panel">

      <div className="pp-title">
        Purchase —
        <span className="store">{selected?.store || "-"}</span>
        <span className="dot">•</span>
        <span className="product">{selected?.name || "-"}</span>
      </div>

      <div className="pp-head">
        <span className="r">Rec</span>
        <span className="r">Free</span>
        <span className="c">Date</span>
        <span className="r">GRN</span>
        <span className="r">Dis%</span>
        <span className="c">Cost</span>
        <span className="c">PTR</span>
        <span className="c">MRP</span>
      </div>

      <div className="pp-body">
        {data.length === 0 ? (
          <div className="pp-empty">No purchase data</div>
        ) : (
          data.map((r, i) => (
            <div key={i} className={`pp-row ${r.Free > 0 ? "free-row" : ""}`}>
              <span className="r num">{r.Qty}</span>
              <span className="r num">{r.Free}</span>
              <span className="c">{formatDate(r.GrnDate)}</span>
              <span className="r num">{r.GrnNo}</span>
              <span className="r num">{dis(r.Dis)}</span>
              <span className="r num cost">{num(r.Cost)}</span>
              <span className="r num ptr">{num(r.PTR)}</span>
              <span className="r num mrp">{num(r.MRP)}</span>
            </div>
          ))
        )}
      </div>

    </div>
  );
}