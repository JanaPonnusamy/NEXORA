import "./StoreGrid.css";

const STORES = ["NMW","NMC","NMA","NMS","NMG","NMV"];

export default function StoreGrid({ data = {}, selected, onSelect }) {

  return (
    <div className="store-grid-root">
      <div className="cards-wrapper">

        {STORES.map((store) => {

          const rows = data[store] || [];

          return (
            <div key={store} className="store-card">

              {/* STORE TITLE */}
              <div className="card-header">{store}</div>

              {/* HEADER */}
              <div className="table-head">
                <span>Product</span>
                <span className="col-u">Unit</span>
                <span className="col-s">Stock</span>
              </div>

              {/* BODY */}
              <div className="table-body">

                {rows.map((row, i) => {

                  const isActive =
                    selected?.store === store &&
                    selected?.code === row.code;

                  const stockClass =
                    row.stock === 0 ? "stock-zero" : "stock";

                  return (
                    <div
                      key={i}
                      className={`row ${isActive ? "row-active" : ""}`}
                      onClick={() =>
                        onSelect({
                          store: store,
                          code: row.code,
                          name: row.name,
                          stock: row.stock
                        })
                      }
                    >
                      {/* PRODUCT */}
                      <span title={row.name}>
                        {row.name}
                      </span>

                      {/* UNIT */}
                      <span className="col-u">
                        {(row.unit || "").slice(0, 6)}
                      </span>

                      {/* STOCK */}
                      <span className={`col-s ${stockClass}`}>
                        {row.stock}
                      </span>
                    </div>
                  );
                })}

              </div>

            </div>
          );
        })}

      </div>
    </div>
  );
}