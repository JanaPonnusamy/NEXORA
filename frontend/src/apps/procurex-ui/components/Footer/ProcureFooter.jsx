import "./ProcureFooter.css";

export default function ProcureFooter() {

  return (

    <div className="procure-footer">

      <div className="pf-chip">
        Pending : 109
      </div>

      <div className="pf-chip success">
        Assigned : 132
      </div>

      <div className="pf-chip warning">
        Partial : 06
      </div>

      <div className="pf-chip danger">
        Skipped : 03
      </div>

      <div className="pf-chip">
        Export Ready : 03 Suppliers
      </div>

      <div className="pf-chip">
        Untouched : 109
      </div>

    </div>
  );
}
