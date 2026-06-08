import "./PurchaseHistoryPanel.css";

const rows = [

  {
    bill:"PI-10428",
    qty:120,
    ptr:"₹12,420",
    date:"12 MAY"
  },

  {
    bill:"PI-10402",
    qty:82,
    ptr:"₹8,110",
    date:"09 MAY"
  },

  {
    bill:"PI-10388",
    qty:60,
    ptr:"₹6,940",
    date:"05 MAY"
  }
];

export default function PurchaseHistoryPanel() {

  return (

    <div className="purchase-history-panel">

      {/* HEADER */}

      <div className="php-header">

        <div className="php-title">
          PURCHASE HISTORY
        </div>

      </div>

      {/* BODY */}

      <div className="php-body">

        {rows.map((row,index) => (

          <div
            className="php-row"
            key={index}
          >

            <div className="php-bill">
              {row.bill}
            </div>

            <div className="php-qty">
              {row.qty}
            </div>

            <div className="php-ptr">
              {row.ptr}
            </div>

            <div className="php-date">
              {row.date}
            </div>

          </div>

        ))}

      </div>

    </div>
  );
}
