import "./SalesAnalysisPanel.css";

const rows = [

  {
    metric:"AVG SALES",
    value:"142"
  },

  {
    metric:"30D MOVEMENT",
    value:"388"
  },

  {
    metric:"FAST MOVING",
    value:"HIGH"
  },

  {
    metric:"RETURN %",
    value:"1.8%"
  }
];

export default function SalesAnalysisPanel() {

  return (

    <div className="sales-analysis-panel">

      {/* HEADER */}

      <div className="sap-header">

        <div className="sap-title">
          SALES ANALYSIS
        </div>

      </div>

      {/* BODY */}

      <div className="sap-body">

        {rows.map((row,index) => (

          <div
            className="sap-card"
            key={index}
          >

            <div className="sap-metric">
              {row.metric}
            </div>

            <div className="sap-value">
              {row.value}
            </div>

          </div>

        ))}

      </div>

    </div>
  );
}
