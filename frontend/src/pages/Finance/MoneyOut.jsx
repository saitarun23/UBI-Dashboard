import { Plus, ShieldCheck } from "lucide-react";
import { formatINR } from "../../data/dashboardData";
import { fmtShort } from "../../utils/dates";
import { docBalance, daysLate } from "../../data/financeData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// What we owe suppliers, in three lanes by due date. A bill must be approved before it can be paid.
export default function MoneyOut({ s, onApprove, onPay, onBill }) {
  const open = s.bills.filter((b) => docBalance(b) > 0).sort((a, b) => (a.due < b.due ? -1 : 1));
  const lanes = [
    { key: "late", title: "Overdue", tone: "red", list: open.filter((b) => daysLate(b) > 0) },
    { key: "soon", title: "Due in the next 7 days", tone: "amber", list: open.filter((b) => daysLate(b) <= 0 && daysLate(b) >= -7) },
    { key: "later", title: "Due later", tone: "green", list: open.filter((b) => daysLate(b) < -7) },
  ];

  return (
    <div className="fn-stack">
      <div className="fn-toolbar">
        <button type="button" className="btn btn-primary" onClick={onBill}><Plus size={16} />Record supplier bill</button>
        <p className="fn-flow">Bill, then approval, then payment, then bank entry, then settled.</p>
      </div>
      <div className="fn-lanes">
        {lanes.map((l) => (
          <section key={l.key} className={`fn-lane ${l.tone}`}>
            <header>
              <h4>{l.title}</h4>
              <b>{money(l.list.reduce((t, b) => t + docBalance(b), 0))}</b>
            </header>
            {l.list.length === 0 && <p className="fn-none">Nothing here.</p>}
            {l.list.map((b) => {
              const late = daysLate(b);
              return (
                <article key={b.id} className="fn-bill">
                  <div className="fn-bill-top"><b>{b.supplier}</b><span>{b.billNo}</span></div>
                  <div className="fn-bill-amt">{money(docBalance(b))}</div>
                  <small>{late > 0 ? `${late} day${late === 1 ? "" : "s"} late` : late === 0 ? "Due today" : `Due ${fmtShort(b.due)}`}{b.paid > 0 ? `, part paid (${money(b.paid)})` : ""}</small>
                  {b.approvedBy ? (
                    <>
                      <small className="ok"><ShieldCheck size={12} /> Approved by {b.approvedBy}</small>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => onPay(b.id)}>Pay</button>
                    </>
                  ) : (
                    <>
                      <small className="warn">Waiting for approval</small>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onApprove(b)}>Approve</button>
                    </>
                  )}
                </article>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}