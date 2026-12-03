import { Hand, UserRound, Wrench } from "lucide-react";
import { fmtHMS } from "../../data/shopfloorData";
import { runElapsed, runDown } from "../../data/floorActions";

function Ring({ value }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const pct = Math.min(100, Math.max(0, value));
  return (
    <svg viewBox="0 0 64 64" className="mt-ring" aria-label={`${Math.round(pct)} percent done`}>
      <circle cx="32" cy="32" r={r} className="ring-bg" />
      <circle
        cx="32"
        cy="32"
        r={r}
        className="ring-fg"
        strokeDasharray={c}
        strokeDashoffset={c - (c * pct) / 100}
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="37" textAnchor="middle">
        {Math.round(pct)}%
      </text>
    </svg>
  );
}

export default function MachineTile({ machine, run, isDown, now, onOpen }) {
  const state = isDown ? "Breakdown" : run ? run.status : "Idle";
  const pct = run && run.planned > 0 ? (run.output / run.planned) * 100 : 0;

  return (
    <button type="button" className={`mt mt-${state.toLowerCase()}`} onClick={onOpen}>
      <span className="mt-top">
        <span className="mt-state">
          <i className="mt-pulse" />
          {state}
        </span>
        <span className="mt-id">{machine.id}</span>
      </span>

      <strong className="mt-name">{machine.name}</strong>

      {run ? (
        <>
          <span className="mt-job">
            <b>{run.jobId}</b>
            <span>{run.product}</span>
          </span>

          <span className="mt-mid">
            <span>
              <span className="mt-timer">{fmtHMS(runElapsed(run, now))}</span>
              <small className="mt-cap">
                {run.status === "Paused"
                  ? `Paused (${run.pauseReason}) ${fmtHMS(runDown(run, now))}`
                  : "Running time"}
              </small>
            </span>
            <Ring value={pct} />
          </span>

          <span className="mt-foot">
            <UserRound size={14} />
            {run.operator} - {run.shift}
            <span className="mt-qty">
              {run.output.toLocaleString("en-IN")} / {run.planned.toLocaleString("en-IN")}
            </span>
          </span>
        </>
      ) : isDown ? (
        <span className="mt-empty">
          <Wrench size={26} />
          <span>Machine is down. Tap here when it is repaired.</span>
        </span>
      ) : (
        <span className="mt-empty">
          <Hand size={26} />
          <span>Ready for a job. Tap to start one.</span>
        </span>
      )}

      {run && state !== "Idle" && run.status === "Paused" && !isDown && (
        <span className="mt-hint">Tap to resume</span>
      )}
      {run && isDown && <span className="mt-hint">Machine is down. Tap for details</span>}
    </button>
  );
}