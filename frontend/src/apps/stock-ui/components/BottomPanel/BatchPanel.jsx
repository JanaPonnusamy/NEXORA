import "./BatchPanel.css";

function formatDate(d){
  if(!d) return "-";
  const dt = new Date(d);
  if(isNaN(dt)) return "-";

  const month = dt.toLocaleString("en-GB", { month: "short" });
  const year = String(dt.getFullYear()).slice(-2);

  return `${month}-${year}`;
}

function num(v){
  return v != null ? Number(v).toFixed(2) : "0.00";
}

function isExpired(d){
  return d && new Date(d) < new Date();
}

function isNearExpiry(d){
  if(!d) return false;
  const now = new Date();
  const exp = new Date(d);

  const diff =
    (exp.getFullYear() - now.getFullYear()) * 12 +
    (exp.getMonth() - now.getMonth());

  return diff <= 5 && diff >= 0;
}

export default function BatchPanel({ data = [], selected, loading }) {

  return (
    <div className="batch-panel">

      <div className="bp-title">
        Batch —
        <span className="store">{selected?.store}</span>
        <span className="dot">•</span>
        <span className="product">{selected?.name}</span>
      </div>

      <div className="batch-head">
        <span>Batch</span>
        <span className="r">Stk</span>
        <span className="r">Expiry</span>
        <span className="r">Unit</span>
        <span className="c">Cost</span>
        <span className="c">PTR</span>
        <span className="c">MRP</span>
        <span className="r">PAge</span>
        <span className="r">SAge</span>
      </div>

      <div className="batch-body">

        {loading ? (
          <div className="empty">Loading...</div>
        ) : data.length === 0 ? (
          <div className="empty">No batch data</div>
        ) : (
          data.map((r, i) => {

            const expired = isExpired(r.ExpiryDate);
            const near = isNearExpiry(r.ExpiryDate);

            return (
              <div
                key={i}
                className={`batch-row ${expired ? "expired" : ""} ${!expired && near ? "near" : ""}`}
              >
                <span>{String(r.BatchDescription || "").slice(-6)}</span>
                <span className="r stock">{r.StockQty}</span>
                <span className="r">{formatDate(r.ExpiryDate)}</span>
                <span className="r">{r.Packing}</span>
                <span className="r cost">{num(r.ItemCost)}</span>
                <span className="r ptr">{num(r.PTR)}</span>
                <span className="r mrp">{num(r.MRP)}</span>
                <span className="r">{r.PurchaseAgeDays}</span>
                <span className="r">{r.SalesAgeDays}</span>
              </div>
            );
          })
        )}

      </div>
    </div>
  );
}