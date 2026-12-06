import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import Panel from "../../components/common/Panel";
import { formatINR } from "../../data/dashboardData";
import { todayISO, fmtShort } from "../../utils/dates";
import { monthName, monthOf, shiftMonth } from "../../data/hrData";
import { loanStats, colorOf } from "../../data/loanData";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const short = (key) => monthName(key).split(" ")[0].slice(0, 3);
const TIP = { contentStyle: { background: "#1b2142", border: "1px solid #252c52", borderRadius: 10, color: "#e8eaf6", fontSize: 12.5 }, labelStyle: { color: "#b4b9d8", fontWeight: 700 }, cursor: { fill: "rgba(255,255,255,0.05)" } };

// Outstanding loans, the interest we pay, and what the next twelve months will cost
export default function Reports({ loans, paid }) {
  const all = loans.map((loan) => ({ loan, st: loanStats(loan, paid) }));
  const here = monthOf(todayISO());

  const chart = Array.from({ length: 12 }, (_, i) => {
    const key = shiftMonth(here, i);
    const rows = all.flatMap((x) => x.st.rows.filter((r) => r.due.startsWith(key)));
    return { m: short(key), Principal: rows.reduce((t, r) => t + r.principal, 0), Interest: rows.reduce((t, r) => t + r.interest, 0) };
  });

  const owed = all.reduce((t, x) => t + x.st.outstanding, 0);
  const peak = Math.max(1, ...all.map((x) => x.st.outstanding));
  const interestAll = all.reduce((t, x) => t + x.st.interestTotal, 0);
  const emiAll = all.reduce((t, x) => t + x.st.rows.reduce((a, r) => a + r.emi, 0), 0);
  const share = emiAll ? (interestAll / emiAll) * 100 : 0;

  return (
    <div className="ln-stack">
      <div className="ln-two">
        <Panel title="EMIs for the next 12 months" subtitle="Blue is principal, orange is interest" help="Principal reduces what you owe. Interest is the cost of borrowing and is the only part that is an expense in the books.">
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#252c52" vertical={false} />
              <XAxis dataKey="m" tick={{ fill: "#8189b3", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#8189b3", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <Tooltip {...TIP} formatter={(v) => money(v)} />
              <Legend wrapperStyle={{ fontSize: 12.5, color: "#b4b9d8" }} />
              <Bar dataKey="Principal" stackId="e" fill="#4d8dff" maxBarSize={34} />
              <Bar dataKey="Interest" stackId="e" fill="#fb923c" radius={[6, 6, 0, 0]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="What we owe, by bank" subtitle={`${money(owed)} in total`}>
          <ul className="ln-owe">
            {all.map(({ loan, st }) => (
              <li key={loan.id}>
                <div><i style={{ background: colorOf(loans, loan.id) }} /><b>{loan.bank}</b><span>{money(st.outstanding)}</span></div>
                <span className="ln-bar"><i style={{ width: `${(st.outstanding / peak) * 100}%`, background: colorOf(loans, loan.id) }} /></span>
              </li>
            ))}
          </ul>
          <p className="ln-share">Over the whole life of these loans, <b>{share.toFixed(0)}%</b> of everything we pay in EMIs is interest.</p>
        </Panel>
      </div>

      <div className="ln-box">
        <table className="ln-table">
          <thead><tr><th>Loan</th><th className="r">Sanctioned</th><th className="r">Still owed</th><th className="r">Interest paid</th><th className="r">Interest still to pay</th><th>Closes</th></tr></thead>
          <tbody>
            {all.map(({ loan, st }) => (
              <tr key={loan.id}>
                <td><b>{loan.bank}</b><small>{loan.id}, {loan.purpose}</small></td>
                <td className="r">{money(loan.amount)}</td>
                <td className="r"><b>{money(st.outstanding)}</b></td>
                <td className="r">{money(st.interestPaid)}</td>
                <td className="r">{money(st.interestTotal - st.interestPaid)}</td>
                <td>{fmtShort(st.rows[st.rows.length - 1].due)} {st.rows[st.rows.length - 1].due.slice(0, 4)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td className="r">{money(loans.reduce((t, l) => t + l.amount, 0))}</td>
              <td className="r">{money(owed)}</td>
              <td className="r">{money(all.reduce((t, x) => t + x.st.interestPaid, 0))}</td>
              <td className="r">{money(all.reduce((t, x) => t + (x.st.interestTotal - x.st.interestPaid), 0))}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}