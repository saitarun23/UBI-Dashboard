import { useState } from "react";
import { ArrowLeftRight, Landmark, Wallet } from "lucide-react";
import { formatINR } from "../../data/dashboardData";
import { fmtShort } from "../../utils/dates";
import { banks, net } from "../../data/financeData";
import { toggleCleared } from "../../data/financeActions";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// Account cards on top. Below, the bank book of the chosen account, with a tick for every
// line that has appeared on the bank statement. That is the bank reconciliation.
export default function CashBank({ s, setS, onTransfer }) {
  const [code, setCode] = useState("1010");
  const isCash = code === "1000";
  const key = (j) => `${j.id}|${code}`;

  const ordered = s.journal
    .filter((j) => j.lines.some((l) => l.a === code))
    .slice()
    .sort((a, b) => (a.date === b.date ? (a.id < b.id ? -1 : 1) : a.date < b.date ? -1 : 1))
    .map((j) => {
      const l = j.lines.filter((x) => x.a === code).reduce((t, x) => ({ dr: t.dr + x.dr, cr: t.cr + x.cr }), { dr: 0, cr: 0 });
      return { j, ...l };
    });
  // Running balance, oldest first, then show the newest on top
  const lines = ordered
    .reduce((acc, r) => [...acc, { ...r, bal: (acc.length ? acc[acc.length - 1].bal : 0) + r.dr - r.cr }], [])
    .reverse();

  const book = net(s.journal, code);
  const onStatement = lines.reduce((t, r) => (s.cleared[key(r.j)] ? t + r.dr - r.cr : t), 0);
  const waiting = lines.filter((r) => !s.cleared[key(r.j)]);

  return (
    <div className="fn-stack">
      <div className="fn-toolbar">
        <button type="button" className="btn btn-primary" onClick={onTransfer}><ArrowLeftRight size={16} />Transfer between accounts</button>
      </div>

      <div className="fn-accts">
        {banks.map((b) => (
          <button key={b.code} type="button" className={`fn-acct ${code === b.code ? "on" : ""}`} onClick={() => setCode(b.code)}>
            {b.kind === "Cash" ? <Wallet size={20} /> : <Landmark size={20} />}
            <span><small>{b.kind}</small><b>{b.name}</b></span>
            <strong>{money(net(s.journal, b.code))}</strong>
          </button>
        ))}
      </div>

      {!isCash && (
        <div className="fn-recon">
          <div><small>Balance in our books</small><b>{money(book)}</b></div>
          <div><small>Balance on bank statement</small><b>{money(onStatement)}</b></div>
          <div className={waiting.length ? "warn" : "ok"}><small>Not yet on the statement</small><b>{waiting.length} line{waiting.length === 1 ? "" : "s"}, {money(book - onStatement)}</b></div>
          <p>Tick each line when you see it on the bank statement. When the two balances match your bank statement, the account is reconciled.</p>
        </div>
      )}

      <div className="fn-card">
        <table className="fn-table">
          <thead><tr><th>Date</th><th>Details</th><th className="r">Money in</th><th className="r">Money out</th><th className="r">Balance</th>{!isCash && <th>On statement</th>}</tr></thead>
          <tbody>
            {lines.map((r) => (
              <tr key={r.j.id} className={!isCash && !s.cleared[key(r.j)] ? "pending" : ""}>
                <td>{fmtShort(r.j.date)}</td>
                <td><b>{r.j.memo}</b><small>{r.j.id}{r.j.ref && r.j.ref !== r.j.id ? `, ${r.j.ref}` : ""}</small></td>
                <td className="r in">{r.dr ? money(r.dr) : ""}</td>
                <td className="r out">{r.cr ? money(r.cr) : ""}</td>
                <td className="r"><b>{money(r.bal)}</b></td>
                {!isCash && <td><input type="checkbox" checked={Boolean(s.cleared[key(r.j)])} onChange={() => setS((x) => toggleCleared(x, key(r.j)))} aria-label={`${r.j.id} is on the bank statement`} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}