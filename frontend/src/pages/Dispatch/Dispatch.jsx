import { useMemo, useState } from "react";
import { Truck, Plus, RotateCcw, MapPin, ChevronRight, Clock, AlertTriangle, ArrowRight } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useDispatch from "../../hooks/useDispatch";
import { addDays, diffDays, todayISO, fmtShort } from "../../utils/dates";
import {
  stages,
  stageColor,
  transporters,
  pickers,
  nextLabel,
  orderFigures,
  fmtQty,
  onTimeRate,
} from "../../data/dispatchData";
import { planShipment, advance, cancelShipment } from "../../data/dispatchActions";
import ShipmentDrawer from "./ShipmentDrawer";
import "./Dispatch.css";

const NO_MODAL = {};

/* ------------------------------------------------------------------
   What each move asks for (blueprint steps 3 to 6)
------------------------------------------------------------------- */
const STEPS = {
  Planned: {
    next: "Picking",
    title: "Start picking",
    sub: "Who is picking the goods from the warehouse?",
    label: "Start picking",
    fields: [{ name: "pickedBy", label: "Picked by", type: "select", required: true, wide: true, options: pickers }],
    initial: () => ({ pickedBy: "" }),
    patch: (d) => ({ pickedBy: d.pickedBy }),
    note: (d) => `Picked by ${d.pickedBy}`,
  },
  Picking: {
    next: "Packing",
    title: "Picking done",
    sub: "Scan or write the finished goods batch you picked.",
    label: "Move to packing",
    fields: [
      { name: "batch", label: "Finished goods batch", type: "text", required: true, placeholder: "e.g. FG-00501" },
      { name: "cartons", label: "Cartons", type: "number", required: true },
      { name: "weightKg", label: "Total weight (kg)", type: "number", required: true },
    ],
    initial: () => ({ batch: "", cartons: 0, weightKg: 0 }),
    patch: (d) => ({ batch: d.batch, cartons: Number(d.cartons), weightKg: Number(d.weightKg) }),
    note: (d) => `Batch ${d.batch}, ${d.cartons} cartons`,
  },
  Packing: {
    next: "In transit",
    title: "Dispatch now",
    sub: "The delivery challan number is created when you save.",
    label: "Dispatch",
    fields: [
      { name: "vehicle", label: "Vehicle number", type: "text", required: true, placeholder: "e.g. TS 09 UB 4417" },
      { name: "driver", label: "Driver", type: "text", required: true },
      { name: "freight", label: "Freight (₹)", type: "number" },
      { name: "invoiceNo", label: "Invoice number", type: "text", placeholder: "e.g. INV-2026-0233" },
      { name: "etaDays", label: "Arrives in (days)", type: "number", required: true },
    ],
    initial: () => ({ vehicle: "", driver: "", freight: 0, invoiceNo: "", etaDays: 2 }),
    patch: (d) => ({ vehicle: d.vehicle, driver: d.driver, freight: Number(d.freight), invoiceNo: d.invoiceNo, etaDate: addDays(todayISO(), Number(d.etaDays)) }),
    note: (d) => `Vehicle ${d.vehicle}`,
  },
  "In transit": {
    next: "Delivered",
    title: "Confirm delivery",
    sub: "Who received the goods? Note anything that was short.",
    label: "Confirm delivery",
    fields: [
      { name: "receivedBy", label: "Received by", type: "text", required: true, wide: true, placeholder: "e.g. Store in-charge" },
      { name: "shortQty", label: "Quantity short (0 if none)", type: "number" },
    ],
    initial: () => ({ receivedBy: "", shortQty: 0 }),
    patch: (d) => ({ receivedBy: d.receivedBy, shortQty: Number(d.shortQty) }),
    note: (d) => (Number(d.shortQty) > 0 ? `Received by ${d.receivedBy}. ${d.shortQty} short` : `Received by ${d.receivedBy}`),
  },
};

