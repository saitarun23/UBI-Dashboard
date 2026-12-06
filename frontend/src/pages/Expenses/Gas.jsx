import { Flame, PackagePlus, PackageMinus } from "lucide-react";
import { formatINR } from "../../data/dashboardData";
import { fmtShort, addDays, todayISO } from "../../utils/dates";
import { gasStock, GAS_REORDER } from "../../data/expenseData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// Commercial gas bought as cylinders: how many are in stock, how fast they are used, what each costs
export default function Gas({ s, onBuy, onUse }) {
  const stock = gasStock(s.gas);
  const bought = s.gas.filter((g) => g.type === "Bought");
  const avg = bought.reduce((t, g) => t + g.qty * g.rate, 0) / Math.max(1, bought.reduce((t, g) => t + g.qty, 0));
  const since = addDays(todayISO(), -30);
  const used30 = s.gas.filter((g) => g.type === "Used" && g.date >= since).reduce((t, g) => t + g.qty, 0);
  const perDay = used30 / 30;
  const left = perDay > 0 ? Math.floor(stock / perDay) : null;
  const low = stock < GAS_REORDER;
  const max = Math.max(stock, GAS_REORDER * 2, 1);

  return (
    <div className="ex-stack">
      <div className="ex-gauge">
        <div className="ex-gauge-top">
          <div className="ex-hero-ic gas"><Flame size={22} /></div>
          <div>
            <small>Commercial gas cylinders in stock</small>
            <strong className={low ? "bad" : ""}>{stock}</strong>
          </div>
          <div className="ex-btns">
            <button type="button" className="btn btn-primary" onClick={onBuy}><PackagePlus size={16} />Receive cylinders</button>
            <button type="button" className="btn btn-ghost" onClick={onUse}><PackageMinus size={15} />Record use</button>
          </div>
        </div>
        <div className="ex-tank" role="img" aria-label="Gas stock level">
          <i className={low ? "low" : ""} style={{ width: `${(stock / max) * 100}%` }} />
          <span style={{ left: `${(GAS_REORDER / max) * 100}%` }}><em>Order below {GAS_REORDER}</em></span>
        </div>
        {low && <p className="ex-alert">Stock is below {GAS_REORDER} cylinders. Order more{left !== null ? `. At the current speed it lasts about ${left} day${left === 1 ? "" : "s"}` : ""}.</p>}
      </div>

      <div className="ex-kpis">
        <div><small>Used in 30 days</small><b>{used30} cylinders</b></div>
        <div><small>Average cost of one cylinder</small><b>{money(avg)}</b></div>
        <div><small>Gas spend in 30 days</small><b>{money(used30 * avg)}</b></div>
        <div><small>Stock lasts about</small><b>{left === null ? "-" : `${left} days`}</b></div>
      </div>

      <div className="ex-card">
        <table className="ex-table">
          <thead><tr><th>Date</th><th>What happened</th><th className="r">Cylinders</th><th className="r">Rate</th><th>Where or from whom</th></tr></thead>
          <tbody>
            {s.gas.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((g) => (
              <tr key={g.id}>
                <td>{fmtShort(g.date)}</td>
                <td><span className={`badge badge-${g.type === "Bought" ? "green" : "orange"}`}>{g.type === "Bought" ? "Received" : "Used"}</span></td>
                <td className={`r ${g.type === "Bought" ? "ok" : "bad"}`}><b>{g.type === "Bought" ? "+" : "-"}{g.qty}</b></td>
                <td className="r">{g.rate ? money(g.rate) : ""}</td>
                <td>{g.supplier || g.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}