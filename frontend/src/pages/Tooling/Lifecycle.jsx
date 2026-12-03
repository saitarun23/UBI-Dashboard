import { stages, stageTone, stageText } from "../../data/toolingData";

// Six clickable counters. Click one to filter the racks.
export function StageBar({ counts, active, onSelect }) {
  return (
    <div className="sb" role="group" aria-label="Cylinders by stage">
      {stages.map((s) => (
        <button
          key={s}
          type="button"
          className={`sb-item ${active === s ? "on" : ""}`}
          onClick={() => onSelect(active === s ? "" : s)}
          title={stageText[s]}
        >
          <span className={`sb-num grad-${stageTone[s]}`}>{counts[s] || 0}</span>
          <span className="sb-text">
            <strong>{s}</strong>
            <small>{stageText[s]}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

// Shows where one cylinder is in its life
export function StageTrack({ current }) {
  return (
    <ol className="lc">
      {stages.map((s) => (
        <li key={s} className={`lc-step ${s === current ? `now grad-${stageTone[s]}` : ""}`}>
          {s}
        </li>
      ))}
    </ol>
  );
}