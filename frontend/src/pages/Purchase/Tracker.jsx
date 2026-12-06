import { formatINR, formatCompactINR } from "../../data/dashboardData";
import { fmtShort } from "../../utils/dates";
import {
  stages,
  stageTone,
  stageIndex,
  caseValue,
  valueIsEstimate,
  statusText,
  isLate,
} from "../../data/purchaseData";

const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Six arrow-shaped stage counters. Click one to filter the list.
export function Funnel({ counts, values, active, onSelect }) {
  return (
    <div className="pfn" role="group" aria-label="Requests by stage">
      {stages.map((s) => (
        <button
          key={s}
          type="button"
          className={`pfn-seg grad-${stageTone[s]} ${active === s ? "on" : ""} ${
            active && active !== s ? "dim" : ""
          }`}
          onClick={() => onSelect(active === s ? "" : s)}
        >
          <span className="pfn-name">{s}</span>
          <strong>{counts[s] || 0}</strong>
          <small>{values[s] ? formatCompactINR(values[s]) : "No value"}</small>
        </button>
      ))}
    </div>
  );
}

// A progress rail like parcel tracking
export function Rail({ stage }) {
  const ci = stageIndex(stage);
  return (
    <span className="rail" aria-label={`Stage: ${stage}`}>
      {stages.map((s, i) => (
        <span key={s} className={`rail-seg ${i < ci ? "done" : i === ci ? "now" : ""}`} title={s}>
          <i className={i <= ci ? `grad-${stageTone[s]}` : ""} />
          {i === ci && <b>{s}</b>}
        </span>
      ))}
    </span>
  );
}

export function TrackerRow({ req, onOpen }) {
  const late = isLate(req);
  return (
    <button type="button" className="trk" onClick={onOpen}>
      <span className={`trk-bar grad-${stageTone[req.stage]}`} />
      <span className="trk-main">
        <b className="mono">{req.id}</b>
        <strong>{req.name}</strong>
        <em>
          {num(req.qty)} {req.uom} - {req.department} - needed {fmtShort(req.neededBy)}
        </em>
      </span>
      <Rail stage={req.stage} />
      <span className="trk-side">
        <b>
          {formatINR(Math.round(caseValue(req)))}
          {valueIsEstimate(req) ? " (est.)" : ""}
        </b>
        <small>{statusText(req)}</small>
        <span className="trk-tags">
          {req.priority === "Urgent" && <span className="badge badge-red">Urgent</span>}
          {req.priority === "High" && <span className="badge badge-amber">High</span>}
          {late && <span className="badge badge-red">Late</span>}
        </span>
      </span>
    </button>
  );
}