import "./CenterPanel.css";

import ProductSearch from "./Toolbar/ProductSearch";

import ProcureGrid from "./Grid/ProcureGrid";

export default function CenterPanel({

  rowData,
  loading

}) {

  return (

    <section className="center-panel">

      <div className="cp-toolbar-wrap">

        <ProductSearch />

      </div>

      <div className="cp-grid-wrap">

        <ProcureGrid

          rowData={rowData}

          loading={loading}

        />

      </div>

    </section>
  );
}
