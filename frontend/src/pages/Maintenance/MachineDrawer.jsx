import { Plus, CalendarClock, Pencil } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { HealthRing } from "./Fleet";
import { statusTone, stageTone, nextDue } from "../../data/maintenanceData";
import { fmtShort } from "../../utils/dates";
import { fmtMin } from "../../data/shopfloorData";
import { formatINR } from "../../data/dashboardData";

export default function MachineDrawer({ row, orders, api, onClose }) {
  if (!row) return null;
  const { m, status, health, tone, due, stats } = row;
  const mine = orders.filter((o) => o.machineId === m.id).sort((a, b) => b.createdAt - a.createdAt);

  const info = [
    ["Process", m.process],
    ["Make and model", `${m.make} ${m.model}`],
    ["Serial number", m.serial],
    ["Installed", fmtShort(m.installed)],
    ["Running hours", Number(m.hours).toLocaleString("en-IN")],
    ["Machine owner", m.owner],
    ["Warranty until", fmtShort(m.warrantyTill)],
    ["Service plan", `${m.pm.task}, every ${m.pm.everyDays} days`],
    ["Last serviced", fmtShort(m.pm.lastDone)],
    ["Next service", fmtShort(nextDue(m))],
  ];

  const parts = [
    health.penalty.breakdown && `Open breakdown: minus ${health.penalty.breakdown}`,
    health.penalty.overdue && `Service overdue ${health.overdue} days: minus ${health.penalty.overdue}`,
    health.penalty.history && `${health.recent} breakdown(s) in 90 days: minus ${health.penalty.history}`,
  ].filter(Boolean);

  const footer = (
    <>
      <button type="button" className="btn btn-primary" onClick={api.onReport}>
        <Plus size={15} />
        Report breakdown
      </button>
      <button type="button" className="btn btn-ghost" onClick={api.onSchedule}>
        <CalendarClock size={15} />
        Schedule maintenance
      </button>
      <button type="button" className="btn btn-ghost" onClick={api.onEdit}>
        <Pencil size={15} />
        Edit machine
      </button>
    </>
  );

  return (
    <Drawer open tone={statusTone[status]} title={m.name} subtitle={`${m.id} - ${status}`} onClose={onClose} footer={footer}>
      <div className="mn-md-top">
        <HealthRing value={health.score} tone={tone} size={96} />
        <div>
          <strong>Health score {health.score} out of 100</strong>
          <p className="mn-note">
            {parts.length === 0 ? "Nothing is pulling the score down." : parts.join(". ") + "."}
          </p>
          <span className={`badge badge-${due.tone}`}>Next service: {due.label}</span>
        </div>
      </div>

      <div className="mn-info">
        {info.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>

      <div className="mn-md-stats">
        <div><small>Breakdowns, 90 days</small><strong>{stats.breakdowns}</strong></div>
        <div><small>Downtime, 90 days</small><strong>{fmtMin(stats.downMin)}</strong></div>
        <div><small>Cost, 90 days</small><strong>{formatINR(Math.round(stats.cost))}</strong></div>
      </div>

      <section>
        <h4 className="mn-sec-h">Work order history</h4>
        {mine.length === 0 ? (
          <p className="mn-note">No work orders yet.</p>
        ) : (
          <ul className="mn-md-list">
            {mine.map((o) => (
              <li key={o.id}>
                <button type="button" onClick={() => api.onOpenWo(o.id)}>
                  <span className={`mn-md-dot grad-${stageTone[o.stage]}`} />
                  <span>
                    <b className="mono">{o.id}</b> {o.title}
                    <small>
                      {o.kind} - {o.stage}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Drawer>
  );
}