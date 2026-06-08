import { useState } from "react";
import "./SearchBar.css";

export default function SearchBar({ onSearch, selected, onToggleStock }) {

  const [value, setValue] = useState("");
  const [onlyStock, setOnlyStock] = useState(false);

  const handleChange = (e) => {
    const v = e.target.value;
    setValue(v);
    onSearch && onSearch(v);
  };

  const toggleStock = () => {
    const next = !onlyStock;
    setOnlyStock(next);
    onToggleStock && onToggleStock(next);
  };

  return (
    <div className={`searchbar ${selected?.stock === 0 ? "danger" : ""}`}>

      {/* LEFT */}
      <div className="search-left-wrap">

        <div className={`search-left ${selected?.stock === 0 ? "danger" : ""}`}>
          <span>🔍</span>
          <input
            value={value}
            onChange={handleChange}
            placeholder="Search product..."
          />
        </div>

        <button 
          className={`stock-toggle ${onlyStock ? "on" : "off"}`} 
          onClick={toggleStock}
        >
          {onlyStock ? "Stock > 0" : "All"}
        </button>

      </div>

      {/* CENTER */}
      <div className="search-info">
        <span>Store: <b>{selected?.store || "-"}</b></span>
        <span>Product: <b>{selected?.name || "-"}</b></span>
        <span>Stock: <b>{selected?.stock ?? "-"}</b></span>
      </div>

      {/* RIGHT */}
      <div className="search-tools">

        <div className="grid-control">
          <button>4</button>
          <button className="active">6</button>
          <button>8</button>
        </div>

        <button className="gear">
          ⚙
        </button>

      </div>

    </div>
  );
}