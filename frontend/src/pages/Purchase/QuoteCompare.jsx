import { Award, Zap, CalendarClock, Truck, Check, Pencil, Trash2 } from "lucide-react";
import { quoteTotals } from "../../data/purchaseData";
import { formatINR } from "../../data/dashboardData";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const rate = (v) =>
  `₹${Number(v).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export default function QuoteCompare({
  quotes,
  qty,
  uom,
  selectedId,
  editable,
  onSelect,
  onEdit,
  onDelete,
}) {
  if (quotes.length === 0) {
    return <p className="qc-hint">No quotes yet. Add each quote you receive from a supplier.</p>;
  }

  const rows = quotes.map((q) => ({ q, t: quoteTotals(qty, q) }));
  const many = rows.length > 1;
  const minTotal = Math.min(...rows.map((r) => r.t.total));
  const minDays = Math.min(...rows.map((r) => Number(r.q.deliveryDays)));
  const maxCredit = Math.max(...rows.map((r) => Number(r.q.creditDays)));

  return (
    <>
      {!many && (
        <p className="qc-hint">
          Only one quote so far. Ask for at least two or three so you can compare prices.
        </p>
      )}

      <div className="qc-grid">
        {rows.map(({ q, t }) => {
          const picked = q.id === selectedId;
          const cheapest = many && t.total === minTotal;
          const fastest = many && Number(q.deliveryDays) === minDays;
          const credit = many && maxCredit > 0 && Number(q.creditDays) === maxCredit;
          const extra = t.total - minTotal;

          return (
            <article key={q.id} className={`qc ${picked ? "picked" : ""}`}>
              <header className={`qc-head grad-${picked ? "green" : "violet"}`}>
                <strong>{q.supplier}</strong>
                {picked && (
                  <span className="qc-chosen">
                    <Check size={14} />
                    Selected
                  </span>
                )}
              </header>

              <div className="qc-body">
                <div className="qc-total">
                  <small>Total cost, with GST and freight</small>
                  <strong>{money(t.total)}</strong>
                  <span className={extra > 0 ? "qc-more" : "qc-best"}>
                    {!many
                      ? "Only quote"
                      : extra > 0
                      ? `${money(extra)} more (${((extra / minTotal) * 100).toFixed(1)}%)`
                      : "Lowest price"}
                  </span>
                </div>

                <dl className="qc-lines">
                  <div>
                    <dt>Rate</dt>
                    <dd>
                      {rate(q.rate)} per {uom}
                    </dd>
                  </div>
                  <div>
                    <dt>
                      Material ({num(qty)} {uom})
                    </dt>
                    <dd>{money(t.sub)}</dd>
                  </div>
                  <div>
                    <dt>GST {num(q.taxPct)}%</dt>
                    <dd>{money(t.tax)}</dd>
                  </div>
                  <div>
                    <dt>Freight</dt>
                    <dd>{t.freight > 0 ? money(t.freight) : "Free"}</dd>
                  </div>
                </dl>

                <div className="qc-metrics">
                  <span>
                    <Truck size={15} />
                    Delivery <b>{q.deliveryDays} days</b>
                  </span>
                  <span>
                    <CalendarClock size={15} />
                    Credit <b>{q.creditDays} days</b>
                  </span>
                </div>

                <div className="qc-badges">
                  {cheapest && (
                    <span className="qc-tag tag-green">
                      <Award size={13} />
                      Lowest cost
                    </span>
                  )}
                  {fastest && (
                    <span className="qc-tag tag-blue">
                      <Zap size={13} />
                      Fastest
                    </span>
                  )}
                  {credit && (
                    <span className="qc-tag tag-teal">
                      <CalendarClock size={13} />
                      Longest credit
                    </span>
                  )}
                </div>

                {q.notes && <p className="qc-notes">{q.notes}</p>}

                {editable && (
                  <div className="qc-btns">
                    <button
                      type="button"
                      className={`btn btn-sm ${picked ? "btn-ghost" : "btn-primary"}`}
                      onClick={() => onSelect(q.id)}
                      disabled={picked}
                    >
                      {picked ? "Selected" : "Select this quote"}
                    </button>
                    <button type="button" className="icon-action" onClick={() => onEdit(q.id)} aria-label="Edit quote" title="Edit quote">
                      <Pencil size={15} />
                    </button>
                    <button type="button" className="icon-action danger" onClick={() => onDelete(q.id)} aria-label="Remove quote" title="Remove quote">
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}