import { Pencil, Trash2, Plus, ShieldAlert, Check } from "lucide-react";
import Drawer from "../../components/common/Drawer";
import { ncrStages, ncrTone, ncrHelp, capaTone } from "../../data/qualityData";
import { fmtShort, todayISO } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";

const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function NcrBoard({ ncrs, capas, onOpen }) {
  return (
    <div className="qa-board">
      {ncrStages.map((stage) => {
        const list = ncrs.filter((n) => n.stage === stage);
        return (
          <section className="qa-col" key={stage}>
            <header className={`qa-col-head grad-${ncrTone[stage]}`}>
              <span>{stage}</span>
              <b>{list.length}</b>
            </header>
            <div className="qa-col-body">
              {list.length === 0 && <p className="qa-col-empty">Nothing here</p>}
              {list.map((n) => {
                const mine = capas.filter((c) => c.ncrId === n.id);
                const done = mine.filter((c) => c.status === "Done").length;
                const days = Math.max(0, Math.floor((Date.now() - n.reportedAt) / 86400000));
                return (
                  <button type="button" key={n.id} className="qa-ncr" onClick={() => onOpen(n.id)}>
                    <span className="qa-ncr-top">
                      <b className="mono">{n.id}</b>
                      <span className="qa-ncr-proc">{n.process}</span>
                    </span>
                    <strong>{n.title}</strong>
                    <em>
                      {num(n.qtyAffected)} {n.uom} affected - {days === 0 ? "today" : `${days} day${days > 1 ? "s" : ""} old`}
                    </em>
                    <span className="qa-ncr-foot">
                      {n.holdPlaced && n.stage !== "Closed" && (
                        <span className="badge badge-amber">
                          <ShieldAlert size={12} />
                          &nbsp;On hold
                        </span>
                      )}
                      <span className="qa-ncr-acts">
                        {mine.length === 0 ? "No actions yet" : `${done} of ${mine.length} actions done`}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function NcrDrawer({ ncr, capas, api, onExit }) {
  if (!ncr) return null;

  const mine = capas.filter((c) => c.ncrId === ncr.id);
  const si = ncrStages.indexOf(ncr.stage);
  const today = todayISO();

  const info = [
    ["Process", ncr.process],
    ["Type of defect", ncr.defectType],
    ["Job", ncr.jobId || "-"],
    ["Product", ncr.product || "-"],
    ["Material", ncr.material || "-"],
    ["Roll or reel", ncr.rollId || "-"],
    ["Quantity affected", `${num(ncr.qtyAffected)} ${ncr.uom}`],
    ["Stock", ncr.holdPlaced ? "Placed on hold" : "Not held"],
    ["Reported by", ncr.reportedBy],
    ["Reported on", fmtWhen(ncr.reportedAt)],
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
      tone={ncrTone[ncr.stage]}
      title={ncr.title}
      subtitle={`${ncr.id} - ${ncr.stage}`}
      onClose={onExit}
      footer={footer}
    >
      <ol className="qa-track">
        {ncrStages.map((s, i) => (
          <li key={s} className={i < si ? "done" : i === si ? "now" : ""}>
            <span className={i <= si ? `grad-${ncrTone[s]}` : ""}>{i < si ? <Check size={13} /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <section className="qa-guide">
        <p>{ncrHelp[ncr.stage]}</p>
        <div className="qa-guide-btns">
          {ncr.stage === "Reported" && (
            <button type="button" className="btn btn-primary" onClick={api.onStart}>
              Start investigation
            </button>
          )}
          {ncr.stage === "Investigating" && (
            <button type="button" className="btn btn-primary" onClick={api.onCause}>
              Record root cause
            </button>
          )}
          {ncr.stage === "Decision" && (
            <>
              <button type="button" className="btn btn-primary" onClick={api.onDecide}>
                Decide and close
              </button>
              <button type="button" className="btn btn-ghost" onClick={api.onBack}>
                Back to investigating
              </button>
            </>
          )}
          {ncr.stage === "Closed" && (
            <button type="button" className="btn btn-ghost" onClick={api.onReopen}>
              Reopen this NCR
            </button>
          )}
        </div>
      </section>

      <div className="qa-info">
        {info.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>

      {ncr.description && (
        <section className="qa-find">
          <small>What was found</small>
          <p>{ncr.description}</p>
        </section>
      )}
      {ncr.rootCause && (
        <section className="qa-find">
          <small>Root cause</small>
          <p>{ncr.rootCause}</p>
        </section>
      )}
      {ncr.disposition && (
        <section className="qa-find">
          <small>Decision</small>
          <p>
            {ncr.disposition}. Approved by {ncr.approvedBy}.
          </p>
        </section>
      )}

      <section>
        <div className="qa-sec-head">
          <h4>Corrective and preventive actions</h4>
          <button type="button" className="btn btn-primary btn-sm" onClick={api.onAddCapa}>
            <Plus size={14} />
            Add action
          </button>
        </div>
        <p className="qa-sec-note">
          Corrective action fixes the problem that happened. Preventive action stops it happening again.
        </p>

        {mine.length === 0 ? (
          <p className="qa-sec-note">No actions yet. Add at least one before this NCR can be closed.</p>
        ) : (
          <ul className="qa-capa-list">
            {mine.map((c) => {
              const overdue = c.status !== "Done" && c.due < today;
              return (
                <li key={c.id} className="qa-capa">
                  <div className="qa-capa-top">
                    <span className={`badge badge-${c.kind === "Corrective" ? "purple" : "blue"}`}>{c.kind}</span>
                    <span className={`badge badge-${capaTone[c.status]}`}>{c.status}</span>
                    {overdue && <span className="badge badge-red">Overdue</span>}
                  </div>
                  <strong>{c.action}</strong>
                  <small>
                    {c.owner} - due {fmtShort(c.due)}
                    {c.status === "Done" && c.doneOn ? ` - done ${fmtShort(c.doneOn)}` : ""}
                  </small>
                  <div className="qa-capa-btns">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => api.onCycleCapa(c.id)}>
                      {c.status === "Open" ? "Start" : c.status === "In progress" ? "Mark done" : "Reopen"}
                    </button>
                    <button type="button" className="icon-action" onClick={() => api.onEditCapa(c.id)} aria-label="Edit action" title="Edit action">
                      <Pencil size={15} />
                    </button>
                    <button type="button" className="icon-action danger" onClick={() => api.onDeleteCapa(c.id)} aria-label="Remove action" title="Remove action">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h4 className="qa-sec-h">Timeline</h4>
        <ul className="qa-tl">
          {(ncr.history || []).map((h) => (
            <li key={h.id}>
              <span className="qa-tl-dot" />
              <div>
                <strong>{h.text}</strong>
                <small>{fmtWhen(h.at)}</small>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Drawer>
  );
}