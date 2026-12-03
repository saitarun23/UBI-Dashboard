import { Layers, Pencil, Trash2, Wrench, ArrowLeft, ArrowRight } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import {
  jobStages,
  jobDelay,
  jobFinish,
  jobBlockers,
  slotEnd,
  machineByName,
  processColor,
  materialStates,
  toolingStates,
} from "../../data/planningData";
import { fmtShort } from "../../utils/dates";

const stageTone = { Unscheduled: "yellow", Scheduled: "blue", Running: "orange", Completed: "green" };
const forwardLabel = ["Mark as scheduled", "Release to shop floor", "Mark as completed"];
const num = (v) => Number(v || 0).toLocaleString("en-IN");

export default function JobDrawer({
  job,
  onClose,
  onEdit,
  onDelete,
  onSetField,
  onMove,
  onAddSlot,
  onEditSlot,
  onDeleteSlot,
}) {
  if (!job) return null;

  const route = job.route || [];
  const slots = job.slots || [];
  const finish = jobFinish(job);
  const delay = jobDelay(job);
  const blockers = jobBlockers(job);
  const stageIdx = jobStages.indexOf(job.stage);

  const info = [
    ["Customer", job.customer],
    ["Sales order", job.soId || "-"],
    ["Quantity", `${num(job.qty)} units`],
    ["Due date", fmtShort(job.due)],
    ["Planned finish", finish ? fmtShort(finish) : "Not planned"],
    ["Priority", job.priority],
  ];

  const footer = (
    <>
      {stageIdx > 0 && (
        <button type="button" className="btn btn-ghost" onClick={() => onMove(-1)}>
          <ArrowLeft size={16} />
          Move back
        </button>
      )}
      {stageIdx < jobStages.length - 1 && (
        <button type="button" className="btn btn-primary" onClick={() => onMove(1)}>
          {forwardLabel[stageIdx]}
          <ArrowRight size={16} />
        </button>
      )}
      <button type="button" className="btn btn-ghost" onClick={onEdit}>
        <Pencil size={15} />
        Edit
      </button>
      <button type="button" className="btn btn-ghost" onClick={onDelete}>
        <Trash2 size={15} />
        Delete
      </button>
    </>
  );

  return (
    <Drawer
      open
      tone={stageTone[job.stage] || "indigo"}
      title={job.product}
      subtitle={`${job.id} - ${job.customer} - ${job.stage}`}
      onClose={onClose}
      footer={footer}
    >
      <div className="dw-info">
        {info.map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {delay > 0 && (
        <div className="dw-alert">
          Planned finish is {delay} day{delay > 1 ? "s" : ""} after the due date. Move a step earlier or
          use a free machine.
        </div>
      )}

      <section className="dw-sec">
        <h4>1. Is everything ready?</h4>
        <div className="ready-grid">
          <label className={`ready-box ${job.material === "Ready" ? "ok" : "bad"}`}>
            <span className="ready-ico">
              <Layers size={18} />
            </span>
            <span>
              <small>Material</small>
              <select value={job.material} onChange={(e) => onSetField("material", e.target.value)}>
                {materialStates.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <label className={`ready-box ${job.tooling === "Ready" ? "ok" : "bad"}`}>
            <span className="ready-ico">
              <Wrench size={18} />
            </span>
            <span>
              <small>Cylinders and plates</small>
              <select value={job.tooling} onChange={(e) => onSetField("tooling", e.target.value)}>
                {toolingStates.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </span>
          </label>
        </div>
        <p className="dw-note">
          {blockers.length === 0
            ? "All clear. This job can be released to the shop floor once it is scheduled."
            : `${blockers.join(". ")}. The job cannot be released until this is fixed. Check Inventory, Purchase and Cylinder and Plates.`}
        </p>
      </section>

      <section className="dw-sec">
        <h4>2. Give each step a machine and a date</h4>
        <ol className="route">
          {route.map((p, i) => {
            const mine = slots.filter((s) => s.process === p);
            return (
              <li className="route-step" key={p}>
                <span className={`route-ico grad-${processColor[p] || "blue"}`}>{i + 1}</span>
                <div className="route-main">
                  <strong>{p}</strong>
                  {mine.length === 0 ? (
                    <small className="route-none">Not scheduled yet</small>
                  ) : (
                    mine.map((s) => {
                      const down = machineByName[s.machine] && machineByName[s.machine].status === "Breakdown";
                      return (
                        <div className="slot" key={s.id}>
                          <span>
                            <b>{s.machine}</b> - {fmtShort(s.start)} to {fmtShort(slotEnd(s))} ({s.days}{" "}
                            {Number(s.days) === 1 ? "day" : "days"})
                          </span>
                          <small>
                            {s.shift}
                            {s.operator ? ` - ${s.operator}` : ""}
                          </small>
                          {down && <span className="badge badge-red">Machine is down</span>}
                          <span className="slot-actions">
                            <button type="button" onClick={() => onEditSlot(s.id)} aria-label="Edit booking" title="Edit booking">
                              <Pencil size={14} />
                            </button>
                            <button type="button" className="danger" onClick={() => onDeleteSlot(s.id)} aria-label="Remove booking" title="Remove booking">
                              <Trash2 size={14} />
                            </button>
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAddSlot(p)}>
                  {mine.length === 0 ? "Schedule" : "Add"}
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    </Drawer>
  );
}