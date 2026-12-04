import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ClipboardList,
  FileText,
  ShieldCheck,
  Truck,
  Receipt,
  Check,
  Lock,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Send,
  PackagePlus,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Wallet,
} from "lucide-react";
import DataTable from "../../components/common/DataTable";
import "../../components/common/RowActions.css";
import QuoteCompare from "./QuoteCompare";
import {
  stages,
  stageTone,
  stageIndex,
  poTotals,
  quoteTotals,
  receivedQty,
  expectedPayable,
  matchCheck,
  invoiceDue,
  isLate,
  caseValue,
  valueIsEstimate,
  approvalLimits,
} from "../../data/purchaseData";
import { formatINR } from "../../data/dashboardData";
import { fmtShort, todayISO, diffDays } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const sections = [
  { stage: "Request", title: "1. The request", icon: ClipboardList, color: "blue" },
  { stage: "Quotes", title: "2. Compare quotes", icon: FileText, color: "violet" },
  { stage: "Approval", title: "3. Approve the order", icon: ShieldCheck, color: "yellow" },
  { stage: "Delivery", title: "4. Receive the goods", icon: Truck, color: "orange" },
  { stage: "Invoice", title: "5. Invoice and payment", icon: Receipt, color: "teal" },
];

function Stepper({ stage }) {
  const ci = stageIndex(stage);
  return (
    <ol className="stp">
      {stages.map((s, i) => {
        const state = i < ci || (stage === "Paid" && i === ci) ? "done" : i === ci ? "now" : "next";
        return (
          <li key={s} className={`stp-item ${state}`}>
            <span className={`stp-dot ${state === "next" ? "" : `grad-${stageTone[s]}`}`}>
              {state === "done" ? <Check size={14} /> : i + 1}
            </span>
            <span className="stp-name">{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

// Plain-language guidance for the right-hand column
function nextStep(req) {
  const n = (req.quotes || []).length;
  const pending = (req.approval || []).find((a) => a.status === "Pending");
  const rec = receivedQty(req);
  const ordered = req.po ? req.po.qty : 0;

  switch (req.stage) {
    case "Request":
      return { tone: "blue", text: "Send this request to your suppliers. When their quotes come in, enter them in the next step." };
    case "Quotes":
      if (n === 0) return { tone: "violet", text: "Add each quote you receive from a supplier." };
      if (!req.selectedQuoteId) {
        return {
          tone: "violet",
          text: n < 2 ? "Add at least one more quote so you can compare, then choose the best." : "Compare the quotes and select the one you want.",
        };
      }
      return { tone: "violet", text: "Create the purchase order from the selected quote." };
    case "Approval":
      return pending
        ? { tone: "yellow", text: `${pending.role} must approve this order.` }
        : { tone: "green", text: "Everyone has approved. Send the order to the supplier." };
    case "Delivery":
      if (rec <= 0) return { tone: "orange", text: "Waiting for the goods. When they arrive, receive them." };
      return rec >= ordered
        ? { tone: "green", text: "Everything has arrived. Finish the delivery." }
        : { tone: "orange", text: `${num(ordered - rec)} ${req.uom} still to come. Receive the next delivery, or finish short.` };
    case "Invoice": {
      if (!req.invoice) return { tone: "teal", text: "Enter the supplier's invoice to check it against the order and the goods received." };
      const m = matchCheck(req);
      return m && m.ok
        ? { tone: "green", text: "The invoice matches. You can record the payment." }
        : { tone: "red", text: "The invoice does not match the goods received. Ask the supplier to correct it." };
    }
    default:
      return { tone: "green", text: "This purchase is complete and paid." };
  }
}

export default function CaseFile({ req, stock, api }) {
  const ci = stageIndex(req.stage);
  const currentKey = sections[Math.min(ci, sections.length - 1)].stage;
  const [openKeys, setOpenKeys] = useState(() => new Set([currentKey]));

  // When the request moves to a new stage, open that section
  useEffect(() => {
    setOpenKeys(new Set([currentKey]));
  }, [currentKey]);

  const toggle = (key) =>
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const po = req.po;
  const quotes = req.quotes || [];
  const selected = quotes.find((q) => q.id === req.selectedQuoteId) || null;
  const step = nextStep(req);

  /* ---------- 1. Request ---------- */
  const requestBody = (current) => {
    const rows = [
      ["Item", req.name],
      ["Quantity", `${num(req.qty)} ${req.uom}`],
      ["Reason", req.reason],
      ["Department", req.department],
      ["Requested by", req.requestedBy],
      ["Needed by", fmtShort(req.neededBy)],
      ["Priority", req.priority],
      ["For job", req.jobId || "-"],
      ["Estimated value", money(req.qty * req.estRate)],
    ];
    return (
      <>
        <dl className="kv">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {stock && (
          <p className="cf-stock">
            In the warehouse now: <b>{num(stock.available)} {req.uom}</b> available. Reorder level is{" "}
            {num(stock.reorder)}.
            {stock.status !== "OK" && (
              <span className={`badge badge-${stock.status === "Low" ? "amber" : "red"}`}>{stock.status}</span>
            )}
          </p>
        )}

        <div className="cf-actions">
          {current && (
            <button type="button" className="btn btn-primary" onClick={api.onStartQuotes}>
              <Send size={16} />
              Ask suppliers for quotes
            </button>
          )}
          {ci <= 1 && (
            <>
              <button type="button" className="btn btn-ghost" onClick={api.onEditRequest}>
                <Pencil size={15} />
                Edit request
              </button>
              <button type="button" className="btn btn-ghost" onClick={api.onDeleteRequest}>
                <Trash2 size={15} />
                Delete request
              </button>
            </>
          )}
        </div>
      </>
    );
  };

  /* ---------- 2. Quotes ---------- */
  const quotesBody = (current) => (
    <>
      <QuoteCompare
        quotes={quotes}
        qty={req.qty}
        uom={req.uom}
        selectedId={req.selectedQuoteId}
        editable={current}
        onSelect={api.onSelectQuote}
        onEdit={api.onEditQuote}
        onDelete={api.onDeleteQuote}
      />
      {current && (
        <div className="cf-actions">
          <button type="button" className="btn btn-ghost" onClick={api.onAddQuote}>
            <Plus size={16} />
            Add a quote
          </button>
          <button type="button" className="btn btn-primary" disabled={!selected} onClick={api.onCreatePo}>
            <FileText size={16} />
            {selected ? `Create purchase order for ${selected.supplier}` : "Select a quote first"}
          </button>
        </div>
      )}
    </>
  );

  /* ---------- 3. Approval ---------- */
  const approvalBody = (current) => {
    if (!po) return null;
    const t = poTotals(po);
    const chain = req.approval || [];
    const pending = chain.find((a) => a.status === "Pending");
    const allOk = chain.length > 0 && chain.every((a) => a.status === "Approved");
    const anyOk = chain.some((a) => a.status === "Approved");

    return (
      <>
        <div className="po-box">
          <div className="po-top">
            <b className="mono">{po.id}</b>
            <span>
              {po.supplier} - dated {fmtShort(po.date)}
            </span>
          </div>
          <dl className="kv">
            <div>
              <dt>Quantity</dt>
              <dd>
                {num(po.qty)} {req.uom} at ₹{num(po.rate)}
              </dd>
            </div>
            <div>
              <dt>Material</dt>
              <dd>{money(t.sub)}</dd>
            </div>
            <div>
              <dt>GST {num(po.taxPct)}%</dt>
              <dd>{money(t.tax)}</dd>
            </div>
            <div>
              <dt>Freight</dt>
              <dd>{t.freight > 0 ? money(t.freight) : "Free"}</dd>
            </div>
            <div>
              <dt>Delivery by</dt>
              <dd>{fmtShort(po.deliveryDate)}</dd>
            </div>
            <div>
              <dt>Payment terms</dt>
              <dd>{po.paymentDays} days credit</dd>
            </div>
          </dl>
          <div className="po-total">
            <span>Order total</span>
            <strong>{money(t.total)}</strong>
          </div>
        </div>

        <h4 className="cf-sub">Who must approve</h4>
        <ol className="ap-chain">
          {chain.map((a) => (
            <li key={a.role} className={`ap ${a.status.toLowerCase()}`}>
              <span className="ap-ico">
                {a.status === "Approved" ? <CheckCircle2 size={20} /> : a.status === "Rejected" ? <XCircle size={20} /> : <Clock size={20} />}
              </span>
              <span>
                <strong>{a.role}</strong>
                <small>{a.status === "Approved" ? `Approved ${fmtWhen(a.at)}` : "Waiting"}</small>
              </span>
            </li>
          ))}
        </ol>
        <p className="ap-rule">
          Up to {money(approvalLimits.manager)}: Purchase Manager. Up to {money(approvalLimits.finance)}: also
          Finance. Above that: also Management. These limits are examples. Confirm them with your company.
        </p>

        {current && (
          <div className="cf-actions">
            {!allOk && pending && (
              <>
                <button type="button" className="btn btn-primary" onClick={api.onApprove}>
                  <CheckCircle2 size={16} />
                  Approve as {pending.role}
                </button>
                <button type="button" className="btn btn-ghost" onClick={api.onReject}>
                  <XCircle size={16} />
                  Reject order
                </button>
              </>
            )}
            {allOk && (
              <button type="button" className="btn btn-primary" onClick={api.onSendPo}>
                <Send size={16} />
                Send order to {po.supplier}
              </button>
            )}
            {!anyOk && (
              <button type="button" className="btn btn-ghost" onClick={api.onEditPo}>
                <Pencil size={15} />
                Edit order
              </button>
            )}
            {anyOk && !allOk && <small className="cf-hint">The order is locked after the first approval. Reject it to change it.</small>}
          </div>
        )}

        {!current && po.sentOn && (
          <p className="cf-hint">
            Sent to {po.supplier} on {fmtShort(po.sentOn)}.
          </p>
        )}
      </>
    );
  };

  /* ---------- 4. Delivery ---------- */
  const deliveryBody = (current) => {
    if (!po) return null;
    const ordered = Number(po.qty);
    const rec = receivedQty(req);
    const pct = ordered > 0 ? Math.min(100, Math.round((rec / ordered) * 100)) : 0;
    const late = isLate(req);
    const daysLeft = diffDays(po.deliveryDate, todayISO());

    const columns = [
      { key: "ref", label: "Reference", className: "mono" },
      { key: "date", label: "Date", render: (v) => fmtShort(v) },
      { key: "qty", label: `Accepted (${req.uom})`, render: num },
      { key: "rejected", label: "Rejected", render: num },
      {
        key: "qc",
        label: "Quality",
        render: (v) => (
          <span className={`badge badge-${v === "Accepted" ? "green" : v === "On hold" ? "amber" : "red"}`}>{v}</span>
        ),
      },
    ];
    if (current) {
      columns.push({
        key: "_actions",
        label: "",
        render: (_, row) =>
          String(row.ref).startsWith("DEL-") ? (
            <button type="button" className="icon-action danger" onClick={() => api.onDeleteReceipt(row.id)} aria-label="Remove record" title="Remove this record">
              <Trash2 size={15} />
            </button>
          ) : (
            <small className="cf-hint">In stock records</small>
          ),
      });
    }

    return (
      <>
        <div className="dl-top">
          <span>
            Order sent to <b>{po.supplier}</b>
            {po.sentOn ? ` on ${fmtShort(po.sentOn)}` : ""}. Expected by <b>{fmtShort(po.deliveryDate)}</b>.
          </span>
          {rec < ordered &&
            (late ? (
              <span className="badge badge-red">Late by {Math.abs(daysLeft)} day{Math.abs(daysLeft) === 1 ? "" : "s"}</span>
            ) : (
              <span className="badge badge-blue">{daysLeft} day{daysLeft === 1 ? "" : "s"} left</span>
            ))}
        </div>

        <div className="dl-bar-wrap">
          <div className="dl-bar-top">
            <span>
              <b>{num(rec)}</b> of {num(ordered)} {req.uom} received
            </span>
            <b>{pct}%</b>
          </div>
          <div className="dl-bar">
            <i className={rec >= ordered ? "grad-green" : "grad-orange"} style={{ width: `${pct}%` }} />
          </div>
        </div>

        {(req.receipts || []).length === 0 ? (
          <p className="cf-hint">Nothing received yet.</p>
        ) : (
          <DataTable columns={columns} rows={req.receipts} rowKey="id" />
        )}

        {current && (
          <div className="cf-actions">
            <button
              type="button"
              className={`btn ${rec < ordered ? "btn-primary" : "btn-ghost"}`}
              onClick={req.itemId ? api.onGrn : api.onManualDelivery}
            >
              <PackagePlus size={16} />
              {req.itemId ? "Receive goods (GRN)" : "Record delivery"}
            </button>
            <button type="button" className={`btn ${rec >= ordered ? "btn-primary" : "btn-ghost"}`} disabled={rec <= 0} onClick={api.onFinishDelivery}>
              <CheckCircle2 size={16} />
              {rec >= ordered ? "Finish delivery" : "Finish delivery short"}
            </button>
            {req.itemId && <small className="cf-hint">Goods go into the warehouse through the GRN steps, so Inventory is updated automatically.</small>}
          </div>
        )}
      </>
    );
  };

  /* ---------- 5. Invoice and payment ---------- */
  const invoiceBody = (current) => {
    if (!po) return null;
    const rec = receivedQty(req);
    const m = matchCheck(req);
    const due = invoiceDue(req);
    const daysToDue = due ? diffDays(due, todayISO()) : 0;
    const paid = req.stage === "Paid";

    return (
      <>
        <div className="m3">
          <div className="m3-card m3-a">
            <small>Ordered (purchase order)</small>
            <strong>
              {num(po.qty)} {req.uom}
            </strong>
            <span>{money(poTotals(po).total)}</span>
            <em>{po.id}</em>
          </div>
          <div className="m3-card m3-b">
            <small>Received (goods)</small>
            <strong>
              {num(rec)} {req.uom}
            </strong>
            <span>{money(expectedPayable(req))} payable</span>
            <em>What we should pay for</em>
          </div>
          <div className="m3-card m3-c">
            <small>Billed (supplier invoice)</small>
            <strong>{req.invoice ? money(req.invoice.amount) : "Not entered"}</strong>
            <span>{req.invoice ? `Invoice ${req.invoice.no}` : "Waiting for the invoice"}</span>
            <em>{req.invoice ? `Dated ${fmtShort(req.invoice.date)}` : ""}</em>
          </div>
        </div>

        {!req.invoice ? (
          <p className="m3-banner info">Enter the supplier's invoice. We will check it against the order and the goods received.</p>
        ) : m && m.ok ? (
          <p className="m3-banner ok">All three agree. The invoice matches what we received.</p>
        ) : (
          <p className="m3-banner bad">
            {m && m.received <= 0
              ? "Nothing was received, so there is nothing to pay for."
              : m && m.diff > 0
              ? `The invoice is ${money(m.diff)} more than the goods received. Ask the supplier for a corrected invoice.`
              : `The invoice is ${money(-(m ? m.diff : 0))} less than the goods received. Check it with the supplier.`}
          </p>
        )}

        {req.invoice && !paid && (
          <p className="cf-hint">
            Payment due <b>{fmtShort(due)}</b> ({po.paymentDays} days credit).{" "}
            {daysToDue < 0 ? (
              <span className="badge badge-red">Overdue by {Math.abs(daysToDue)} days</span>
            ) : (
              <span className="badge badge-blue">{daysToDue} days left</span>
            )}
          </p>
        )}

        {paid && req.payment && (
          <div className="pay-card">
            <Wallet size={22} />
            <span>
              <strong>Paid on {fmtShort(req.payment.paidOn)}</strong>
              <small>
                {req.payment.mode}, reference {req.payment.ref}
              </small>
            </span>
          </div>
        )}

        {current && (
          <div className="cf-actions">
            <button type="button" className="btn btn-ghost" onClick={api.onInvoice}>
              <Pencil size={15} />
              {req.invoice ? "Edit invoice" : "Enter supplier invoice"}
            </button>
            <button type="button" className="btn btn-primary" disabled={!m || !m.ok} onClick={api.onPay}>
              <Wallet size={16} />
              Record payment
            </button>
            {(!m || !m.ok) && <small className="cf-hint">Payment opens when the invoice matches.</small>}
          </div>
        )}
      </>
    );
  };

  const bodies = {
    Request: requestBody,
    Quotes: quotesBody,
    Approval: approvalBody,
    Delivery: deliveryBody,
    Invoice: invoiceBody,
  };

  const summary = (stage) => {
    switch (stage) {
      case "Request":
        return `${num(req.qty)} ${req.uom}, needed ${fmtShort(req.neededBy)}`;
      case "Quotes":
        return quotes.length
          ? `${quotes.length} quote${quotes.length > 1 ? "s" : ""}${selected ? `, ${selected.supplier} selected` : ""}`
          : "No quotes yet";
      case "Approval":
        return po ? `${po.id}, ${money(poTotals(po).total)}` : "Order not created yet";
      case "Delivery":
        return po ? `${num(receivedQty(req))} of ${num(po.qty)} ${req.uom} received` : "Not started";
      default:
        return req.stage === "Paid" ? "Paid" : req.invoice ? `Invoice ${req.invoice.no}` : "No invoice yet";
    }
  };

  const stageTitle = {
    Request: "Open the request",
    Quotes: "Compare quotes",
    Approval: "Approve the order",
    Delivery: "Receive the goods",
    Invoice: "Pay the invoice",
    Paid: "All done",
  };

  return (
    <div className="cf">
      <div className={`cf-hero grad-${stageTone[req.stage]}`}>
        <button type="button" className="cf-back" onClick={api.onBack}>
          <ArrowLeft size={18} />
          All requests
        </button>
        <div className="cf-hero-main">
          <b className="mono">{req.id}</b>
          <h2>{req.name}</h2>
          <p>
            {num(req.qty)} {req.uom} - {req.department} - requested by {req.requestedBy}
          </p>
        </div>
        <div className="cf-hero-val">
          <small>{po ? "Order value" : valueIsEstimate(req) ? "Estimated value" : "Best value so far"}</small>
          <strong>{money(caseValue(req))}</strong>
          <span>{req.stage === "Paid" ? "Paid" : `Stage: ${req.stage}`}</span>
        </div>
      </div>

      <Stepper stage={req.stage} />

      <div className="cf-body">
        <div className="cf-main">
          {sections.map((s) => {
            const si = stageIndex(s.stage);
            const state = si < ci ? "done" : si === ci ? "now" : "locked";
            const open = state !== "locked" && openKeys.has(s.stage);
            const Icon = s.icon;
            return (
              <section key={s.stage} className={`sec sec-${state}`}>
                <button
                  type="button"
                  className="sec-head"
                  disabled={state === "locked"}
                  onClick={() => toggle(s.stage)}
                  aria-expanded={open}
                >
                  <span className={`sec-ico ${state === "locked" ? "" : `grad-${s.color}`}`}>
                    {state === "done" ? <Check size={18} /> : state === "locked" ? <Lock size={16} /> : <Icon size={18} />}
                  </span>
                  <span className="sec-title">
                    <strong>{s.title}</strong>
                    <small>{state === "locked" ? "Finish the earlier steps first" : summary(s.stage)}</small>
                  </span>
                  {state !== "locked" && (open ? <ChevronUp size={18} /> : <ChevronDown size={18} />)}
                </button>
                {open && <div className="sec-body">{bodies[s.stage](state === "now")}</div>}
              </section>
            );
          })}
        </div>

        <aside className="cf-side">
          <div className={`next-step ns-${step.tone}`}>
            <small>{stageTitle[req.stage]}</small>
            <p>{step.text}</p>
          </div>

          <div className="tlx-card">
            <h4>Timeline</h4>
            {(req.history || []).length === 0 ? (
              <p className="cf-hint">Nothing recorded yet.</p>
            ) : (
              <ul className="tlx">
                {req.history.map((h) => (
                  <li key={h.id}>
                    <span className="tlx-dot" />
                    <div>
                      <strong>{h.text}</strong>
                      <small>{fmtWhen(h.at)}</small>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}