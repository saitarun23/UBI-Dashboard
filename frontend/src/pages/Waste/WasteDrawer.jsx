import { Pencil, Trash2 } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import StatusBadge from "../../components/common/StatusBadge";
import "../../components/common/RowActions.css";
import { wasteStages, stageTone, isRework, wasteCost } from "../../data/wasteData";
import { fmtShort } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";
import { formatINR } from "../../data/dashboardData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// Plain-language help and the next button for each stage
function guide(r) {
  if (isRework(r)) {
    return r.stage === "Rework pending"
      ? {
          text: "These goods can be saved. Rework them, then record how much good material you got back. If they cannot be saved, send them to scrap.",
          btns: [
            { key: "reworked", label: "Rework finished", primary: true },
            { key: "toScrap", label: "Cannot be saved: send to scrap" },
          ],
        }
      : { text: "Rework is finished. The recovered quantity went back into production.", btns: [] };
  }
  switch (r.stage) {
    case "Recorded":
      return { text: "The operator has recorded this waste. A QC or production manager must check the weight before it counts as scrap.", btns: [{ key: "verify", label: "Verify the waste", primary: true }] };
    case "Verified":
      return { text: "Verified. Move it into the scrap store so it is counted as scrap stock.", btns: [{ key: "stock", label: "Move to scrap stock", primary: true }] };
    case "In scrap stock":
      return {
        text: "Waiting in the scrap store. Sell it with other scrap of the same type, or recycle or dispose of it.",
        btns: [
          { key: "sell", label: "Sell this scrap type", primary: true },
          { key: "dispose", label: "Recycle or dispose" },
        ],
      };
    default:
      return { text: "This record is closed.", btns: [] };
  }
}

export default function WasteDrawer({ record, api, onClose }) {
  if (!record) return null;

  const r = record;
  const rework = isRework(r);
  const stages = rework ? ["Rework pending", "Reworked"] : wasteStages;
  const si = stages.indexOf(r.stage);
  const g = guide(r);

  const info = [
    ["Date", fmtShort(r.date)],
    ["Process", r.process || "-"],
    ["Machine", r.machine],
    ["Job", r.job],
    ["Material", r.material],
    ["Roll or batch", r.batch || "-"],
    ["Operator", r.operator],
    [rework ? "Rework weight" : "Waste weight", `${r.qty} kg`],
    ...(rework ? [] : [["Scrap type", r.scrapType]]),
    ...(r.verifiedBy ? [["Verified by", r.verifiedBy]] : []),
    ...(r.location ? [["Store location", r.location]] : []),
    ...(rework && r.stage === "Reworked" ? [["Recovered", `${r.recoveredKg} kg`]] : []),
    ...(r.disposal ? [["Disposal", r.disposal]] : []),
  ];

  return (
    <Drawer
      open
      title={r.id}
      subtitle={`${r.category} - ${r.machine}`}
      tone={stageTone[r.stage]}
      onClose={onClose}
      footer={
        <div className="ws-foot">
          <button type="button" className="btn btn-ghost" onClick={() => api.onEdit(r)}>
            <Pencil size={14} />
            Edit
          </button>
          <button type="button" className="btn btn-ghost ws-danger" onClick={() => api.onDelete(r)}>
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      }
    >
      <ol className="ws-stepper">
        {stages.map((s, i) => (
          <li key={s} className={i < si ? "done" : i === si ? "now" : ""}>
            <i className={i <= si ? `grad-${stageTone[s]}` : ""} />
            <span>{s}</span>
          </li>
        ))}
      </ol>

      <div className="ws-guide">
        <p>{g.text}</p>
        {g.btns.length > 0 && (
          <div className="ws-guide-btns">
            {g.btns.map((b) => (
              <button key={b.key} type="button" className={`btn ${b.primary ? "btn-primary" : "btn-ghost"}`} onClick={() => api.onStep(b.key, r)}>
                {b.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <dl className="ws-info">
        {info.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {r.remarks && (
        <div className="ws-sec">
          <h4>{rework ? "What went wrong" : "Remarks"}</h4>
          <p className="ws-note">{r.remarks}</p>
        </div>
      )}

      {!rework && (
        <div className="ws-sec">
          <h4>Money</h4>
          <dl className="ws-money">
            <div>
              <dt>Cost of this waste</dt>
              <dd className="neg">{money(wasteCost(r))}</dd>
            </div>
            {r.disposal === "Sold" && (
              <div>
                <dt>Recovered from sale ({r.saleId})</dt>
                <dd className="pos">{money(r.saleAmount)}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      <div className="ws-sec">
        <h4>History</h4>
        <ul className="ws-hist">
          {r.history.map((h) => (
            <li key={h.id}>
              <span>{h.text}</span>
              <small>{fmtWhen(h.at)}</small>
            </li>
          ))}
        </ul>
      </div>

      <div className="ws-sec">
        <StatusBadge status={r.stage} label={r.stage} />
      </div>
    </Drawer>
  );
}
