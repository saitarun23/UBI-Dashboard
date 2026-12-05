import { Gauge, ClipboardList, AlertTriangle, Timer, CalendarClock, Plus } from "lucide-react";
import { HealthRing } from "./Fleet";
import { statusTone } from "../../data/maintenanceData";
import { fmtMin } from "../../data/shopfloorData";
import { formatINR } from "../../data/dashboardData";

export default function MachineCard({ row, onOpen, onReport }) {
  const { m, status, health, tone, due, openCount, stats } = row;

  const facts = [
    { icon: Gauge, label: "Running hours", value: Number(m.hours).toLocaleString("en-IN") },
    { icon: ClipboardList, label: "Open work orders", value: openCount },
    { icon: AlertTriangle, label: "Breakdowns, 90 days", value: stats.breakdowns },
    { icon: Timer, label: "Downtime, 90 days", value: fmtMin(stats.downMin) },
  ];

  return (
    <article className="mn-card">
      <header className={`mn-card-head grad-${statusTone[status]}`}>
        <div>
          <small>{m.process}</small>
          <h4>{m.name}</h4>
          <p>
            {m.make} {m.model}
          </p>
        </div>
        <span className="mn-pill">{status}</span>
      </header>

      <div className="mn-card-body">
        <div className="mn-card-top">
          <HealthRing value={health.score} tone={tone} />
          <div className="mn-due">
            <small>
              <CalendarClock size={13} />
              {m.pm.task}
            </small>
            <span className={`badge badge-${due.tone}`}>{due.label}</span>
            <small>Every {m.pm.everyDays} days</small>
          </div>
        </div>

        <dl className="mn-facts">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label}>
              <dt>
                <Icon size={13} />
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <p className="mn-cost-line">
          Repair and service cost, 90 days: <b>{formatINR(Math.round(stats.cost))}</b>
        </p>

        <div className="mn-card-btns">
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpen}>
            Open machine
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onReport}>
            <Plus size={14} />
            Report breakdown
          </button>
        </div>
      </div>
    </article>
  );
}