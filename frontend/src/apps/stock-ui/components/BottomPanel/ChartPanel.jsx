import {
  BarChart, Bar, XAxis, YAxis,
  Tooltip, Legend, ResponsiveContainer,
  CartesianGrid, LabelList, ReferenceLine
} from "recharts";

export default function ChartPanel({ data = [], selected }) {

  const formatted = data.map(d => ({
    month: d.MonthOfStatistics,
    Purchase: d.PurchaseQuantity,
    Sales: d.SaleQuantity,
    Stock: d.StockInHand,
    Adjustment: d.AdjustmentQuantity,
    TIN: d.TransferInQuantity,
    TOUT: d.TransferOutQuantity
  }));

  return (
    <div className="panel glass-chart">

      {/* 🔥 TITLE WITH CONTEXT */}
      <div className="panel-title">
        {selected?.store || "Store"} • {selected?.product || "Product"} — Monthly Movement
      </div>

      {formatted.length === 0 ? (
        <div className="panel-empty">No chart data</div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={formatted}
            barSize={14}
            barCategoryGap="45%"
          >

            {/* 🔥 GRID */}
            <CartesianGrid
              vertical={false}
              stroke="rgba(0,255,200,0.02)"
            />

            {/* 🔥 AXIS */}
            <XAxis
              dataKey="month"
              tick={{ fill: "#6fa8a3", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: "#6fa8a3", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => v >= 1000 ? `${v / 1000}k` : v}
            />

            {/* 🔥 BASELINE */}
            <ReferenceLine
              y={0}
              stroke="rgba(0,255,200,0.15)"
              strokeWidth={1}
            />

            {/* 🔥 TOOLTIP */}
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "rgba(0,255,200,0.06)" }}
            />

            {/* 🔥 LEGEND */}
            <Legend
              iconType="circle"
              align="center"
              verticalAlign="bottom"
              wrapperStyle={{
                fontSize: 11,
                color: "#8fbfba",
                paddingTop: 10,
                opacity: 0.9
              }}
            />

            {/* 🔥 BARS (ORDER = LEGEND ORDER) */}

            <Bar
              dataKey="Purchase"
              fill="url(#gradBlue)"
              radius={[0, 0, 0, 0]}
              isAnimationActive
              animationDuration={700}
              animationEasing="ease-out"
            >
              <LabelList dataKey="Purchase" position="top" offset={8} fill="#4deaff" fontSize={11} formatter={(v) => v?.toLocaleString()} />
            </Bar>

            <Bar
              dataKey="Sales"
              fill="url(#gradGreen)"
              radius={[0, 0, 0, 0]}
              isAnimationActive
              animationDuration={700}
            >
              <LabelList dataKey="Sales" position="top" offset={8} fill="#4dffbf" fontSize={11} formatter={(v) => v?.toLocaleString()} />
            </Bar>

            <Bar
              dataKey="Stock"
              fill="url(#gradRed)"
              radius={[0, 0, 0, 0]}
              isAnimationActive
              animationDuration={700}
            >
              <LabelList dataKey="Stock" position="top" offset={8} fill="#ff6666" fontSize={11} formatter={(v) => v?.toLocaleString()} />
            </Bar>

            <Bar
              dataKey="Adjustment"
              fill="url(#gradAmber)"
              radius={[0, 0, 0, 0]}
              isAnimationActive
              animationDuration={700}
            >
              <LabelList dataKey="Adjustment" position="top" offset={8} fill="#ffd24d" fontSize={11} formatter={(v) => v?.toLocaleString()} />
            </Bar>

            <Bar
              dataKey="TIN"
              fill="url(#gradOrange)"
              radius={[0, 0, 0, 0]}
              isAnimationActive
              animationDuration={700}
            >
              <LabelList dataKey="TIN" position="top" offset={8} fill="#ffad33" fontSize={11} formatter={(v) => v?.toLocaleString()} />
            </Bar>

            <Bar
              dataKey="TOUT"
              fill="url(#gradPink)"
              radius={[0, 0, 0, 0]}
              isAnimationActive
              animationDuration={700}
            >
              <LabelList dataKey="TOUT" position="top" offset={8} fill="#ff4dd2" fontSize={11} formatter={(v) => v?.toLocaleString()} />
            </Bar>

            {/* 🔥 GLASS GRADIENTS */}
            <defs>

              <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#66f7ff" stopOpacity="0.95"/>
                <stop offset="25%" stopColor="#00e6ff" stopOpacity="0.85"/>
                <stop offset="65%" stopColor="#0094a8" stopOpacity="0.7"/>
                <stop offset="100%" stopColor="#001e26" stopOpacity="0.9"/>
              </linearGradient>

              <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#66ffd9" stopOpacity="0.95"/>
                <stop offset="25%" stopColor="#00ffb3" stopOpacity="0.85"/>
                <stop offset="65%" stopColor="#009e6e" stopOpacity="0.7"/>
                <stop offset="100%" stopColor="#00261a" stopOpacity="0.9"/>
              </linearGradient>

              <linearGradient id="gradRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff8080" stopOpacity="0.95"/>
                <stop offset="25%" stopColor="#ff4d4d" stopOpacity="0.85"/>
                <stop offset="65%" stopColor="#a80000" stopOpacity="0.7"/>
                <stop offset="100%" stopColor="#260000" stopOpacity="0.9"/>
              </linearGradient>

              <linearGradient id="gradAmber" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffe082" stopOpacity="0.95"/>
                <stop offset="25%" stopColor="#ffc107" stopOpacity="0.85"/>
                <stop offset="65%" stopColor="#a67c00" stopOpacity="0.7"/>
                <stop offset="100%" stopColor="#261d00" stopOpacity="0.9"/>
              </linearGradient>

              <linearGradient id="gradOrange" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffb366" stopOpacity="0.95"/>
                <stop offset="25%" stopColor="#ff8800" stopOpacity="0.85"/>
                <stop offset="65%" stopColor="#a85a00" stopOpacity="0.7"/>
                <stop offset="100%" stopColor="#261300" stopOpacity="0.9"/>
              </linearGradient>

              <linearGradient id="gradPink" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff66e0" stopOpacity="0.95"/>
                <stop offset="25%" stopColor="#ff00cc" stopOpacity="0.85"/>
                <stop offset="65%" stopColor="#99007a" stopOpacity="0.7"/>
                <stop offset="100%" stopColor="#26001f" stopOpacity="0.9"/>
              </linearGradient>

            </defs>

          </BarChart>
        </ResponsiveContainer>
      )}

    </div>
  );
}

/* 🔥 TOOLTIP */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div style={{
      background: "rgba(8, 18, 28, 0.92)",
      backdropFilter: "blur(14px)",
      border: "1px solid rgba(0,255,200,0.18)",
      borderRadius: "12px",
      padding: "12px 14px",
      minWidth: "160px",
      boxShadow: "0 0 18px rgba(0,255,200,0.08)"
    }}>

      <div style={{
        fontSize: 12,
        fontWeight: 600,
        color: "#00ffd0",
        marginBottom: 8
      }}>
        {label}
      </div>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "6px"
      }}>
        {payload.map((p, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 11
          }}>
            <span style={{ color: "#9ecac3" }}>{p.name}</span>
            <span style={{
              color: p.color,
              fontWeight: 600,
              fontFamily: "Consolas, monospace"
            }}>
              {p.value?.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}