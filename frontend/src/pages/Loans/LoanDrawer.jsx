import { FileCheck2 } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import Drawer from "../../components/common/Drawer";
import { formatINR } from "../../data/dashboardData";
import { fmtShort, todayISO } from "../../utils/dates";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const TIP = { contentStyle: { background: "#1b2142", border: "1px solid #252c52", borderRadius: 10, color: "#e8eaf6", fontSize: 12.5 }, labelStyle: { color: "#b4b9d8", fontWeight: 700 } };

// One loan in full: its terms, how each EMI splits into principal and interest, and every instalment
export default function LoanDrawer({ loan, st, color, onPay, onClose }) {
  if (!loan || !st) return null;
  const today = todayISO();
  const chart = st.rows.map((r) => ({ n: r.n, Principal: r.principal, Interest: r.interest }));
  const info = [
    ["Loan amount", money(loan.amount)],
    ["Interest rate", `${loan.rate}% a year`],
    ["Tenure", `${loan.tenure} months`],
    ["EMI", money(st.emi)],
    ["Disbursed", `${fmtShort(loan.disbursed)} ${loan.disbursed.slice(0, 4)}`],
    ["EMI due on", `${loan.dueDay}th of each month`],
    ["Loan account", loan.accountNo],
    ["Linked asset", loan.asset || "None"],
  ];

  return (
    <Drawer
      open
      title={`${loan.bank}, ${loan.id}`}
      subtitle={`${loan.kind}: ${loan.purpose}`}
      tone="rose"
      onClose={onClose}
      footer={st.next ? <button type="button" className="btn btn-primary" onClick={() => onPay(loan)}>Pay EMI {st.next.n} ({money(st.next.emi)})</button> : <span className="ln-closed">Fully repaid</span>}
    >
      <dl className="ln-info">
        {info.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>

      <h4 className="ln-h">How each EMI splits</h4>
      <p className="ln-hint">Early EMIs are mostly interest. Later ones are mostly principal.</p>
      <ResponsiveContainer width="100%" height={190}>
        <AreaChart data={chart} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#252c52" vertical={false} />
          <XAxis dataKey="n" tick={{ fill: "#8189b3", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#8189b3", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
          <Tooltip {...TIP} formatter={(v) => money(v)} labelFormatter={(n) => `EMI ${n}`} />
          <Area type="monotone" dataKey="Interest" stackId="a" stroke="#fb923c" fill="#fb923c" fillOpacity={0.55} />
          <Area type="monotone" dataKey="Principal" stackId="a" stroke={color} fill={color} fillOpacity={0.55} />
        </AreaChart>
      </ResponsiveContainer>

      <h4 className="ln-h">All instalments</h4>
      <div className="ln-sched">
        <table className="ln-table">
          <thead><tr><th>No.</th><th>Due</th><th className="r">EMI</th><th className="r">Principal</th><th className="r">Interest</th><th className="r">Balance</th><th></th></tr></thead>
          <tbody>
            {st.rows.map((r) => {
              const isPaid = Boolean(st.done[r.n]);
              const late = !isPaid && r.due < today;
              return (
                <tr key={r.n} className={isPaid ? "paid" : late ? "late" : st.next && st.next.n === r.n ? "next" : ""}>
                  <td>{r.n}</td>
                  <td>{fmtShort(r.due)} {r.due.slice(2, 4)}</td>
                  <td className="r">{money(r.emi)}</td>
                  <td className="r">{money(r.principal)}</td>
                  <td className="r">{money(r.interest)}</td>
                  <td className="r">{money(r.balance)}</td>
                  <td>{isPaid ? "Paid" : late ? "Overdue" : st.next && st.next.n === r.n ? "Next" : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h4 className="ln-h">Loan documents</h4>
      <ul className="ln-docs">
        {loan.docs.map((d) => (<li key={d.name}><FileCheck2 size={15} />{d.name}</li>))}
      </ul>
    </Drawer>
  );
}