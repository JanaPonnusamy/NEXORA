import "./ProductCellRenderer.css";

export default function ProductCellRenderer(props) {

  const row = props.data;

  return (

    <div className="pcr-root">

      {/* =====================================
         PRODUCT
      ===================================== */}

      <div className="pcr-product">

        {row.product}

      </div>

      {/* =====================================
         INLINE META
      ===================================== */}

      {row.status === "active" && (

        <div className="pcr-meta">

          <div className="pcr-chip">
            SUB : {row.subLoc}
          </div>

          <div className="pcr-chip">
            UNIT : {row.unitDesc}
          </div>

          <div className="pcr-chip">
            MRP : {row.mrp}
          </div>

          <div className="pcr-chip">
            PTR : {row.ptr}
          </div>

          <div className="pcr-chip">
            COST : {row.cost}
          </div>

          <div className="pcr-chip">
            PACK : {row.pack}
          </div>

          <div className="pcr-chip">
            LPQ : {row.lpq}
          </div>

          <div className="pcr-chip">
            LPD : {row.lpd}
          </div>

        </div>

      )}

    </div>
  );
}
