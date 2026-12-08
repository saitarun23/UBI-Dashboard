import { useState } from "react";
import { Link } from "react-router-dom";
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
  LayoutDashboard,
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
  Factory,
  BellRing,
} from "lucide-react";
import Panel from "../../components/common/Panel";
import KpiCard from "../../components/common/KpiCard";
import StatCard from "../../components/common/StatCard";
import PageHeader from "../../components/common/PageHeader";
// import DataTable from "../../components/common/DataTable";
// import StatusBadge from "../../components/common/StatusBadge";

import WorkflowGuide from "./WorkflowGuide";
import {
  plants,
  heroKpis,
  quickStats,
  panelHelp,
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

const jobColumns = [
  { key: "job", label: "Job No.", className: "mono" },
  { key: "customer", label: "Customer" },
  { key: "product", label: "Product", className: "muted" },
  { key: "stage", label: "Stuck At" },
  { key: "due", label: "Due Date" },
  {
    key: "status",
    label: "Status",
    render: (value, row) => <StatusBadge status={value} label={`${value} (${row.delay})`} />,
  },
];

const statValue = (id) => quickStats.find((s) => s.id === id)?.value;

export default function Dashboard() {
  const [plant, setPlant] = useState(plants[0]);
  const [period, setPeriod] = useState("This Month");

  const totalExpense = expenseBreakdown.reduce((sum, e) => sum + e.value, 0);
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="dash">
      <PageHeader
        icon={LayoutDashboard}
        title="Hi! Urmila"
        description={`${today}. A simple summary of sales, factory, stock, money and people.`}
      >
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
            <Factory size={15} />
            <select value={plant} onChange={(e) => setPlant(e.target.value)}>
              {plants.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>
      </PageHeader>

      <div className="attention">
        <BellRing size={20} />
        <p>
          <b>Needs your attention today:</b> {statValue("jobs")} delayed jobs,{" "}
          {statValue("machines")} machines down and {statValue("stock")} materials low on stock.
        </p>
      </div>

      <div className="grid-row">
        <Panel
          title="Sales and Production"
          subtitle="Sales in lakhs, production in tonnes, month by month"
          help={panelHelp.salesProduction}
          className="span-8"
        >
          <div className="chart-box">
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
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="sales" name="Sales" stroke="#a855f7" strokeWidth={2.4} fill="url(#gSales)" />
                <Area type="monotone" dataKey="production" name="Production" stroke="#22d3ee" strokeWidth={2.4} fill="url(#gProd)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="Money In and Money Out"
          subtitle="Cash flow in lakhs"
          help={panelHelp.cashFlow}
          className="span-4"
        >
          <div className="chart-box">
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
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="inflow" name="Money In" stroke="#34d399" strokeWidth={2.2} fill="url(#gIn)" />
                <Area type="monotone" dataKey="outflow" name="Money Out" stroke="#e879f9" strokeWidth={2.2} fill="url(#gOut)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid-row">
        <Panel
          title="Production by Process"
          subtitle="Share of today's output"
          help={panelHelp.processOutput}
          className="span-4"
        >
          <div className="donut-wrap">
            <div className="donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={processOutput} dataKey="value" innerRadius={58} outerRadius={84} paddingAngle={3} stroke="none">
                    {processOutput.map((p) => (
                      <Cell key={p.name} fill={p.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center">
                <strong>100%</strong>
                <span>Today</span>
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

        <Panel
          title="Where the Money Goes"
          subtitle="This month's expenses"
          help={panelHelp.expenses}
          className="span-4"
        >
          <div className="donut-wrap">
            <div className="donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseBreakdown} dataKey="value" innerRadius={58} outerRadius={84} paddingAngle={3} stroke="none">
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

        <Panel
          title="Production This Week"
          subtitle="Tonnes produced each day"
          help={panelHelp.weekly}
          className="span-4"
        >
          <div className="chart-box short">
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
      
      <WorkflowGuide />

        <div className="grid-kpi">
        {heroKpis.map((k) => (
          <KpiCard key={k.id} {...k} />
        ))}
      </div>

      <div className="stats-grid">
        {quickStats.map((s) => (
          <StatCard
            key={s.id}
            icon={statIcons[s.icon]}
            tone={s.tone}
            value={s.value}
            label={s.label}
            help={s.help}
            to={s.to}
          />
        ))}
      </div>


    {/*  <div className="grid-row">
        <Panel
          title="Jobs That Need Attention"
          subtitle="Late or stopped production jobs"
          help={panelHelp.jobs}
          action={
            <Link to="/planning">
              View all <ChevronRight size={14} />
            </Link>
          }
          className="span-8"
        >
          <DataTable columns={jobColumns} rows={delayedJobs} rowKey="job" />
        </Panel>

        <Panel
          title="Machine Status"
          subtitle="Is each machine working?"
          help={panelHelp.machines}
          className="span-4"
        >
          <ul className="machine-list">
            {machineStatus.map((m) => (
              <li key={m.name}>
                <div className="machine-row">
                  <span>{m.name}</span>
                  <StatusBadge status={m.status} />
                </div>
                <div className="bar">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${m.load}%`,
                      background: m.status === "Breakdown" ? "var(--red)" : "var(--grad-cyan)",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid-row">
        <Panel
          title="Things To Act On"
          subtitle="Warnings from stock, machines, safety and finance"
          help={panelHelp.alerts}
          className="span-4"
        >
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
          title="Waiting for Your Approval"
          subtitle={`${approvals.length} items shown`}
          help={panelHelp.approvals}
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
                  <Link to="/approvals" className="btn-approve">
                    Review
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Budget vs Actual Spending"
          subtitle="Red means we spent more than planned"
          help={panelHelp.budget}
          className="span-4"
        >
          <ul className="budget-list">
            {budgetVsActual.map((b) => {
              const pct = Math.min((b.actual / b.budget) * 100, 100);
              const over = b.actual > b.budget;
              return (
                <li key={b.category}>
                  <div className="budget-row">
                    <span>{b.category}</span>
                    <span className={over ? "over" : "under"}>
                      {over ? "Over by " : "Saved "}
                      {formatCompactINR(Math.abs(b.actual - b.budget))}
                    </span>
                  </div>
                  <div className="bar">
                    <div
                      className="bar-fill"
                      style={{ width: `${pct}%`, background: over ? "var(--red)" : "var(--green)" }}
                    />
                  </div>
                  <div className="budget-foot">
                    <span>Planned {formatCompactINR(b.budget)}</span>
                    <span>Spent {formatCompactINR(b.actual)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
      */}
    </div>
  );
}