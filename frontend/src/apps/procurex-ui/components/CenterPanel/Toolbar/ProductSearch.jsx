import "./ProductSearch.css";

import FilterBar from "./FilterBar";

export default function ProductSearch() {

  return (

    <div className="product-search">

      {/* SEARCH */}

      <div className="ps-search-wrap">

        <input
          type="text"
          className="ps-input"
          placeholder="Search product  |  Example : TEL*40"
        />

      </div>

      {/* FILTERS */}

      <div className="ps-filter-wrap">

        <FilterBar />

      </div>

      {/* ACTION */}

      <div className="ps-actions">

        <button className="ps-btn">
          Add Manual
        </button>

      </div>

    </div>
  );
}