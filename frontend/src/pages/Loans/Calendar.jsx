import { useState } from "react";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { formatINR } from "../../data/dashboardData";
import { parseISO, todayISO } from "../../utils/dates";
import { monthDays, monthName, monthOf, shiftMonth } from "../../data/hrData";
import { loanStats, colorOf } from "../../data/loanData";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const heads = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Every EMI of every loan on one calendar. Click one to pay it or open its loan.
export default function Calendar({ loans, paid, onPay, onOpen }) {
  const today = todayISO();
  const here = monthOf(today);
  const [month, setMonth] = useState(here);
  const days = monthDays(month);
  const blanks = parseISO(days[0]).getDay();

  // Which EMIs fall in this month
  const list = loans.flatMap((loan) => {
    const st = loanStats(loan, paid);
    return st.rows
      .filter((r) => r.due.startsWith(month))
      .map((row) => {
        const isPaid = Boolean(st.done[row.n]);
        const isNext = Boolean(st.next) && st.next.n === row.n;
        return { loan, row, state: isPaid ? "paid" : row.due < today ? "late" : isNext ? "next" : "", payable: isNext };
      });
  });
  const events = list.reduce((acc, e) => ({ ...acc, [e.row.due]: [...(acc[e.row.due] || []), e] }), {});
  const due = list.reduce((t, e) => t + e.row.emi, 0);
  const left = list.filter((e) => e.state !== "paid").reduce((t, e) => t + e.row.emi, 0);

  return (
    <section className="ln-box">
      <header className="ln-calbar">
        <div className="ln-monthnav">
          <button type="button" aria-label="Earlier month" disabled={month <= shiftMonth(here, -3)} onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={18} /></button>
          <h3>{monthName(month)}</h3>
          <button type="button" aria-label="Later month" disabled={month >= shiftMonth(here, 12)} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={18} /></button>
        </div>
        <p>EMIs this month: <b>{money(due)}</b>. Still to pay: <b className={left > 0 ? "warn" : "ok"}>{money(left)}</b></p>
      </header>

      <div className="ln-cal">
        {heads.map((h) => (<div key={h} className="ln-calhead">{h}</div>))}
        {Array.from({ length: blanks }, (_, i) => (<div key={`b${i}`} className="ln-cell blank" />))}
        {days.map((d) => (
          <div key={d} className={`ln-cell ${d === today ? "today" : ""}`}>
            <span className="ln-day">{Number(d.slice(8))}</span>
            {(events[d] || []).map((e) => (
              <button
                key={e.loan.id}
                type="button"
                className={`ln-chip ${e.state}`}
                style={{ "--c": colorOf(loans, e.loan.id) }}
                onClick={() => (e.payable && e.state !== "paid" ? onPay(e.loan) : onOpen(e.loan.id))}
                title={`${e.loan.bank}, EMI ${e.row.n}`}
              >
                {e.state === "paid" && <Check size={11} />}
                <b>{e.loan.bank.split(" ")[0]}</b>
                <span>{money(e.row.emi)}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <ul className="ln-key">
        <li><i className="late" />Overdue</li>
        <li><i className="next" />Next to pay</li>
        <li><i className="paid" />Paid</li>
        <li><i />Coming later</li>
      </ul>
    </section>
  );
}