import { useState } from "react";
import Modal from "../../components/common/Modal";
import { formatINR } from "../../data/dashboardData";
import { fmtShort } from "../../utils/dates";
import { banks, modes, docBalance } from "../../data/financeData";

const money = (v) => formatINR(Math.round(Number(v) || 0));

// One form for both directions: money received from a customer, or paid to a supplier.
// A single payment can settle several documents, part of one, or become an advance.
export default function AllocateModal({ mode, parties, docs, preset, onSubmit, onClose }) {
  const incoming = mode === "in";
  const partyKey = incoming ? "customer" : "supplier";
  const first = preset ? docs.find((d) => d.id === preset) : null;

  const [party, setParty] = useState(first ? first[partyKey] : "");
  const [amount, setAmount] = useState(first ? String(docBalance(first)) : "");
  const [how, setHow] = useState(modes[0]);
  const [bank, setBank] = useState("1010");
  const [ref, setRef] = useState("");
  const [alloc, setAlloc] = useState(first ? { [first.id]: String(docBalance(first)) } : {});
  const [error, setError] = useState("");

  const open = docs.filter((d) => d[partyKey] === party && docBalance(d) > 0).sort((a, b) => (a.due < b.due ? -1 : 1));
  const used = open.reduce((t, d) => t + (Number(alloc[d.id]) || 0), 0);
  const total = Number(amount) || 0;
  const extra = total - used;

  const changeParty = (v) => {
    setParty(v);
    setAlloc({});
    setError("");
  };

  // Oldest due date first
  const auto = () => {
    let left = total;
    const next = {};
    open.forEach((d) => {
      const part = Math.min(left, docBalance(d));
      if (part > 0) next[d.id] = String(part);
      left -= part;
    });
    setAlloc(next);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!party) return setError(`Choose the ${incoming ? "customer" : "supplier"}.`);
    if (!(total > 0)) return setError("Enter the amount.");
    const lines = open.map((d) => ({ id: d.id, amount: Number(alloc[d.id]) || 0 })).filter((l) => l.amount > 0);
    const tooMuch = open.find((d) => (Number(alloc[d.id]) || 0) > docBalance(d));
    if (tooMuch) return setError(`${tooMuch.id} only has ${money(docBalance(tooMuch))} left to settle.`);
    if (used > total) return setError("You have shared out more than the amount received.");
    onSubmit({ party, amount: total, mode: how, bank, ref: ref.trim(), alloc: lines });
  };

  return (
    <Modal open title={incoming ? "Receive payment" : "Pay supplier"} subtitle={incoming ? "Share one receipt across any invoices, or keep it as an advance." : "Only approved bills can be paid. Pay in full or in part."} onClose={onClose}>
      <form className="fn-form" onSubmit={submit}>
        <label className="fn-f wide">
          <span>{incoming ? "Customer" : "Supplier"}</span>
          <select value={party} onChange={(e) => changeParty(e.target.value)}>
            <option value="">Choose...</option>
            {parties.map((p) => (<option key={p}>{p}</option>))}
          </select>
        </label>
        <label className="fn-f"><span>Amount (₹)</span><input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label className="fn-f"><span>Payment mode</span><select value={how} onChange={(e) => setHow(e.target.value)}>{modes.map((x) => (<option key={x}>{x}</option>))}</select></label>
        <label className="fn-f"><span>{incoming ? "Paid into" : "Paid from"}</span><select value={bank} onChange={(e) => setBank(e.target.value)}>{banks.map((b) => (<option key={b.code} value={b.code}>{b.name}</option>))}</select></label>
        <label className="fn-f"><span>Reference (UTR or cheque no.)</span><input type="text" value={ref} onChange={(e) => setRef(e.target.value)} /></label>

        {party && (
          <div className="fn-f wide">
            <div className="fn-allochead">
              <span>{incoming ? "Open invoices" : "Approved bills"} of {party}</span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={auto} disabled={open.length === 0 || !(total > 0)}>Share out, oldest first</button>
            </div>
            {open.length === 0 ? (
              <p className="fn-none">{incoming ? "No open invoices. The whole amount will be kept as an advance." : "No approved bills are waiting. The whole amount would be an advance."}</p>
            ) : (
              <ul className="fn-alloc">
                {open.map((d) => (
                  <li key={d.id}>
                    <span><b>{d.id}</b><small>{incoming ? "" : `${d.billNo}, `}due {fmtShort(d.due)}, {money(docBalance(d))} left</small></span>
                    <input type="number" min="0" placeholder="0" value={alloc[d.id] ?? ""} onChange={(e) => setAlloc((a) => ({ ...a, [d.id]: e.target.value }))} aria-label={`Amount for ${d.id}`} />
                  </li>
                ))}
              </ul>
            )}
            <div className="fn-sum">
              <span>Settles <b>{money(used)}</b></span>
              <span className={extra < 0 ? "bad" : ""}>{extra < 0 ? "Over by" : "Kept as advance"} <b>{money(Math.abs(extra))}</b></span>
            </div>
          </div>
        )}

        {error && <p className="fn-error">{error}</p>}
        <div className="fn-btns">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">{incoming ? "Record receipt" : "Record payment"}</button>
        </div>
      </form>
    </Modal>
  );
}