import "./ProcureHeader.css";

export default function ProcureHeader({

  selectedSupplier

}) {

  return (

    <div className="procure-header">

      <div className="ph-left">

        <div className="ph-logo-wrap">

          <div className="ph-logo">
            NX
          </div>

        </div>

        <div className="ph-brand-wrap">

          <div className="ph-brand">
            NEXORA
          </div>

          <div className="ph-module">
            ProcureX Procurement Workstation
          </div>

        </div>

      </div>

      <div className="ph-center">

        <div className="ph-center-label">
          ACTIVE SUPPLIER
        </div>

        <div className="ph-active-supplier">

          {

            selectedSupplier?.suppliername ||

            "NO SUPPLIER SELECTED"

          }

        </div>

      </div>

    </div>
  );
}
