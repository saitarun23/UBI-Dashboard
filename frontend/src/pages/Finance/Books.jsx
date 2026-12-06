import { useState } from "react";
import { formatINR } from "../../data/dashboardData";
import { addDays, todayISO, fmtShort } from "../../utils/dates";
import { chart, net, natural, acctName } from "../../data/financeData";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const reports = ["Trial balance", "Profit and loss", "Balance sheet", "Journal"];
const periods = [
  { id: "month", label: "This month", from: () => `${todayISO().slice(0, 7)}-01` },
  { id: "q", label: "Last 90 days", from: () => addDays(todayISO(), -90) },
  { id: "all", label: "All time", from: () => "" },
];

// The accountant's view. Everything here is worked out from the journal.
export default function Books({ s }) {
  const [rep, setRep] = useState(reports[0]);
  const [period, setPeriod] = useState("q");
  const from = periods.find((p) => p.id === period).from();
  const j = s.journal;

  const sec = (type, since = "") =>
    chart.filter((a) => a.type === type).map((a) => ({ ...a, v: natural(a.code, net(j, a.code, since)) })).filter((a) => Math.round(a.v) !== 0);
  const sum = (list) => list.reduce((t, a) => t + a.v, 0);

  const body = () => {
    if (rep === "Trial balance") {
      const rows = chart.map((a) => ({ ...a, n: net(j, a.code) })).filter((a) => Math.round(a.n) !== 0);
      const dr = rows.reduce((t, a) => t + (a.n > 0 ? a.n : 0), 0);
      const cr = rows.reduce((t, a) => t + (a.n < 0 ? -a.n : 0), 0);
      return (
        <table className="fn-table">
          <thead><tr><th>Code</th><th>Account</th><th>Type</th><th className="r">Debit</th><th className="r">Credit</th></tr></thead>
          <tbody>
            {rows.map((a) => (<tr key={a.code}><td className="mono">{a.code}</td><td><b>{a.name}</b></td><td>{a.type}</td><td className="r">{a.n > 0 ? money(a.n) : ""}</td><td className="r">{a.n < 0 ? money(-a.n) : ""}</td></tr>))}
          </tbody>
          <tfoot><tr><td></td><td>{Math.round(dr) === Math.round(cr) ? "Balanced: debits equal credits" : "NOT balanced"}</td><td></td><td className="r">{money(dr)}</td><td className="r">{money(cr)}</td></tr></tfoot>
        </table>
      );
    }
    if (rep === "Profit and loss") {
      const inc = sec("Income", from);
      const exp = sec("Expense", from);
      const profit = sum(inc) - sum(exp);
      return (
        <>
          <div className="fn-chips">
            {periods.map((p) => (<button key={p.id} type="button" className={`fn-chip ${period === p.id ? "on" : ""}`} onClick={() => setPeriod(p.id)}>{p.label}</button>))}
          </div>
          <table className="fn-table">
            <thead><tr><th>Income</th><th className="r">Amount</th></tr></thead>
            <tbody>{inc.map((a) => (<tr key={a.code}><td>{a.name}</td><td className="r">{money(a.v)}</td></tr>))}</tbody>
            <tfoot><tr><td>Total income</td><td className="r">{money(sum(inc))}</td></tr></tfoot>
          </table>
          <table className="fn-table">
            <thead><tr><th>Expenses</th><th className="r">Amount</th></tr></thead>
            <tbody>{exp.map((a) => (<tr key={a.code}><td>{a.name}</td><td className="r">{money(a.v)}</td></tr>))}</tbody>
            <tfoot><tr><td>Total expenses</td><td className="r">{money(sum(exp))}</td></tr></tfoot>
          </table>
          <div className={`fn-result ${profit >= 0 ? "ok" : "bad"}`}><span>{profit >= 0 ? "Profit" : "Loss"}</span><b>{money(Math.abs(profit))}</b></div>
          <p className="fn-note">Simplified: raw material purchases are shown as an expense when bought, with no closing stock adjustment.</p>
        </>
      );
    }
    if (rep === "Balance sheet") {
      const assets = sec("Asset");
      const liabs = sec("Liability");
      const equity = sec("Equity");
      const profit = sum(sec("Income")) - sum(sec("Expense"));
      const left = sum(assets);
      const right = sum(liabs) + sum(equity) + profit;
      return (
        <>
          <div className="fn-bs">
            <table className="fn-table">
              <thead><tr><th>What we own</th><th className="r">Amount</th></tr></thead>
              <tbody>{assets.map((a) => (<tr key={a.code}><td>{a.name}</td><td className="r">{money(a.v)}</td></tr>))}</tbody>
              <tfoot><tr><td>Total assets</td><td className="r">{money(left)}</td></tr></tfoot>
            </table>
            <table className="fn-table">
              <thead><tr><th>What we owe, and the owner's share</th><th className="r">Amount</th></tr></thead>
              <tbody>
                {liabs.map((a) => (<tr key={a.code}><td>{a.name}</td><td className="r">{money(a.v)}</td></tr>))}
                {equity.map((a) => (<tr key={a.code}><td>{a.name}</td><td className="r">{money(a.v)}</td></tr>))}
                <tr><td>Profit so far</td><td className="r">{money(profit)}</td></tr>
              </tbody>
              <tfoot><tr><td>Total</td><td className="r">{money(right)}</td></tr></tfoot>
            </table>
          </div>
          <div className={`fn-result ${Math.round(left) === Math.round(right) ? "ok" : "bad"}`}><span>{Math.round(left) === Math.round(right) ? "Balanced: assets equal liabilities plus owner's share" : "Not balanced"}</span></div>
        </>
      );
    }
    const list = j.slice().sort((a, b) => (a.date === b.date ? (a.id < b.id ? 1 : -1) : a.date < b.date ? 1 : -1));
    return (
      <ul className="fn-journal">
        {list.map((e) => (
          <li key={e.id}>
            <header><b className="mono">{e.id}</b><span>{fmtShort(e.date)}</span><em>{e.memo}</em></header>
            <table>
              <tbody>
                {e.lines.map((l, i) => (<tr key={i}><td className={l.cr ? "cr" : ""}>{acctName(l.a)}</td><td className="r">{l.dr ? money(l.dr) : ""}</td><td className="r">{l.cr ? money(l.cr) : ""}</td></tr>))}
              </tbody>
            </table>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="fn-stack">
      <div className="fn-seg" role="tablist">
        {reports.map((r) => (<button key={r} type="button" role="tab" aria-selected={rep === r} className={rep === r ? "on" : ""} onClick={() => setRep(r)}>{r}</button>))}
      </div>
      <div className="fn-card">{body()}</div>
    </div>
  );
}