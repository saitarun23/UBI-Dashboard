import { Check, Pencil, Trash2, Plus } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import "../../components/common/RowActions.css";
import { woStages, stageTone, sevBadge, partsCost, woCost, downtimeMin } from "../../data/maintenanceData";
import { fmtShort } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";
import { fmtMin } from "../../data/shopfloorData";
import { formatINR } from "../../data/dashboardData";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Plain-language help and the next button for each stage
function guide(o) {
  switch (`${o.kind}:${o.stage}`) {
    case "Breakdown:Reported":
      return { text: "The machine is marked down in Shop Floor. Choose a technician to start the inspection.", btns: [{ key: "inspect", label: "Start inspection" }] };
    case "Breakdown:Inspection":
      return { text: "Find out what is wrong. When you know the cause, start the repair.", btns: [{ key: "repair", label: "Record cause and start repair" }] };
    case "Breakdown:Repair":
      return {
        text: o.testResult === "Failed"
          ? "The last test failed. Fix the problem again, then send it for testing."
          : "Repair the machine and add any spare parts you use. When the repair is done, send it for testing.",
        btns: [{ key: "test", label: "Repair finished: send for testing" }],
      };
    case "Breakdown:Testing":
      return { text: "Run the machine and check that it works properly. Then record the result.", btns: [{ key: "result", label: "Record test result" }] };
    case "Breakdown:Approval":
      return { text: "The test passed. A manager must approve before the machine goes back to work.", btns: [{ key: "approve", label: "Approve: back in service" }] };
    case "Breakdown:Back in service":
      return { text: "The machine is back in service. This work order is closed.", btns: [] };
    case "Preventive:Scheduled":
      return { text: "Start the work on the planned day.", btns: [{ key: "startPm", label: "Start maintenance" }] };
    case "Preventive:In progress":
      return { text: "Do the checks and add any parts you use. Then finish the job.", btns: [{ key: "finishPm", label: "Finish maintenance" }] };
    default:
      return { text: "This job is done. The machine's next service date has been reset.", btns: [] };
  }
}

function partsAllowed(o) {
  return o.kind === "Breakdown"
    ? ["Inspection", "Repair", "Testing"].includes(o.stage)
    : o.stage === "In progress";
}

export default function WorkOrderDrawer({ order, machine, now, api, onClose }) {
  if (!order) return null;

  const o = order;
  const stages = woStages[o.kind] || [];
  const si = stages.indexOf(o.stage);
  const g = guide(o);
  const closed = o.stage === "Back in service" || o.stage === "Done";

  const info =
    o.kind === "Breakdown"
      ? [
          ["Machine", machine ? machine.name : o.machineId],
          ["How serious", o.severity],
          ["Reported by", o.reportedBy],
          ["Reported", fmtWhen(o.reportedAt)],
          ["Technician", o.assignedTo || "Not assigned"],
          ["External vendor", o.vendor || "-"],
          ["Cause", o.cause || "-"],
          ["Repair plan", o.plan || "-"],
          ["Work done", o.action || "-"],
          ["Test result", o.testResult || "-"],
          ["Approved by", o.approvedBy || "-"],
          [o.stage === "Back in service" ? "Total downtime" : "Down for", fmtMin(downtimeMin(o, now))],
        ]
      : [
          ["Machine", machine ? machine.name : o.machineId],
          ["Planned for", fmtShort(o.scheduledFor)],
          ["Technician", o.assignedTo || "Not assigned"],
          ["Done on", o.doneOn ? fmtShort(o.doneOn) : "-"],
          ["Findings", o.action || "-"],
        ];

  const footer = (
    <>
      <button type="button" className="btn btn-ghost" onClick={api.onEdit}>
        <Pencil size={15} />
        Edit
      </button>
      <button type="button" className="btn btn-ghost" onClick={api.onDelete}>
        <Trash2 size={15} />
        Delete
      </button>
    </>
  );

  return (
    <Drawer
      open
      tone={stageTone[o.stage] || "indigo"}
      title={o.title}
      subtitle={`${o.id} - ${o.kind === "Breakdown" ? "Breakdown" : "Preventive maintenance"} - ${o.stage}`}
      onClose={onClose}
      footer={footer}
    >
      <ol className={`mn-stepper n${stages.length}`}>
        {stages.map((s, i) => (
          <li key={s} className={i < si || closed ? "done" : i === si ? "now" : ""}>
            <span className={i <= si || closed ? `grad-${stageTone[s]}` : ""}>
              {i < si || closed ? <Check size={13} /> : i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>

      <section className="mn-guide">
        <p>{g.text}</p>
        {g.btns.length > 0 && (
          <div className="mn-guide-btns">
            {g.btns.map((b) => (
              <button key={b.key} type="button" className="btn btn-primary" onClick={() => api.onStep(b.key)}>
                {b.label}
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="mn-info">
        {o.kind === "Breakdown" && (
          <div>
            <small>Severity</small>
            <span className={`badge badge-${sevBadge[o.severity] || "blue"}`}>{o.severity}</span>
          </div>
        )}
        {info.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>

      <section>
        <div className="mn-sec-head">
          <h4>Spare parts used</h4>
          {partsAllowed(o) && (
            <button type="button" className="btn btn-primary btn-sm" onClick={api.onAddPart}>
              <Plus size={14} />
              Add part
            </button>
          )}
        </div>
        {o.parts.length === 0 ? (
          <p className="mn-note">No parts used yet.</p>
        ) : (
          <ul className="mn-parts">
            {o.parts.map((p) => (
              <li key={p.id}>
                <div>
                  <strong>{p.name}</strong>
                  <small>
                    {num(p.qty)} {p.uom} - {p.source === "Stock" ? "issued from the warehouse" : "bought outside"}
                  </small>
                </div>
                <b>{money(p.cost)}</b>
                {p.source === "Outside" && !closed ? (
                  <button type="button" className="icon-action danger" onClick={() => api.onRemovePart(p.id)} aria-label="Remove part" title="Remove part">
                    <Trash2 size={14} />
                  </button>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mn-cost">
        <h4>Cost of this job</h4>
        <dl>
          <div><dt>Spare parts</dt><dd>{money(partsCost(o))}</dd></div>
          <div><dt>Labour ({num(o.labourHours)} h)</dt><dd>{money(o.labourCost)}</dd></div>
          <div><dt>Outside vendor</dt><dd>{money(o.vendorCost)}</dd></div>
          <div className="total"><dt>Total</dt><dd>{money(woCost(o))}</dd></div>
        </dl>
      </section>

      <section>
        <h4 className="mn-sec-h">Timeline</h4>
        {o.history.length === 0 ? (
          <p className="mn-note">Nothing recorded yet.</p>
        ) : (
          <ul className="mn-tl">
            {o.history.map((h) => (
              <li key={h.id}>
                <span className="mn-tl-dot" />
                <div>
                  <strong>{h.text}</strong>
                  <small>{fmtWhen(h.at)}</small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Drawer>
  );
}