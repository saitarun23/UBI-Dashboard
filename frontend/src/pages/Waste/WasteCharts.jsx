import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Cell,
} from "recharts";

const AXIS = { fill: "#8189b3", fontSize: 12 };
const GRID = "#252c52";
const TIP = {
  contentStyle: { background: "#1b2142", border: "1px solid #252c52", borderRadius: 10, color: "#e8eaf6", fontSize: 12.5 },
  labelStyle: { color: "#b4b9d8", fontWeight: 700 },
  itemStyle: { color: "#e8eaf6" },
  cursor: { fill: "rgba(255,255,255,0.05)" },
};

const processColors = {
  Extrusion: "#818cf8",
  Printing: "#4d8dff",
  Lamination: "#2dd4bf",
  Slitting: "#fb923c",
  Pouching: "#f472b6",
};

// Waste % for each process. A red bar means it is above the target line.
export function ProcessChart({ data, target }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} unit="%" />
        <Tooltip {...TIP} formatter={(v, n, p) => [`${v}% (${p.payload.kg} kg)`, "Waste"]} />
        <Bar dataKey="pct" radius={[8, 8, 0, 0]} maxBarSize={46}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.pct > target ? "#f87171" : processColors[d.name] || "#a855f7"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Biggest reasons for waste, longest bar first
export function ReasonChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 38)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={GRID} horizontal={false} />
        <XAxis type="number" tick={AXIS} axisLine={false} tickLine={false} unit=" kg" />
        <YAxis type="category" dataKey="name" tick={AXIS} axisLine={false} tickLine={false} width={150} />
        <Tooltip {...TIP} formatter={(v) => [`${v} kg`, "Waste"]} />
        <Bar dataKey="kg" fill="#a855f7" radius={[0, 8, 8, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Waste each day for the last two weeks
export function TrendChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="wsTrend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e879f9" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#e879f9" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="day" tick={AXIS} axisLine={false} tickLine={false} />
        <YAxis tick={AXIS} axisLine={false} tickLine={false} unit=" kg" />
        <Tooltip {...TIP} labelFormatter={(d, p) => (p && p[0] ? p[0].payload.date : d)} formatter={(v) => [`${v} kg`, "Waste"]} />
        <Area type="monotone" dataKey="kg" stroke="#e879f9" strokeWidth={2.5} fill="url(#wsTrend)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
