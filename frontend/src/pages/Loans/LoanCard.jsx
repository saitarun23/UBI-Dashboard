import { formatINR } from "../../data/dashboardData";
import { fmtShort, todayISO } from "../../utils/dates";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const tone = { Overdue: "red", "Due soon": "amber", "On track": "green", Closed: "blue" };

// How much of the loan is already repaid
function Ring({ pct, color }) {
  const R = 34;
  const C = 2 * Math.PI * R;
  const len = (Math.min(100, pct) / 100) * C;
  return (
    <svg className="ln-ring" viewBox="0 0 84 84" role="img" aria-label={`${Math.round(pct)} percent repaid`}>
      <circle cx="42" cy="42" r={R} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="9" />
      <circle cx="42" cy="42" r={R} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${len} ${C - len}`} transform="rotate(-90 42 42)" />
      <text x="42" y="47" textAnchor="middle" className="ln-ring-t">{Math.round(pct)}%</text>
    </svg>
  );
}

export default function LoanCard({ loan, st, color, onPay, onOpen }) {
  const today = todayISO();
  // Twelve instalments around the one we are at: paid, late, next, and still to come
  const start = Math.min(Math.max(0, st.paidCount - 5), Math.max(0, loan.tenure - 12));
  const dots = st.rows.slice(start, start + 12);
  const when = st.days === null ? "" : st.days < 0 ? `${-st.days} day${st.days === -1 ? "" : "s"} overdue` : st.days === 0 ? "due today" : `in ${st.days} day${st.days === 1 ? "" : "s"}`;

  return (
    <article className="ln-card" style={{ "--c": color }}>
      <header>
        <div>
          <b>{loan.bank}</b>
          <small>{loan.kind} - {loan.id}</small>
        </div>
        <span className={`badge badge-${tone[st.status]}`}>{st.status}</span>
      </header>

      <div className="ln-mid">
        <Ring pct={st.repaidPct} color={color} />
        <div className="ln-owed">
          <small>Still to repay</small>
          <strong>{money(st.outstanding)}</strong>
          <span>of {money(loan.amount)} at {loan.rate}% a year</span>
        </div>
      </div>

      <ul className="ln-facts">
        <li><small>EMI each month</small><b>{money(st.emi)}</b></li>
        <li><small>Instalments paid</small><b>{st.paidCount} of {loan.tenure}</b></li>
        <li><small>Interest paid</small><b>{money(st.interestPaid)}</b></li>
      </ul>

      <div className="ln-dots" aria-label="Instalments">
        {dots.map((r) => {
          const isPaid = Boolean(st.done[r.n]);
          const cls = isPaid ? "paid" : st.next && r.n === st.next.n ? (r.due < today ? "late" : "next") : r.due < today ? "late" : "";
          return <i key={r.n} className={cls} title={`EMI ${r.n}, due ${fmtShort(r.due)}${isPaid ? ", paid" : ""}`} />;
        })}
      </div>

      {st.next ? (
        <p className={`ln-next ${st.days < 0 ? "bad" : ""}`}>EMI {st.next.n} of {money(st.next.emi)} is due {fmtShort(st.next.due)}, {when}</p>
      ) : (
        <p className="ln-next">This loan is fully repaid.</p>
      )}

      <footer>
        {st.next && <button type="button" className="btn btn-primary btn-sm" onClick={() => onPay(loan)}>Pay EMI {st.next.n}</button>}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onOpen(loan.id)}>Details</button>
      </footer>
    </article>
  );
}