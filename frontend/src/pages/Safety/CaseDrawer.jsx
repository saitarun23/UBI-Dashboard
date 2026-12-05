import { Pencil, Trash2 } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { caseStages, stageTone, sevBadge, caseOverdue } from "../../data/safetyData";
import { fmtShort } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";

// Plain-language help and the next button for each stage
function guide(c) {
  switch (c.stage) {
    case "Reported":
      return { text: "Someone reported this. Give it to a person, say what must be done and by when.", btns: [{ key: "assign", label: "Assign corrective action", primary: true }] };
    case "Assigned":
      return { text: "The assigned person does the work. When it is done, record what was done.", btns: [{ key: "complete", label: "Work completed", primary: true }] };
    case "Completed":
      return { text: "A safety manager must check that the fix really works before it is closed.", btns: [{ key: "verify", label: "Verify the fix", primary: true }] };
    case "Verified":
      return { text: "Verified. Close the case.", btns: [{ key: "close", label: "Close the case", primary: true }] };
    default:
      return { text: "This case is closed.", btns: [] };
  }
}

export default function CaseDrawer({ item, equipName, api, onClose }) {
  if (!item) return null;
  const c = item;
  const si = caseStages.indexOf(c.stage);
  const g = guide(c);
  const late = caseOverdue(c);

  const info = [
    ["Type", c.kind],
    ["Date", fmtShort(c.date)],
    ["Where", c.location],
    ["Equipment", equipName || "-"],
    ["Reported by", c.reportedBy],
    ["Assigned to", c.assignedTo || "-"],
    ["Due date", c.dueDate ? `${fmtShort(c.dueDate)}${late ? " (overdue)" : ""}` : "-"],
    ["Verified by", c.verifiedBy || "-"],
  ];

  return (
    <Drawer
      open
      title={c.id}
      subtitle={c.title}
      tone={stageTone[c.stage]}
      onClose={onClose}
      footer={
        <div className="sf-foot">
          <button type="button" className="btn btn-ghost" onClick={() => api.onEdit(c)}>
            <Pencil size={14} />
            Edit
          </button>
          <button type="button" className="btn btn-ghost sf-danger" onClick={() => api.onDelete(c)}>
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      }
    >
      <ol className="sf-stepper">
        {caseStages.map((s, i) => (
          <li key={s} className={i === si ? "now" : ""}>
            <i className={i <= si ? `grad-${stageTone[s]}` : ""} />
            <span>{s}</span>
          </li>
        ))}
      </ol>

      <div className="sf-guide">
        <p>{g.text}</p>
        {g.btns.length > 0 && (
          <div className="sf-guide-btns">
            {g.btns.map((b) => (
              <button key={b.key} type="button" className={`btn ${b.primary ? "btn-primary" : "btn-ghost"}`} onClick={() => api.onStep(b.key, c)}>
                {b.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <span className={`badge badge-${sevBadge[c.severity] || "blue"}`}>{c.severity} severity</span>

      <dl className="sf-info">
        {info.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {c.action && (
        <div className="sf-sec">
          <h4>Corrective action</h4>
          <p className="sf-note">{c.action}</p>
        </div>
      )}
      {c.completion && (
        <div className="sf-sec">
          <h4>Work done</h4>
          <p className="sf-note">{c.completion}</p>
        </div>
      )}

      <div className="sf-sec">
        <h4>History</h4>
        <ul className="sf-hist">
          {c.history.map((h) => (
            <li key={h.id}>
              <span>{h.text}</span>
              <small>{fmtWhen(h.at)}</small>
            </li>
          ))}
        </ul>
      </div>
    </Drawer>
  );
}