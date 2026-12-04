import { useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Circle, Save } from "lucide-react";
import { readingState, markerPos, specText, processColor } from "../../data/qualityData";

const stateText = (p, s) => {
  if (s === "empty") return "Not entered";
  if (p.kind === "check") return s === "pass" ? "Pass" : "Fail";
  return s === "pass" ? "In range" : s === "near" ? "Near the limit" : "Out of range";
};

function StateIcon({ s }) {
  if (s === "fail") return <XCircle size={16} />;
  if (s === "near") return <AlertTriangle size={16} />;
  if (s === "pass") return <CheckCircle2 size={16} />;
  return <Circle size={16} />;
}

export default function InspectionSheet({ tpl, jobs, items, rolls, onSave, onCancel }) {
  const incoming = tpl.type === "Incoming";
  const refOptions = incoming
    ? items.map((i) => ({ id: i.id, label: `${i.id} - ${i.name}` }))
    : jobs.map((j) => ({ id: j.id, label: `${j.id} - ${j.product}` }));

  const [ref, setRef] = useState("");
  const [rollId, setRollId] = useState("");
  const [inspector, setInspector] = useState("");
  const [note, setNote] = useState("");
  const [vals, setVals] = useState({});
  const [decision, setDecision] = useState("On hold");
  const [raise, setRaise] = useState(true);
  const [error, setError] = useState("");

  const setVal = (id, v) => {
    setVals((p) => ({ ...p, [id]: v }));
    setError("");
  };

  const states = tpl.params.map((p) => readingState(p, vals[p.id]));
  const total = tpl.params.length;
  const filled = states.filter((s) => s !== "empty").length;
  const failed = states.filter((s) => s === "fail").length;
  const near = states.filter((s) => s === "near").length;
  const verdict = filled < total ? "incomplete" : failed > 0 ? "fail" : "pass";

  const submit = () => {
    if (!ref) return setError(incoming ? "Choose the material being inspected." : "Choose the job.");
    if (!inspector.trim()) return setError("Enter the inspector's name.");
    if (filled < total) return setError(`Fill in every check. ${total - filled} still empty.`);
    setError("");
    const found = refOptions.find((o) => o.id === ref);
    onSave({
      ref,
      refLabel: found ? found.label : ref,
      rollId,
      inspector: inspector.trim(),
      note: note.trim(),
      values: vals,
      decision,
      raise,
    });
  };

  return (
    <section className="qa-sheet">
      <header className={`qa-sheet-head grad-${processColor[tpl.process] || "blue"}`}>
        <button type="button" className="qa-back" onClick={onCancel}>
          <ArrowLeft size={18} />
          Back
        </button>
        <div className="qa-sheet-title">
          <small>
            {tpl.type}
            {tpl.type === "In-process" ? ` - ${tpl.process}` : ""}
          </small>
          <h2>{tpl.name}</h2>
        </div>
        <span className="qa-sheet-count">
          {filled} of {total} entered
        </span>
      </header>

      <div className="qa-sheet-meta">
        <label className="qa-field">
          <span>{incoming ? "Material being inspected" : "Job"} *</span>
          <select value={ref} onChange={(e) => { setRef(e.target.value); setError(""); }}>
            <option value="">Choose...</option>
            {refOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="qa-field">
          <span>Roll or reel (optional)</span>
          <select value={rollId} onChange={(e) => setRollId(e.target.value)}>
            <option value="">None</option>
            {rolls.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} - {r.description}
              </option>
            ))}
          </select>
          <small>If you choose a roll, its QC status in Inventory is updated.</small>
        </label>
        <label className="qa-field">
          <span>Inspector *</span>
          <input
            type="text"
            value={inspector}
            placeholder="e.g. Anitha"
            onChange={(e) => { setInspector(e.target.value); setError(""); }}
          />
        </label>
      </div>

      <ol className="qa-ck-list">
        {tpl.params.map((p, i) => {
          const s = states[i];
          const v = vals[p.id] ?? "";
          return (
            <li key={p.id} className={`qa-ck qa-ck-${s}`}>
              <div className="qa-ck-info">
                <strong>{p.name}</strong>
                <small>{specText(p)}</small>
              </div>

              <div className="qa-ck-input">
                {p.kind === "check" ? (
                  <div className="qa-pf">
                    <button
                      type="button"
                      className={`qa-pf-btn pass ${v === "Pass" ? "on" : ""}`}
                      onClick={() => setVal(p.id, "Pass")}
                    >
                      Pass
                    </button>
                    <button
                      type="button"
                      className={`qa-pf-btn fail ${v === "Fail" ? "on" : ""}`}
                      onClick={() => setVal(p.id, "Fail")}
                    >
                      Fail
                    </button>
                  </div>
                ) : (
                  <label className="qa-num">
                    <input
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={v}
                      placeholder="Reading"
                      onChange={(e) => setVal(p.id, e.target.value)}
                      aria-label={p.name}
                    />
                    <span>{p.unit}</span>
                  </label>
                )}
              </div>

              <div className={`qa-ck-state st-${s}`}>
                <StateIcon s={s} />
                {stateText(p, s)}
              </div>

              {p.kind === "range" && (
                <div className="qa-meter" aria-hidden="true">
                  <span className="qa-meter-ok" />
                  {p.target !== "" && <i className="qa-meter-target" style={{ left: `${markerPos(p, p.target)}%` }} />}
                  {s !== "empty" && <b className={`qa-meter-dot ${s}`} style={{ left: `${markerPos(p, v)}%` }} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <label className="qa-field qa-note">
        <span>Notes (optional)</span>
        <input type="text" value={note} placeholder="Anything the next person should know" onChange={(e) => setNote(e.target.value)} />
      </label>

      <footer className={`qa-sheet-foot v-${verdict}`}>
        <div className="qa-verdict">
          <strong>
            {verdict === "incomplete" && "Not finished yet"}
            {verdict === "pass" && "All checks pass"}
            {verdict === "fail" && `${failed} check${failed > 1 ? "s" : ""} failed`}
          </strong>
          <small>
            {filled} of {total} entered
            {near > 0 ? `, ${near} near a limit` : ""}
          </small>
        </div>

        {verdict === "fail" && (
          <div className="qa-fail-opts">
            <label>
              <span>What happens to this batch?</span>
              <select value={decision} onChange={(e) => setDecision(e.target.value)}>
                <option value="On hold">On hold (QC will decide)</option>
                <option value="Failed">Failed (rejected)</option>
              </select>
            </label>
            <label className="qa-check-row">
              <input type="checkbox" checked={raise} onChange={(e) => setRaise(e.target.checked)} />
              Raise an NCR for this failure
            </label>
          </div>
        )}

        <div className="qa-sheet-btns">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={submit}>
            <Save size={16} />
            Save inspection
          </button>
        </div>
        {error && <p className="qa-error">{error}</p>}
      </footer>
    </section>
  );
}