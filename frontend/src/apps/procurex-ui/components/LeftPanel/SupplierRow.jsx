import "./SupplierRow.css";

export default function SupplierRow({

  row,
  isActive,
  onClick,
  onToggle

}) {

  return (

    <div

      className={`
        supplier-row
        ${isActive ? "active" : ""}
      `}

      onClick={onClick}
    >

      {/* LEFT */}

      <div className="supplier-left">

        <div className="supplier-name">

          {
            row.suppliername ||
            "Unknown Supplier"
          }

        </div>

        {/* INLINE METRICS */}

        <div className="supplier-metrics">

          {/* VPL */}

          <div className="metric vpl">

            <span className="metric-label">
              VPL
            </span>

            <span className="metric-value">

              {
                row.total_products || 0
              }

            </span>

          </div>

          {/* ASN */}

          <div className="metric asn">

            <span className="metric-label">
              ASN
            </span>

            <span className="metric-value">

              {
                row.assigned_count || 0
              }

            </span>

          </div>

        </div>

      </div>

      {/* RIGHT */}

      <div className="supplier-right">

        <button

          className={`
            supplier-toggle
            ${row.enabled ? "on" : "off"}
          `}

          onClick={(e) => {

            e.stopPropagation();

            if (onToggle) {

              onToggle(row);

            }

          }}
        />

      </div>

    </div>
  );
}