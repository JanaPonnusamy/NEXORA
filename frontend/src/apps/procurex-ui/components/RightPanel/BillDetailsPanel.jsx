import "./BillDetailsPanel.css";

export default function BillDetailsPanel() {

  return (

    <div className="bill-details-panel">

      {/* HEADER */}

      <div className="bdp-header">

        <div className="bdp-title">
          BILL DETAILS
        </div>

      </div>

      {/* BODY */}

      <div className="bdp-body">

        <div className="bdp-row">

          <div className="bdp-label">
            BILL NO
          </div>

          <div className="bdp-value">
            PI-10428
          </div>

        </div>

        <div className="bdp-row">

          <div className="bdp-label">
            SUPPLIER
          </div>

          <div className="bdp-value">
            MEDPLUS
          </div>

        </div>

        <div className="bdp-row">

          <div className="bdp-label">
            PTR VALUE
          </div>

          <div className="bdp-value">
            ₹42,180
          </div>

        </div>

        <div className="bdp-row">

          <div className="bdp-label">
            PRODUCTS
          </div>

          <div className="bdp-value">
            132
          </div>

        </div>

      </div>

    </div>
  );
}
