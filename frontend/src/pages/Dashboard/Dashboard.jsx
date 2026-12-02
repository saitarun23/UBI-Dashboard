import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  ClipboardList,
  FileText,
  AlertTriangle,
  Cog,
  PackageMinus,
  ShieldAlert,
  Users,
  CheckCheck,
  ChevronRight,
  Package,
  Wrench,
  Flame,
  Landmark,
  Layers,
  CalendarDays,
} from "lucide-react";
import Panel from "../../components/common/Panel";
import KpiCard from "../../components/common/KpiCard";
import {
  plants,
  heroKpis,
  quickStats,
  salesVsProduction,
  cashFlow,
  processOutput,
  expenseBreakdown,
  weeklyProduction,
  delayedJobs,
  alerts,
  approvals,
  budgetVsActual,
  machineStatus,
  formatINR,
  formatCompactINR,
} from "../../data/dashboardData";
import "./Dashboard.css";

const statIcons = {
  orders: ClipboardList,
  quotes: FileText,
  jobs: AlertTriangle,
  machines: Cog,
  stock: PackageMinus,
  qc: ShieldAlert,
  hr: Users,
  approvals: CheckCheck,
};

const alertIcons = {
  stock: Package,
  machine: Cog,
  maintenance: Wrench,
  safety: Flame,
  emi: Landmark,
  tooling: Layers,
};

const tooltipStyle = {
  background: "#0f1330",
  border: "1px solid #252c52",
  borderRadius: 10,
  fontSize: 12,
  color: "#e8eaf6",
};

const axisTick = { fill: "#8189b3", fontSize: 11 };

const statusBadge = (status) => {
  if (status === "Delayed") return "badge badge-red";
  if (status === "On Hold") return "badge badge-amber";
  return "badge badge-green";
};

const machineBadge = (status) => {
  if (status === "Running") return "badge badge-green";
  if (status === "Breakdown") return "badge badge-red";
  return "badge badge-amber";
};

