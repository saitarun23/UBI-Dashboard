import { Plus, CalendarClock } from "lucide-react";
import { formatINR } from "../../data/dashboardData";
import { todayISO, diffDays, fmtShort } from "../../utils/dates";
import { monthName } from "../../data/hrData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// Each rental agreement as a card: this month's rent, how long it still runs, and the deposit
export default function Rent({ s, onRaise, onAdd }) {
  const today = todayISO();
  const month = today.slice(0, 7);
  const total = s.agreements.reduce((t, a) => t + a.monthly, 0);

  return (
    <div className="ex-stack">
      <div className="ex-toolbar">
        <p className="ex-sum">Rent every month: <b>{money(total)}</b> across {s.agreements.length} agreements. Deposits held: <b>{money(s.agreements.reduce((t, a) => t + a.deposit, 0))}</b></p>
        <button type="button" className="btn btn-primary" onClick={onAdd}><Plus size={16} />Add agreement</button>
      </div>
      <div className="ex-agr">
        {s.agreements.map((a) => {
          const bill = s.expenses.find((e) => e.rentId === a.id && e.forMonth === month);
          const left = diffDays(a.end, today);
          const span = Math.max(1, diffDays(a.end, a.start));
          const done = Math.min(100, Math.max(0, (diffDays(today, a.start) / span) * 100));
          const soon = left <= 90;
          return (
            <article key={a.id} className={`ex-ag ${soon ? "soon" : ""}`}>
              <header>
                <span className="badge badge-blue">{a.kind}</span>
                <b className="mono">{a.id}</b>
              </header>
              <h4>{a.location}</h4>
              <p className="ex-landlord">{a.landlord} - {a.no}</p>
              <div className="ex-rentbox">
                <div><small>Monthly rent</small><b>{money(a.monthly)}</b></div>
                <div><small>Deposit</small><b>{money(a.deposit)}</b></div>
                <div><small>Due on</small><b>{a.dueDay}th</b></div>
              </div>
              <div className="ex-term">
                <span className="ex-bar"><i style={{ width: `${done}%` }} /></span>
                <small>{fmtShort(a.start)} {a.start.slice(0, 4)} to {fmtShort(a.end)} {a.end.slice(0, 4)}</small>
              </div>
              {soon && <p className="ex-renew"><CalendarClock size={14} />{left < 0 ? "Agreement has expired. Renew it." : `Agreement ends in ${left} days. Start the renewal.`}</p>}
              <footer>
                {bill ? (
                  <span className={`badge badge-${bill.stage === "Paid" ? "green" : bill.stage === "Rejected" ? "red" : "amber"}`}>{monthName(month)}: {bill.stage}</span>
                ) : (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onRaise(a)}>Raise rent for {monthName(month)}</button>
                )}
              </footer>
            </article>
          );
        })}
      </div>
    </div>
  );
}