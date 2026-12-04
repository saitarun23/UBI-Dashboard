import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowDown } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { lineage, descendantIds, rollType, rollQcTone } from "../../data/inventoryData";
import { readShopHistory, readTooling } from "../../utils/trace";
import { fmtWhen } from "../../data/toolingData";

const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

function Step({ n, title, children }) {
  return (
    <section className="qa-tr">
      <span className="qa-tr-n">{n}</span>
      <div className="qa-tr-main">
        <h4>{title}</h4>
        {children}
      </div>
    </section>
  );
}

function RollLine({ r }) {
  const t = rollType[r.type] || { prefix: "?", color: "indigo" };
  return (
    <div className="qa-tr-roll">
      <span className={`qa-tr-dot grad-${t.color}`}>{t.prefix}</span>
      <span>
        <b className="mono">{r.id}</b>
        <small>
          {r.description} - {num(r.kg)} kg
        </small>
      </span>
      <span className={`badge badge-${rollQcTone[r.qc] || "blue"}`}>{r.qc}</span>
    </div>
  );
}

function Body({ complaint, rolls, lots, inspections, jobs, onClose, onHold, onRaise }) {
  const roll = rolls.find((r) => r.id === complaint.batch) || null;
  const lin = roll ? lineage(rolls, roll.id) : { up: [], down: [] };
  const chain = roll ? [...lin.up.flat(), roll] : [];
  const reels = chain.filter((r) => r.type === "Raw material reel");

  const [suspectId, setSuspectId] = useState(reels[0] ? reels[0].id : "");
  const suspect = reels.find((r) => r.id === suspectId) || reels[0] || null;

  const affectedIds = suspect ? [suspect.id, ...descendantIds(rolls, suspect.id)] : [];
  const affected = affectedIds.map((id) => rolls.find((r) => r.id === id)).filter(Boolean);
  const others = affected.filter((r) => r.type === "Finished goods batch" && (!roll || r.id !== roll.id));
  const toHold = affected.filter((r) => r.qc === "Passed");

  const job = roll && roll.job ? jobs.find((j) => j.id === roll.job) || null : null;
  const runs = roll && roll.job ? readShopHistory().filter((h) => h.jobId === roll.job) : [];

  const tooling = readTooling();
  const setIds = roll && roll.job ? Array.from(new Set(tooling.history.filter((h) => h.jobId === roll.job && h.setId).map((h) => h.setId))) : [];
  const sets = setIds.map((id) => tooling.sets.find((s) => s.id === id)).filter(Boolean);

  const chainIds = new Set(chain.map((r) => r.id));
  const checks = inspections
    .filter((i) => (i.rollId && chainIds.has(i.rollId)) || (roll && roll.job && i.ref === roll.job))
    .slice(0, 8);

  const supplierOf = (r) => {
    const lot = lots.find((l) => l.batch === r.supplierBatch);
    return lot ? lot.supplier : "Supplier not found in stock records";
  };

  return (
    <Drawer
      open
      tone="pink"
      title={`Trace ${complaint.id}`}
      subtitle={`${complaint.customer} - ${complaint.defect}`}
      onClose={onClose}
    >
      {!roll ? (
        <p className="qa-sec-note">
          {complaint.batch
            ? `The batch "${complaint.batch}" is not in the roll records, so it cannot be traced. Check the ID on the delivery note and edit the complaint.`
            : "This complaint has no batch ID. Edit the complaint and enter the batch or roll ID from the invoice or label."}
        </p>
      ) : (
        <>
          <Step n="1" title="The finished batch the customer complained about">
            <RollLine r={roll} />
            <p className="qa-sec-note">
              Customer says: {complaint.defect}. {num(complaint.qty)} units affected, invoice {complaint.invoice || "not given"}.
            </p>
          </Step>

          <Step n="2" title="The job card">
            {roll.job ? (
              <p>
                <b className="mono">{roll.job}</b>
                {job ? ` - ${job.product} for ${job.customer}` : ""}.{" "}
                <Link to="/planning" className="qa-link">
                  Open Production Planning
                </Link>
              </p>
            ) : (
              <p className="qa-sec-note">This roll has no job number recorded.</p>
            )}
          </Step>

          <Step n="3" title="Machines, operators and shifts">
            {runs.length === 0 ? (
              <p className="qa-sec-note">No finished shop floor runs are recorded for this job yet. The roll record shows machine {roll.machine || "unknown"}.</p>
            ) : (
              <ul className="qa-tr-list">
                {runs.map((h) => (
                  <li key={h.id}>
                    <b>{h.process}</b> on {h.machine}, operator {h.operator}, {h.shift}. QC {h.qc}.
                  </li>
                ))}
              </ul>
            )}
          </Step>

          <Step n="4" title="Going back: what this batch was made from">
            <div className="qa-tr-chain">
              {chain.map((r, i) => (
                <div key={r.id}>
                  <RollLine r={r} />
                  {i < chain.length - 1 && <ArrowDown size={16} className="qa-tr-arrow" />}
                </div>
              ))}
            </div>
          </Step>

          <Step n="5" title="Raw material reels and suppliers">
            {reels.length === 0 ? (
              <p className="qa-sec-note">No raw material reel is linked in this chain.</p>
            ) : (
              <>
                <p className="qa-sec-note">Choose the reel you suspect. The next steps use it.</p>
                <div className="qa-reels">
                  {reels.map((r) => (
                    <label key={r.id} className={`qa-reel ${suspect && suspect.id === r.id ? "on" : ""}`}>
                      <input type="radio" name="suspect" checked={suspect && suspect.id === r.id} onChange={() => setSuspectId(r.id)} />
                      <span>
                        <b className="mono">{r.id}</b>
                        <small>
                          {r.description} - supplier batch {r.supplierBatch || "-"}
                        </small>
                        <small>{supplierOf(r)}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </Step>

          <Step n="6" title="Cylinders, plates and artwork">
            {sets.length === 0 ? (
              <p className="qa-sec-note">No cylinder set is recorded against this job.</p>
            ) : (
              <ul className="qa-tr-list">
                {sets.map((s) => (
                  <li key={s.id}>
                    <b className="mono">{s.id}</b>, artwork {s.artworkVersion}, {s.product}.
                  </li>
                ))}
              </ul>
            )}
          </Step>

          <Step n="7" title="Quality checks on these rolls">
            {checks.length === 0 ? (
              <p className="qa-sec-note">No inspection sheets are saved for these rolls or this job.</p>
            ) : (
              <ul className="qa-tr-list">
                {checks.map((i) => (
                  <li key={i.id}>
                    <b className="mono">{i.id}</b> {i.title}, {i.inspector}, {fmtWhen(i.at)}.{" "}
                    <span className={`badge badge-${i.result === "Passed" ? "green" : i.result === "Failed" ? "red" : "amber"}`}>{i.result}</span>
                  </li>
                ))}
              </ul>
            )}
          </Step>

          <Step n="8" title="Other batches made from the suspect reel">
            {!suspect ? (
              <p className="qa-sec-note">Choose a suspect reel in step 5.</p>
            ) : others.length === 0 ? (
              <p className="qa-sec-note">No other finished batch used {suspect.id}.</p>
            ) : (
              <div className="qa-tr-chain">
                {others.map((r) => (
                  <RollLine key={r.id} r={r} />
                ))}
              </div>
            )}
            {suspect && (
              <p className="qa-sec-note">
                {affected.length} roll{affected.length === 1 ? "" : "s"} in total came from {suspect.id}.
              </p>
            )}
          </Step>

          <Step n="9" title="Hold the affected stock">
            {suspect ? (
              <>
                <p className="qa-sec-note">
                  {toHold.length > 0
                    ? `${toHold.length} of the ${affected.length} affected rolls are still released. Put them on hold until QC decides.`
                    : "All affected rolls are already on hold or rejected."}
                </p>
                <button type="button" className="btn btn-primary" disabled={toHold.length === 0} onClick={() => onHold(toHold.map((r) => r.id))}>
                  <ShieldAlert size={16} />
                  Put {toHold.length} roll{toHold.length === 1 ? "" : "s"} on hold
                </button>
              </>
            ) : (
              <p className="qa-sec-note">Choose a suspect reel in step 5 first.</p>
            )}
          </Step>
        </>
      )}

      <Step n={roll ? "10" : "1"} title="Start an investigation">
        {complaint.ncrId ? (
          <p>
            NCR <b className="mono">{complaint.ncrId}</b> has been raised for this complaint.
          </p>
        ) : (
          <>
            <p className="qa-sec-note">Raise an NCR so the problem is investigated and closed properly.</p>
            <button type="button" className="btn btn-primary" onClick={onRaise}>
              Raise an NCR
            </button>
          </>
        )}
      </Step>
    </Drawer>
  );
}

export default function Tracer({ complaint, ...rest }) {
  if (!complaint) return null;
  return <Body key={`${complaint.id}-${complaint.batch}`} complaint={complaint} {...rest} />;
}