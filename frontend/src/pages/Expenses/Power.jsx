import { Zap } from "lucide-react";
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from "recharts";
import Panel from "../../components/common/Panel";
import { formatINR } from "../../data/dashboardData";
import { POWER_BUDGET, PRODUCTION_KG, meter } from "../../data/expenseData";
import { monthName, shiftMonth } from "../../data/hrData";
import { todayISO } from "../../utils/dates";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const short = (key) => monthName(key).split(" ")[0].slice(0, 3);
const TIP = { contentStyle: { background: "#1b2142", border: "1px solid #252c52", borderRadius: 10, color: "#e8eaf6", fontSize: 12.5 }, labelStyle: { color: "#b4b9d8", fontWeight: 700 }, cursor: { fill: "rgba(255,255,255,0.05)" } };

// Electricity: one meter reading and bill each month. Units, cost per unit and cost per kg come from it.
export default function Power({ s, onReading }) {
  const list = s.readings.slice().sort((a, b) => (a.month < b.month ? -1 : 1));
  const last = list[list.length - 1];
  const rows = list.map((r, i) => ({
    ...r,
    perUnit: r.amount / r.units,
    perKg: r.amount / PRODUCTION_KG,
    change: i > 0 ? ((r.amount - list[i - 1].amount) / list[i - 1].amount) * 100 : null,
    stage: (s.expenses.find((e) => e.id === r.expenseId) || {}).stage || "Paid earlier",
  }));
  const chart = rows.slice(-6).map((r) => ({ m: short(r.month), Bill: r.amount, "Rs per unit": Math.round(r.perUnit * 100) / 100 }));
  const over = last && last.amount > POWER_BUDGET;

  return (
    <div className="ex-stack">
      <div className="ex-hero">
        <div className="ex-hero-ic"><Zap size={22} /></div>
        <div className="ex-hero-t">
          <small>{meter}</small>
          <b>{last ? `Last reading ${last.curr.toLocaleString("en-IN")} (${monthName(last.month)})` : "No readings yet"}</b>
          <span>Next bill is for {monthName(last ? shiftMonth(last.month, 1) : todayISO().slice(0, 7))}. Enter the current meter reading and the bill amount.</span>
        </div>
        <button type="button" className="btn btn-primary" onClick={onReading}>Enter electricity bill</button>
      </div>

      {last && (
        <div className="ex-kpis">
          <div><small>Units last month</small><b>{last.units.toLocaleString("en-IN")} kWh</b></div>
          <div><small>Bill last month</small><b className={over ? "bad" : ""}>{money(last.amount)}</b><span>{over ? `${money(last.amount - POWER_BUDGET)} over budget` : `Budget ${money(POWER_BUDGET)}`}</span></div>
          <div><small>Cost per unit</small><b>₹{(last.amount / last.units).toFixed(2)}</b></div>
          <div><small>Power cost per kg made</small><b>₹{(last.amount / PRODUCTION_KG).toFixed(2)}</b><span>based on {PRODUCTION_KG.toLocaleString("en-IN")} kg a month</span></div>
        </div>
      )}

      <Panel title="Electricity bill and cost per unit" subtitle="Bars are the bill. The line is the cost of each unit. The dashed line is the budget." help="If the line climbs while units stay flat, the tariff or the power factor penalty has changed.">
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#252c52" vertical={false} />
            <XAxis dataKey="m" tick={{ fill: "#8189b3", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="a" tick={{ fill: "#8189b3", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
            <YAxis yAxisId="b" orientation="right" domain={[0, "auto"]} tick={{ fill: "#8189b3", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip {...TIP} />
            <ReferenceLine yAxisId="a" y={POWER_BUDGET} stroke="#fbbf24" strokeDasharray="5 5" />
            <Bar yAxisId="a" dataKey="Bill" fill="#4d8dff" radius={[8, 8, 0, 0]} maxBarSize={44} />
            <Line yAxisId="b" dataKey="Rs per unit" stroke="#fb923c" strokeWidth={2.5} dot={{ r: 4 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </Panel>

      <div className="ex-card">
        <table className="ex-table">
          <thead><tr><th>Month</th><th>Meter reading</th><th className="r">Units</th><th className="r">Bill</th><th className="r">Per unit</th><th className="r">Per kg made</th><th className="r">Change</th><th>Payment</th></tr></thead>
          <tbody>
            {rows.slice().reverse().map((r) => (
              <tr key={r.id}>
                <td><b>{monthName(r.month)}</b><small>{r.billNo}</small></td>
                <td>{r.prev.toLocaleString("en-IN")} to {r.curr.toLocaleString("en-IN")}</td>
                <td className="r">{r.units.toLocaleString("en-IN")}</td>
                <td className="r"><b>{money(r.amount)}</b></td>
                <td className="r">₹{r.perUnit.toFixed(2)}</td>
                <td className="r">₹{r.perKg.toFixed(2)}</td>
                <td className={`r ${r.change > 0 ? "bad" : "ok"}`}>{r.change === null ? "" : `${r.change > 0 ? "+" : ""}${r.change.toFixed(1)}%`}</td>
                <td>{r.stage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}