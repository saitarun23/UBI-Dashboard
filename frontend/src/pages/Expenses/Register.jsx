import { Plus, UserRound, X } from "lucide-react";
import { formatINR } from "../../data/dashboardData";
import { fmtShort } from "../../utils/dates";
import { filters, stagesOf, needsApproval, canPay, isUnpaid, daysLate, groupOf, groupColor } from "../../data/expenseData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

const test = {
  "Needs action": (e) => needsApproval(e) || canPay(e),
  Unpaid: isUnpaid,
  Paid: (e) => e.stage === "Paid",
  Claims: (e) => e.source === "claim",
  All: () => true,
};

const approveLabel = { Requested: "Approve", Submitted: "Manager approves", "Manager approved": "Finance approves" };

// Every expense and staff claim in one list. The button on each row is its next step.
export default function Register({ expenses, filter, setFilter, onAdd, onClaim, onApprove, onReject, onPay }) {
  const rows = expenses.filter(test[filter]).sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="ex-stack">
      <div className="ex-toolbar">
        <div className="ex-chips">
          {filters.map((f) => (
            <button key={f} type="button" className={`ex-chip ${filter === f ? "on" : ""}`} onClick={() => setFilter(f)}>
              {f}<em>{expenses.filter(test[f]).length}</em>
            </button>
          ))}
        </div>
        <div className="ex-btns">
          <button type="button" className="btn btn-ghost" onClick={onClaim}><UserRound size={15} />Submit staff claim</button>
          <button type="button" className="btn btn-primary" onClick={onAdd}><Plus size={16} />Add expense</button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="ex-empty">Nothing here.</div>
      ) : (
        <div className="ex-list">
          {rows.map((e) => {
            const stages = stagesOf(e);
            const si = stages.indexOf(e.stage);
            const late = isUnpaid(e) && daysLate(e) > 0;
            return (
              <article key={e.id} className="ex-row" style={{ "--c": groupColor[groupOf(e.category)] }}>
                <span className="ex-rbar" />
                <div className="ex-main">
                  <b className="mono">{e.id}</b>
                  <strong>{e.category}</strong>
                  <em>{e.vendor}{e.billNo ? `, ${e.billNo}` : ""}{e.source === "claim" ? " (staff claim)" : ""}</em>
                  {e.note && <small>{e.note}</small>}
                </div>
                <div className="ex-stage">
                  {e.stage === "Rejected" ? (
                    <span className="badge badge-red">Rejected</span>
                  ) : (
                    <>
                      <span className="ex-dots">{stages.map((s, i) => (<i key={s} className={i <= si ? "on" : ""} title={s} />))}</span>
                      <b>{e.stage}</b>
                    </>
                  )}
                  <small className={late ? "bad" : ""}>{e.stage === "Paid" ? `Paid ${fmtShort(e.paidOn)}` : `Due ${fmtShort(e.due)}${late ? `, ${daysLate(e)}d late` : ""}`}</small>
                </div>
                <div className="ex-amt">
                  <b>{money(e.amount)}</b>
                  {e.tax > 0 && <small>incl. tax {money(e.tax)}</small>}
                </div>
                <div className="ex-act">
                  {needsApproval(e) && (
                    <>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => onApprove(e)}>{approveLabel[e.stage]}</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onReject(e)} aria-label={`Reject ${e.id}`}><X size={14} /></button>
                    </>
                  )}
                  {canPay(e) && <button type="button" className="btn btn-primary btn-sm" onClick={() => onPay(e)}>{e.source === "claim" ? "Reimburse" : "Pay"}</button>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}