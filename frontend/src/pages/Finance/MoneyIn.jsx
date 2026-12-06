import { useState } from "react";
import { Plus, HandCoins } from "lucide-react";
import Panel from "../../components/common/Panel";
import DataTable from "../../components/common/DataTable";
import { formatINR } from "../../data/dashboardData";
import { fmtShort } from "../../utils/dates";
import { agingBuckets, customers, docBalance, docStatus, daysLate } from "../../data/financeData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// What customers owe us: aging columns, credit meters and the invoice list
export default function MoneyIn({ s, onReceive, onInvoice }) {
  const [bucket, setBucket] = useState(null);
  const open = s.invoices.filter((d) => docBalance(d) > 0);

  const cols = agingBuckets.map((b) => {
    const list = open.filter((d) => b.test(daysLate(d)));
    return { ...b, list, sum: list.reduce((t, d) => t + docBalance(d), 0) };
  });
  const peak = Math.max(1, ...cols.map((c) => c.sum));
  const active = cols.find((c) => c.key === bucket);
  const rows = (active ? active.list : s.invoices).slice().sort((a, b) => (a.due < b.due ? -1 : 1));

  const columns = [
    { key: "id", label: "Invoice", render: (v) => <b className="mono">{v}</b> },
    { key: "customer", label: "Customer" },
    { key: "due", label: "Due", render: fmtShort },
    { key: "total", label: "Amount", render: money },
    { key: "paid", label: "Balance", render: (_, r) => <b>{money(docBalance(r))}</b> },
    { key: "status", label: "Status", render: (_, r) => { const st = docStatus(r); return <span className={`badge badge-${st.tone}`}>{st.label}</span>; } },
    { key: "act", label: "", render: (_, r) => (docBalance(r) > 0 ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => onReceive(r.id)}>Receive</button> : null) },
  ];

  return (
    <div className="fn-stack">
      <div className="fn-toolbar">
        <button type="button" className="btn btn-primary" onClick={() => onReceive("")}><HandCoins size={16} />Receive payment</button>
        <button type="button" className="btn btn-ghost" onClick={onInvoice}><Plus size={15} />New invoice</button>
      </div>

      <Panel title="Who owes us, and for how long" subtitle="Click a column to filter the invoices below" help="Aging shows unpaid invoices grouped by how late they are. The older the money, the harder it is to collect.">
        <div className="fn-aging">
          {cols.map((c) => (
            <button key={c.key} type="button" className={`fn-col ${bucket === c.key ? "on" : ""}`} onClick={() => setBucket(bucket === c.key ? null : c.key)}>
              <b>{money(c.sum)}</b>
              <span className="fn-bar"><i style={{ height: `${(c.sum / peak) * 100}%`, background: c.color }} /></span>
              <em>{c.label}</em>
              <small>{c.list.length} invoice{c.list.length === 1 ? "" : "s"}</small>
            </button>
          ))}
        </div>
      </Panel>

      <div className="fn-two">
        <Panel title="Credit used" subtitle="Unpaid invoices against each customer's limit" help="A customer over their credit limit should not get new orders until they pay.">
          <ul className="fn-meters">
            {customers.map((c) => {
              const owed = open.filter((d) => d.customer === c.name).reduce((t, d) => t + docBalance(d), 0);
              const adv = s.receipts.filter((r) => r.customer === c.name).reduce((t, r) => t + r.advance, 0);
              const pct = (owed / c.limit) * 100;
              return (
                <li key={c.name}>
                  <div><b>{c.name}</b><span className={pct > 100 ? "bad" : ""}>{money(owed)} of {money(c.limit)}</span></div>
                  <span className="fn-meter"><i className={pct > 100 ? "over" : pct > 80 ? "warn" : ""} style={{ width: `${Math.min(100, pct)}%` }} /></span>
                  {pct > 100 && <small className="bad">Over the credit limit by {money(owed - c.limit)}</small>}
                  {adv > 0 && <small>Advance held: {money(adv)}</small>}
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title={active ? active.label : "All invoices"} subtitle={`${rows.length} invoice${rows.length === 1 ? "" : "s"}`}>
          <DataTable columns={columns} rows={rows} rowKey="id" />
        </Panel>
      </div>
    </div>
  );
}