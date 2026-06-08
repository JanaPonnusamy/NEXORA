import "./ProcurementChartPanel.css";

const bars = [

  {
    month:"FEB",
    value:42
  },

  {
    month:"MAR",
    value:66
  },

  {
    month:"APR",
    value:58
  },

  {
    month:"MAY",
    value:88
  }
];

export default function ProcurementChartPanel() {

  return (

    <div className="procurement-chart-panel">

      {/* HEADER */}

      <div className="pcp-header">

        <div className="pcp-title">
          4 MONTH MOVEMENT
        </div>

      </div>

      {/* BODY */}

      <div className="pcp-body">

        {bars.map((bar,index) => (

          <div
            className="pcp-bar-wrap"
            key={index}
          >

            <div
              className="pcp-bar"
              style={{
                height:`${bar.value}%`
              }}
            />

            <div className="pcp-month">
              {bar.month}
            </div>

          </div>

        ))}

      </div>

    </div>
  );
}
