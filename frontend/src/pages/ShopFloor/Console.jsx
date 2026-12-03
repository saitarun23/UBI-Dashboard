import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Pause,
  Square,
  Wrench,
  Package,
  Recycle,
  UserRound,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Clock,
  Layers,
  Zap,
  Coffee,
  ShieldCheck,
  Cog,
} from "lucide-react";
import {
  reasons,
  qcResults,
  outputSteps,
  wasteSteps,
  shiftNames,
  fmtHMS,
  fmtClock,
} from "../../data/shopfloorData";
import { runElapsed, runDown } from "../../data/floorActions";
import LogFeed from "./LogFeed";

const reasonIcon = {
  "Material change": Layers,
  "Setup or changeover": Cog,
  "Waiting for material": Clock,
  "Quality check": ShieldCheck,
  "Operator break": Coffee,
  "Power cut": Zap,
  "Machine fault": Wrench,
};

const num = (v) => Number(v || 0).toLocaleString("en-IN");

/* ---------- Idle machine: choose a job and start ---------- */
function StartPanel({ machine, jobs, shift, onStart, onMarkDown }) {
  const [jobId, setJobId] = useState("");
  const [operator, setOperator] = useState("");
  const [picked, setPicked] = useState(shift);
  const [setup, setSetup] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) {
      setError("Choose a job first.");
      return;
    }
    if (!operator.trim()) {
      setError("Enter the operator name.");
      return;
    }
    onStart({ job, operator: operator.trim(), shift: picked, setupMin: setup });
  };

  return (
    <>
      <section className="con-card">
        <h3>1. Choose the job</h3>
        {jobs.length === 0 ? (
          <p className="con-note">
            No job is released for {machine.process}. Open a job in Production Planning and press
            "Release to shop floor".
            <br />
            <Link to="/planning" className="btn btn-ghost" style={{ marginTop: 12 }}>
              Open Production Planning
            </Link>
          </p>
        ) : (
          <div className="job-grid">
            {jobs.map((j) => (
              <button
                key={j.id}
                type="button"
                className={`job-pick ${jobId === j.id ? "on" : ""}`}
                onClick={() => {
                  setJobId(j.id);
                  setError("");
                }}
              >
                <b>{j.id}</b>
                <strong>{j.product}</strong>
                <span>
                  {j.customer} - {num(j.qty)} units
                </span>
                <em className={j.booked ? "ok" : ""}>
                  {j.booked ? "Booked on this machine" : "Not booked on this machine"}
                </em>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="con-card">
        <h3>2. Who is working, and which shift?</h3>
        <div className="con-fields">
          <label>
            <span>Operator name</span>
            <input
              className="big-input"
              type="text"
              value={operator}
              placeholder="e.g. Ravi"
              onChange={(e) => {
                setOperator(e.target.value);
                setError("");
              }}
            />
          </label>
          <label>
            <span>Setup time (minutes)</span>
            <input
              className="big-input"
              type="number"
              min="0"
              inputMode="numeric"
              value={setup}
              placeholder="Optional"
              onChange={(e) => setSetup(e.target.value)}
            />
          </label>
        </div>

        <div className="opt-row">
          {shiftNames.map((s) => (
            <button
              key={s}
              type="button"
              className={`opt ${picked === s ? "on" : ""}`}
              onClick={() => setPicked(s)}
            >
              {s}
            </button>
          ))}
        </div>

        {error && <p className="con-error">{error}</p>}

        <div className="con-actions">
          <button type="button" className="big-btn big-green" onClick={submit}>
            <Play size={22} />
            Start job
          </button>
          <button type="button" className="big-btn big-ghost" onClick={onMarkDown}>
            <Wrench size={20} />
            Report breakdown
          </button>
        </div>
      </section>
    </>
  );
}

/* ---------- Idle machine that is down ---------- */
function DownPanel({ machine, onFix }) {
  return (
    <section className="con-card con-down">
      <span className="con-down-ico">
        <Wrench size={34} />
      </span>
      <h3>{machine.name} is down</h3>
      <p className="con-note">
        Jobs cannot start on this machine until it is repaired. When Maintenance has fixed it, press the
        button below to put it back in service.
      </p>
      <button type="button" className="big-btn big-green" onClick={onFix}>
        <CheckCircle2 size={22} />
        Machine is fixed
      </button>
    </section>
  );
}

/* ---------- A job is running or paused ---------- */
function RunPanel({ run, isDown, now, onOutput, onWaste, onPause, onResume, onFinish, onFix }) {
  const [panel, setPanel] = useState(""); // "", "reasons" or "finish"
  const [outCustom, setOutCustom] = useState("");
  const [wasteCustom, setWasteCustom] = useState("");
  const [qc, setQc] = useState("Passed");
  const [remarks, setRemarks] = useState("");

  const paused = run.status === "Paused";
  const pct = run.planned > 0 ? Math.min(100, Math.round((run.output / run.planned) * 100)) : 0;
  const elapsed = runElapsed(run, now);
  const down = runDown(run, now);

  const addOutputCustom = () => {
    const n = Number(outCustom);
    if (n > 0) {
      onOutput(n);
      setOutCustom("");
    }
  };

  const addWasteCustom = () => {
    const n = Number(wasteCustom);
    if (n > 0) {
      onWaste(n);
      setWasteCustom("");
    }
  };

  const onEnter = (fn) => (e) => {
    if (e.key === "Enter") fn();
  };

  return (
    <>
      <section className="con-card con-hero">
        <div className="con-clock">
          <small>Running time</small>
          <div className="con-timer">{fmtHMS(elapsed)}</div>
          {paused && (
            <p className="con-paused">
              Paused: {run.pauseReason} - downtime {fmtHMS(down)}
            </p>
          )}
        </div>

        <div className="con-job">
          <b className="mono">{run.jobId}</b>
          <strong>{run.product}</strong>
          <span>{run.customer}</span>
          <span className="con-meta">
            <UserRound size={14} />
            {run.operator} - {run.shift} - started {fmtClock(run.startedAt)}
            {run.setupMin > 0 ? ` - setup ${run.setupMin} min` : ""}
          </span>
        </div>

        <div className="con-progress">
          <div className="con-progress-top">
            <span>
              <b>{num(run.output)}</b> of {num(run.planned)} units
            </span>
            <b>{pct}%</b>
          </div>
          <div className="con-bar">
            <div className="con-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </section>

      {isDown && (
        <section className="con-alert">
          <AlertTriangle size={22} />
          <p>The machine is down, so the job cannot resume. Press the button when it is repaired.</p>
          <button type="button" className="big-btn big-green" onClick={onFix}>
            <CheckCircle2 size={20} />
            Machine is fixed
          </button>
        </section>
      )}

      <section className="con-actions">
        {paused ? (
          <button
            type="button"
            className="big-btn big-green"
            disabled={isDown}
            onClick={() => {
              setPanel("");
              onResume();
            }}
          >
            <Play size={22} />
            Resume
          </button>
        ) : (
          <button
            type="button"
            className="big-btn big-yellow"
            onClick={() => setPanel(panel === "reasons" ? "" : "reasons")}
          >
            <Pause size={22} />
            Pause
          </button>
        )}
        <button
          type="button"
          className="big-btn big-blue"
          onClick={() => setPanel(panel === "finish" ? "" : "finish")}
        >
          <Square size={20} />
          Finish job
        </button>
      </section>

      {panel === "reasons" && !paused && (
        <section className="con-card">
          <h3>Why are you pausing?</h3>
          <div className="reason-grid">
            {reasons.map((r) => {
              const Icon = reasonIcon[r] || Clock;
              return (
                <button
                  key={r}
                  type="button"
                  className={`reason ${r === "Machine fault" ? "fault" : ""}`}
                  onClick={() => {
                    setPanel("");
                    onPause(r);
                  }}
                >
                  <Icon size={22} />
                  <span>{r}</span>
                  {r === "Machine fault" && <small>Marks the machine as down</small>}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {panel === "finish" && (
        <section className="con-card">
          <h3>Finish this job on {run.process}</h3>
          <div className="sum-row">
            <div>
              <small>Running time</small>
              <b>{fmtHMS(elapsed)}</b>
            </div>
            <div>
              <small>Output</small>
              <b>{num(run.output)}</b>
            </div>
            <div>
              <small>Waste</small>
              <b>{num(run.waste)} kg</b>
            </div>
            <div>
              <small>Downtime</small>
              <b>{fmtHMS(down)}</b>
            </div>
          </div>

          <p className="con-label">Quality check result</p>
          <div className="opt-row">
            {qcResults.map((q) => (
              <button
                key={q}
                type="button"
                className={`opt qc-${q.replace(" ", "").toLowerCase()} ${qc === q ? "on" : ""}`}
                onClick={() => setQc(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <label className="con-label" htmlFor="con-remarks">
            Remarks (optional)
          </label>
          <input
            id="con-remarks"
            className="big-input"
            type="text"
            value={remarks}
            placeholder="Anything the next shift should know"
            onChange={(e) => setRemarks(e.target.value)}
          />

          <div className="con-actions">
            <button
              type="button"
              className="big-btn big-blue"
              onClick={() => onFinish({ qc, remarks: remarks.trim() })}
            >
              <CheckCircle2 size={22} />
              Confirm and finish
            </button>
            <button type="button" className="big-btn big-ghost" onClick={() => setPanel("")}>
              Keep running
            </button>
          </div>
        </section>
      )}

      <div className="entry-grid">
        <section className="con-card">
          <h3>
            <Package size={20} />
            Add output (units)
          </h3>
          <div className="qk-grid">
            {outputSteps.map((n) => (
              <button key={n} type="button" className="qk" disabled={paused} onClick={() => onOutput(n)}>
                +{num(n)}
              </button>
            ))}
          </div>
          <div className="custom-row">
            <input
              className="big-input"
              type="number"
              min="0"
              inputMode="numeric"
              value={outCustom}
              placeholder="Other amount"
              disabled={paused}
              onChange={(e) => setOutCustom(e.target.value)}
              onKeyDown={onEnter(addOutputCustom)}
            />
            <button type="button" className="big-btn big-blue sm" disabled={paused} onClick={addOutputCustom}>
              <Plus size={20} />
              Add
            </button>
          </div>
          {paused && <p className="con-note">Resume the machine to add output.</p>}
        </section>

        <section className="con-card">
          <h3>
            <Recycle size={20} />
            Add waste (kg)
          </h3>
          <div className="qk-grid">
            {wasteSteps.map((n) => (
              <button key={n} type="button" className="qk waste" onClick={() => onWaste(n)}>
                +{n} kg
              </button>
            ))}
          </div>
          <div className="custom-row">
            <input
              className="big-input"
              type="number"
              min="0"
              step="0.1"
              inputMode="decimal"
              value={wasteCustom}
              placeholder="Other amount"
              onChange={(e) => setWasteCustom(e.target.value)}
              onKeyDown={onEnter(addWasteCustom)}
            />
            <button type="button" className="big-btn big-yellow sm" onClick={addWasteCustom}>
              <Plus size={20} />
              Add
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

/* ---------- The full-screen console ---------- */
export default function Console({
  machine,
  run,
  isDown,
  jobs,
  log,
  now,
  shift,
  onClose,
  onStart,
  onOutput,
  onWaste,
  onPause,
  onResume,
  onFinish,
  onFix,
  onMarkDown,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const state = isDown ? "Breakdown" : run ? run.status : "Idle";
  const tone = { Running: "green", Paused: "yellow", Breakdown: "rose", Idle: "indigo" }[state];

  return createPortal(
    <div className="con" role="dialog" aria-modal="true" aria-label={machine.name}>
      <header className={`con-head grad-${tone}`}>
        <button type="button" className="con-back" onClick={onClose}>
          <ArrowLeft size={20} />
          Back to floor
        </button>
        <div className="con-title">
          <small>{machine.process}</small>
          <h2>{machine.name}</h2>
        </div>
        <span className="con-state">{state}</span>
      </header>

      <div className="con-body">
        <div className="con-main">
          {run ? (
            <RunPanel
              run={run}
              isDown={isDown}
              now={now}
              onOutput={onOutput}
              onWaste={onWaste}
              onPause={onPause}
              onResume={onResume}
              onFinish={onFinish}
              onFix={onFix}
            />
          ) : isDown ? (
            <DownPanel machine={machine} onFix={onFix} />
          ) : (
            <StartPanel
              machine={machine}
              jobs={jobs}
              shift={shift}
              onStart={onStart}
              onMarkDown={onMarkDown}
            />
          )}
        </div>

        <aside className="con-side">
          <div className="con-card">
            <h4>Recent events on this machine</h4>
            <LogFeed items={log} showMachine={false} />
          </div>
        </aside>
      </div>
    </div>,
    document.body
  );
}