/* ------------------------------------------------------------------
   Small pieces
------------------------------------------------------------------- */
function DueChip({ due, done }) {
  const days = diffDays(due, todayISO());
  if (done) return <span className="dp-due ok">Due {fmtShort(due)}</span>;
  const tone = days < 0 ? "late" : days <= 3 ? "soon" : "ok";
  const text = days < 0 ? `${-days}d late` : days === 0 ? "Due today" : `Due in ${days}d`;
  return (
    <span className={`dp-due ${tone}`}>
      <Clock size={11} />
      {text}
    </span>
  );
}

// One bar for the whole order: sent, moving, ready to plan, not made yet
function OrderBar({ order, f }) {
  const pct = (n) => `${(n / order.ordered) * 100}%`;
  return (
    <>
      <div className="dp-seg" role="img" aria-label="Order progress">
        <i className="sent" style={{ width: pct(f.sent) }} />
        <i className="moving" style={{ width: pct(f.moving) }} />
        <i className="ready" style={{ width: pct(f.plannable) }} />
      </div>
      <ul className="dp-legend">
        <li><i className="sent" />Sent {fmtQty(f.sent, order.unit)}</li>
        <li><i className="moving" />In progress {fmtQty(f.moving, order.unit)}</li>
        <li><i className="ready" />Ready {fmtQty(f.plannable, order.unit)}</li>
        <li><i className="none" />Not made yet {fmtQty(f.notReady, order.unit)}</li>
      </ul>
    </>
  );
}

function PlanModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const { order, figures } = form;
  const fields = [
    { name: "qty", label: `Quantity to send (${order.unit})`, type: "number", required: true, hint: `Up to ${fmtQty(figures.plannable, order.unit)} is ready` },
    { name: "inDays", label: "Ship in (days)", type: "number", required: true },
    { name: "transporter", label: "Transporter", type: "select", required: true, wide: true, options: transporters },
  ];
  return (
    <Modal open title="Plan dispatch" subtitle={`${order.customer} - ${order.id}`} onClose={onClose}>
      <RecordForm key={order.id} fields={fields} initial={{ qty: figures.plannable, inDays: 1, transporter: "" }} submitLabel="Plan shipment" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function StepModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const cfg = STEPS[form.from];
  if (!cfg) return null;
  return (
    <Modal open title={cfg.title} subtitle={cfg.sub} onClose={onClose}>
      <RecordForm key={form.id + form.from} fields={cfg.fields} initial={cfg.initial()} submitLabel={cfg.label} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */
export default function Dispatch() {
  const [d, setD, resetD] = useDispatch();
  const [openId, setOpenId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [customer, setCustomer] = useState("All customers");

  const m = modal || NO_MODAL; // never null, so handlers can read m.id safely
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast({ text, kind, id: Date.now() });
  const closeModal = () => setModal(null);

  const orderById = useMemo(() => Object.fromEntries(d.orders.map((o) => [o.id, o])), [d.orders]);
  const figures = useMemo(() => Object.fromEntries(d.orders.map((o) => [o.id, orderFigures(o, d.shipments)])), [d.orders, d.shipments]);
  const openShipment = d.shipments.find((x) => x.id === openId) || null;

  const waiting = d.orders.filter((o) => figures[o.id].plannable > 0).length;
  const ontime = onTimeRate(d.shipments, d.orders);
  const customers = ["All customers", ...new Set(d.orders.map((o) => o.customer))];
  const board = d.shipments.filter((x) => customer === "All customers" || orderById[x.orderId]?.customer === customer);

  /* ----- plan ----- */
  const openPlan = (order) => setModal({ type: "plan", order, figures: figures[order.id] });

  const savePlan = (v) => {
    const order = m.order;
    const room = figures[order.id].plannable;
    if (!(Number(v.qty) > 0)) return say("The quantity must be more than 0.", "warn");
    if (Number(v.qty) > room) return say(`Only ${fmtQty(room, order.unit)} is ready. Send less, or wait for more to be released.`, "warn");
    if (!(Number(v.inDays) >= 0)) return say("Ship in days cannot be negative.", "warn");
    const { state, shipment } = planShipment(d, { orderId: order.id, qty: v.qty, transporter: v.transporter, plannedFor: addDays(todayISO(), Number(v.inDays)) }, Date.now());
    setD(state);
    const left = room - Number(v.qty);
    say(`${shipment.id} planned.${left > 0 ? ` ${fmtQty(left, order.unit)} still ready for another shipment.` : ""}`);
    closeModal();
  };

  /* ----- move forward ----- */
  const openNext = (x) => setModal({ type: "step", id: x.id, from: x.stage });

  const saveStep = (v) => {
    const x = d.shipments.find((q) => q.id === m.id);
    const cfg = STEPS[m.from];
    if (!x || !cfg) return closeModal();
    if (m.from === "Picking" && !(Number(v.cartons) > 0 && Number(v.weightKg) > 0)) return say("Cartons and weight must be more than 0.", "warn");
    if (m.from === "Packing" && !(Number(v.etaDays) >= 0)) return say("Arrives in days cannot be negative.", "warn");
    if (m.from === "In transit" && !(Number(v.shortQty) >= 0 && Number(v.shortQty) <= x.qty)) return say(`Quantity short must be between 0 and ${x.qty}.`, "warn");
    setD((s) => advance(s, x.id, cfg.next, cfg.patch(v), cfg.note(v), Date.now()));
    say(cfg.next === "In transit" ? `${x.id} is on its way.` : cfg.next === "Delivered" ? `${x.id} delivered.` : `${x.id} moved to ${cfg.next.toLowerCase()}.`);
    closeModal();
  };

  const askCancel = (x) =>
    setModal({
      type: "ask",
      title: "Cancel this shipment?",
      message: `${x.id} will be removed and its quantity goes back to ready stock.`,
      label: "Yes, cancel it",
      run: () => {
        setD((s) => cancelShipment(s, x.id));
        setOpenId(null);
        closeModal();
        say(`${x.id} cancelled.`, "delete");
      },
    });

  const askReset = () =>
    setModal({
      type: "ask",
      title: "Reset demo data?",
      message: "Everything you added or changed on this page will be replaced by the starting data.",
      label: "Yes, reset",
      run: () => {
        resetD();
        setOpenId(null);
        closeModal();
        say("Demo data restored.");
      },
    });

  const api = { onNext: openNext, onCancel: askCancel };

  return (
    <div className="dp">
      <PageHeader icon={Truck} title="Dispatch and Distribution" description="See what is ready to ship, plan shipments (full or partial), and follow each one until the customer receives it.">
        <button type="button" className="btn btn-ghost" onClick={askReset}>
          <RotateCcw size={15} />
          Reset demo data
        </button>
      </PageHeader>

      {/* The flow, left to right, with live counts */}
      <div className="dp-flow" aria-label="Dispatch flow">
        <div className="dp-step ready">
          <small>Ready to plan</small>
          <b>{waiting}</b>
          <span>order{waiting === 1 ? "" : "s"}</span>
        </div>
        {stages.map((s) => (
          <div key={s} className="dp-step-wrap">
            <ChevronRight size={18} className="dp-arrow" />
            <div className="dp-step" style={{ "--c": stageColor[s] }}>
              <small>{s}</small>
              <b>{d.shipments.filter((x) => x.stage === s).length}</b>
              <span>shipment{d.shipments.filter((x) => x.stage === s).length === 1 ? "" : "s"}</span>
            </div>
          </div>
        ))}
        <div className="dp-ontime">
          <small>Delivered on time</small>
          <b>{ontime === null ? "-" : `${ontime}%`}</b>
        </div>
      </div>

      <div className="dp-layout">
        {/* ---------- Left: orders waiting ---------- */}
        <aside className="dp-orders">
          <h3>Orders waiting <em>{d.orders.length}</em></h3>
          <p className="dp-sub">Sorted by due date. Ready means released by QC and not yet planned.</p>
          {d.orders
            .slice()
            .sort((a, b) => (a.due < b.due ? -1 : 1))
            .map((o) => {
              const f = figures[o.id];
              return (
                <article key={o.id} className={`dp-order ${o.priority === "Urgent" ? "urgent" : ""}`}>
                  <header>
                    <div>
                      <b>{o.customer}</b>
                      <small>{o.id} - {o.product}</small>
                    </div>
                    <DueChip due={o.due} done={f.pending === 0} />
                  </header>
                  <p className="dp-city"><MapPin size={12} />{o.city}{o.priority !== "Normal" && <span className={`dp-prio ${o.priority.toLowerCase()}`}>{o.priority}</span>}</p>
                  <OrderBar order={o} f={f} />
                  <button type="button" className="btn btn-primary btn-sm" disabled={f.plannable === 0} onClick={() => openPlan(o)}>
                    <Plus size={14} />
                    {f.plannable > 0 ? `Plan dispatch (${fmtQty(f.plannable, o.unit)} ready)` : "Nothing ready to plan"}
                  </button>
                </article>
              );
            })}
        </aside>

        {/* ---------- Right: the board ---------- */}
        <section className="dp-boardwrap">
          <div className="dp-boardbar">
            <h3>Shipments</h3>
            <select value={customer} onChange={(e) => setCustomer(e.target.value)} aria-label="Filter by customer">
              {customers.map((c) => (<option key={c}>{c}</option>))}
            </select>
          </div>
          <div className="dp-board">
            {stages.map((s) => {
              const list = board.filter((x) => x.stage === s);
              return (
                <div key={s} className="dp-col" style={{ "--c": stageColor[s] }}>
                  <header>
                    <i />
                    <b>{s}</b>
                    <em>{list.length}</em>
                  </header>
                  {list.length === 0 && <div className="dp-none">Nothing here</div>}
                  {list.map((x) => {
                    const o = orderById[x.orderId];
                    const late = x.etaDate && x.stage === "In transit" && x.etaDate > o.due;
                    return (
                      <article key={x.id} className="dp-card" onClick={() => setOpenId(x.id)}>
                        <div className="dp-card-top">
                          <b className="mono">{x.id}</b>
                          <span>{x.transporter}</span>
                        </div>
                        <strong>{o.customer}</strong>
                        <div className="dp-qty">{fmtQty(x.qty, o.unit)}</div>
                        <small className="dp-meta"><MapPin size={11} />{o.city}{x.vehicle ? ` - ${x.vehicle}` : ""}</small>
                        {x.stage === "Planned" && <small className="dp-meta">Ship by {fmtShort(x.plannedFor)}</small>}
                        {x.stage === "In transit" && (
                          <small className={`dp-meta ${late ? "bad" : ""}`}>
                            {late && <AlertTriangle size={11} />}
                            Arrives {fmtShort(x.etaDate)}{late ? ", after the due date" : ""}
                          </small>
                        )}
                        {x.stage === "Delivered" && (
                          <small className={`dp-meta ${x.shortQty > 0 ? "bad" : ""}`}>
                            {x.shortQty > 0 ? `${fmtQty(x.shortQty, o.unit)} short` : "Delivered in full"}
                          </small>
                        )}
                        {nextLabel[x.stage] && (
                          <button type="button" className="dp-go" onClick={(e) => { e.stopPropagation(); openNext(x); }}>
                            {nextLabel[x.stage]}
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <ShipmentDrawer shipment={openShipment} order={openShipment ? orderById[openShipment.orderId] : null} api={api} onClose={() => setOpenId(null)} />

      <PlanModal form={at("plan")} onSubmit={savePlan} onClose={closeModal} />
      <StepModal form={at("step")} onSubmit={saveStep} onClose={closeModal} />
      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}