export default function Dashboard() {
  const [plant, setPlant] = useState(plants[0]);
  const [period, setPeriod] = useState("This Month");

  const totalExpense = expenseBreakdown.reduce((sum, e) => sum + e.value, 0);

  return (
    <div className="dash">
      {/* Header */}
      <div className="dash-head">
        <div>
          <h1>Management Dashboard</h1>
          <p>Live view of sales, production, stock, finance and people across the company.</p>
        </div>
        <div className="dash-filters">
          <label className="filter">
            <CalendarDays size={15} />
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option>Today</option>
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
          </label>
          <label className="filter">
            <Factory15 />
            <select value={plant} onChange={(e) => setPlant(e.target.value)}>
              {plants.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Hero KPIs */}
      <div className="grid-kpi">
        {heroKpis.map((k) => (
          <KpiCard key={k.id} {...k} />
        ))}
      </div>

      {/* Quick stats */}
      <div className="grid-stats">
        {quickStats.map((s) => {
          const Icon = statIcons[s.icon];
          return (
            <div className="stat" key={s.id}>
              <span className={`stat-icon tone-${s.tone}`}>
                <Icon size={18} />
              </span>
              <div>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts row 1 */}
      <div className="grid-row">
        <Panel
          title="Sales vs Production"
          subtitle="Value in lakhs / output in tonnes, monthly trend"
          className="span-8"
        >
          <div className="chart-h280">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesVsProduction} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gProd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#252c52" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#b4b9d8" }} />
                <Area type="monotone" dataKey="sales" name="Sales" stroke="#a855f7" strokeWidth={2.4} fill="url(#gSales)" />
                <Area type="monotone" dataKey="production" name="Production" stroke="#22d3ee" strokeWidth={2.4} fill="url(#gProd)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Cash Flow" subtitle="Inflow vs outflow in lakhs" className="span-4">
          <div className="chart-h280">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashFlow} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e879f9" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#e879f9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#252c52" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#b4b9d8" }} />
                <Area type="monotone" dataKey="inflow" name="Inflow" stroke="#34d399" strokeWidth={2.2} fill="url(#gIn)" />
                <Area type="monotone" dataKey="outflow" name="Outflow" stroke="#e879f9" strokeWidth={2.2} fill="url(#gOut)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Charts row 2 */}
      <div className="grid-row">
        <Panel title="Output by Process" subtitle="Share of today's production" className="span-4">
          <div className="donut-wrap">
            <div className="donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={processOutput}
                    dataKey="value"
                    innerRadius={58}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {processOutput.map((p) => (
                      <Cell key={p.name} fill={p.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center">
                <strong>100</strong>
                <span>Percent</span>
              </div>
            </div>
            <ul className="legend">
              {processOutput.map((p) => (
                <li key={p.name}>
                  <span className="ring" style={{ borderColor: p.color }} />
                  <span>{p.name}</span>
                  <b>{p.value}%</b>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel title="Expenses & Utilities" subtitle="Current month breakdown" className="span-4">
          <div className="donut-wrap">
            <div className="donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseBreakdown}
                    dataKey="value"
                    innerRadius={58}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {expenseBreakdown.map((e) => (
                      <Cell key={e.name} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatINR(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center">
                <strong>{formatCompactINR(totalExpense)}</strong>
                <span>Total</span>
              </div>
            </div>
            <ul className="legend">
              {expenseBreakdown.map((e) => (
                <li key={e.name}>
                  <span className="ring" style={{ borderColor: e.color }} />
                  <span>{e.name}</span>
                  <b>{formatCompactINR(e.value)}</b>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel title="Production per Weekday" subtitle="Tonnes produced this week" className="span-4">
          <div className="chart-h240">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyProduction} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#8f5cf6" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#252c52" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={axisTick} axisLine={false} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(168,85,247,0.08)" }} />
                <Bar dataKey="output" name="Output (T)" fill="url(#gBar)" radius={[6, 6, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Tables row */}
      <div className="grid-row">
        <Panel
          title="Delayed and Held Jobs"
          subtitle="Jobs that need planner attention"
          action={<>View all <ChevronRight size={14} /></>}
          className="span-8"
        >
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Stage</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {delayedJobs.map((j) => (
                  <tr key={j.job}>
                    <td className="mono">{j.job}</td>
                    <td>{j.customer}</td>
                    <td className="muted">{j.product}</td>
                    <td>{j.stage}</td>
                    <td>{j.due}</td>
                    <td>
                      <span className={statusBadge(j.status)}>
                        {j.status} ({j.delay})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Machine Status" subtitle="Live utilization" className="span-4">
          <ul className="machine-list">
            {machineStatus.map((m) => (
              <li key={m.name}>
                <div className="machine-row">
                  <span>{m.name}</span>
                  <span className={machineBadge(m.status)}>{m.status}</span>
                </div>
                <div className="bar">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${m.load}%`,
                      background:
                        m.status === "Breakdown" ? "var(--red)" : "var(--grad-cyan)",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Alerts + approvals + budget */}
      <div className="grid-row">
        <Panel title="Alerts and Reminders" subtitle="Stock, machines, safety and finance" className="span-4">
          <ul className="alert-list">
            {alerts.map((a) => {
              const Icon = alertIcons[a.type] || AlertTriangle;
              return (
                <li key={a.id}>
                  <span className={`alert-icon lvl-${a.level}`}>
                    <Icon size={16} />
                  </span>
                  <div>
                    <strong>{a.title}</strong>
                    <span>{a.meta}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          title="Pending Approvals"
          subtitle={`${approvals.length} items waiting`}
          className="span-4"
        >
          <ul className="approval-list">
            {approvals.map((a) => (
              <li key={a.id}>
                <div>
                  <strong>{a.title}</strong>
                  <span>
                    {a.by} - {a.amount}
                  </span>
                </div>
                <div className="approval-actions">
                  <span className="badge badge-purple">{a.type}</span>
                  <button className="btn-approve">Review</button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Budget vs Actual" subtitle="Over-budget items are highlighted" className="span-4">
          <ul className="budget-list">
            {budgetVsActual.map((b) => {
              const pct = Math.min((b.actual / b.budget) * 100, 130);
              const over = b.actual > b.budget;
              return (
                <li key={b.category}>
                  <div className="budget-row">
                    <span>{b.category}</span>
                    <span className={over ? "over" : "under"}>
                      {over ? "+" : "-"}
                      {formatCompactINR(Math.abs(b.actual - b.budget))}
                    </span>
                  </div>
                  <div className="bar">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${Math.min(pct, 100)}%`,
                        background: over ? "var(--red)" : "var(--green)",
                      }}
                    />
                  </div>
                  <div className="budget-foot">
                    <span>Budget {formatCompactINR(b.budget)}</span>
                    <span>Actual {formatCompactINR(b.actual)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* Small local icon wrapper so the import list stays tidy */
function Factory15() {
  return <Cog size={15} />;
}