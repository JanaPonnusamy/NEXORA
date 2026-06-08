import "./LeftPanel.css";

import SupplierSearch from "./SupplierSearch";

import SupplierFilters from "./SupplierFilters";

import SupplierQueue from "./SupplierQueue";

export default function LeftPanel({

  selectedSupplier,
  onSelectSupplier

}){

  return (

    <div className="left-panel">

      <div className="lp-search-wrap">

        <SupplierSearch />

      </div>

      <div className="lp-filter-wrap">

        <SupplierFilters />

      </div>

      <div className="lp-queue-wrap">

        <SupplierQueue

          selectedSupplier={
            selectedSupplier
          }

          onSelectSupplier={
            onSelectSupplier
          }

        />

      </div>

    </div>
  );
}
