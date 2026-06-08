import "./BillPanel.css";

export default function BillPanel({
  data = [],
  selected,
  selectedBill,
  loading
}) {

  const num = (v) => (v != null ? Number(v).toFixed(2) : "");

  const billNo = selectedBill?.BNumber || "-";

  const billDate = selectedBill?.BillDate
    ? new Date(selectedBill.BillDate).toLocaleDateString("en-GB")
    : "-";

  const salesman = data[0]?.SalesmanName || "-";

  return (
    <div className="bill-panel">

      {/* HEADER */}
      <div className="bp-title">

        Bill Details —

        <span className="store">{selected?.store}</span>

        {selectedBill && (
          <>
            • <span className="billno">{billNo}</span>
            • <span className="date">{billDate}</span>
            • <span className="salesman">{salesman}</span>
          </>
        )}

      </div>

      {/* HEAD */}
      <div className="bill-head">
        <span className="c">#</span>
        <span>Product</span>
        <span className="r">Qty</span>
        <span className="r">Dis%</span>
        <span className="r">MRP</span>
      </div>

      {/* BODY */}
      <div className="bill-body">

        {loading ? (
          <div className="empty">Loading...</div>
        ) : data.length === 0 ? (
          <div className="empty">No bill data</div>
        ) : (
          data.map((r, i) => (
            <div className="bill-row" key={i}>
              <span className="c">{i + 1}</span>
              <span className="product">{r.ProductName}</span>
              <span className="r num qty">{r.Quantity}</span>
              <span className="r num dis">
                {Math.round(r.DiscountPercentage || 0)}
              </span>
              <span className="r num mrp">{num(r.MRP)}</span>
            </div>
          ))
        )}

      </div>

    </div>
  );
}