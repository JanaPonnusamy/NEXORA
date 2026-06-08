import StoreRow from "./StoreRow";
import "./DomainCard.css";

export default function DomainCard({ title, stores = [] }) {

  return (
    <div className="dc-card">

      {/* HEADER */}
      <div className="dc-header">
        <div className="dc-left">
          <div className="dc-title">{title}</div>
        </div>

        <div className="dc-meta">
          {stores.length} Stores
        </div>
      </div>

      {/* STORE LIST */}
      <div className="domain-stores">
        {stores.map((s) => (
          <StoreRow
            key={s.store_id || s.StoreCode}
            store={s}
          />
        ))}
      </div>

    </div>
  );
}