// SalesPanel.jsx  (RTR)
import "./SalesPanel.css";

function formatDate(val){
  if(!val) return "-";
  const d = new Date(val);
  if(isNaN(d.getTime())) return "-";

  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);

  return `${dd}-${mm}-${yy}`;
}

export default function SalesPanel({ data = [], selected, onSelect }) {

  const safeNum = (v) => {
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  };

  const getQty = (r) => safeNum(r.Qty ?? r.Quantity);
  const getDate = (r) => r.BillDate ?? r.Date ?? null;
  const getCustomer = (r) => r.CustomerName ?? "-";
  const getDis = (r) => safeNum(r.Dis ?? r.Discount);
  const getSeries = (r) => r.Series ?? r.SeriesName ?? "-";
  const getBill = (r) => r.BNumber ?? r.BillNo ?? r.BillNumber ?? "-";

  return (
    <div className="sales-panel">

      <div className="sp-title">
        Sales — <span>{selected?.store}</span> • <span>{selected?.name}</span>
      </div>

      <div className="sales-head">
        <span className="r">QTY</span>
        <span className="c">DATE</span>
        <span>CUSTOMER</span>
        <span className="r">DIS%</span>
        <span className="r">SER</span>
        <span className="c">BILL</span>
      </div>

      <div className="sales-body">

        {data.length === 0 ? (
          <div className="empty">No sales data</div>
        ) : (
          data.map((r, i) => {

            const isActive =
              selected &&
              selected.BNumber === r.BNumber &&
              new Date(selected.BillDate).toDateString() === new Date(r.BillDate).toDateString();

            return (
              <div
                className={`sales-row ${isActive ? "active" : ""}`}
                key={i}
                onClick={() => onSelect && onSelect(r)}
              >

                <span className="r num qty">{getQty(r)}</span>

                <span className="c date">
                  {formatDate(getDate(r))}
                </span>

                <span className="customer">
                  {getCustomer(r)}
                </span>

                <span className="r num dis">
                  {Math.round(getDis(r))}
                </span>

                <span className="r num serious">
                  {getSeries(r)}
                </span>

                <span className="r num bill">
                  {getBill(r)}
                </span>

              </div>
            );
          })
        )}

      </div>
    </div>
  );
}