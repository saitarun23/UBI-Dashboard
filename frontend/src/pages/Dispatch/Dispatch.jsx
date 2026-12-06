import { useCallback, useEffect, useMemo, useState } from "react";
import { Truck, PackageCheck, Boxes, Clock, Plus, RotateCcw, ShieldAlert, Send } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useDispatchStore from "../../hooks/useDispatchStore";
import { getSalesOrders, setOrderStatus } from "../../utils/orders";
import { readQuality, qcHoldsFor } from "../../utils/qualityStore";
import { addDays, todayISO, fmtShort, parseShortDate } from "../../utils/dates";
import {
  transporters,
  bays,
  fgLocations,
  releasers,
  priorities,
  prioBadge,
  shipStages,
  stageTone,
  DEFAULT_PER_CARTON,
  cartonsFor,
  orderSummary,
  routeProgress,
  nextDspId,
  nextChallanNo,
  blankShipment,
} from "../../data/dispatchData";
import { releaseGoods, addShipment, patchShipment, removeShipment } from "../../data/dispatchActions";
import { TruckBay, RouteBar, StackBar } from "./Visuals";
import ShipmentDrawer from "./ShipmentDrawer";
import ChallanModal from "./ChallanModal";
import "./Dispatch.css";

const NO_MODAL = {};
const num = (v) => Number(v || 0).toLocaleString("en-IN");
const flow = ["Release goods", "Plan shipment", "Pick", "Pack", "Dispatch", "Deliver"];

function useNow(ms) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return now;
}

/* ------------------------------------------------------------------
   The form for each step of a shipment
------------------------------------------------------------------- */
function stepConfig(key, s, d) {
  const used = d.shipments.filter((x) => x.id !== s.id && x.bay).map((x) => x.bay);
  const freeBays = bays.filter((b) => !used.includes(b));

  if (key === "pick") {
    return {
      title: "Pick the goods",
      sub: `Take ${num(s.qty)} units from the finished goods store to a loading bay.`,
      label: "Mark as picked",
      fields: [
        { name: "batch", label: "Batch or roll ID", type: "text", required: true, placeholder: "e.g. FG-00501", hint: "From the pallet label" },
        { name: "location", label: "Picked from", type: "select", required: true, options: fgLocations },
        { name: "cartons", label: "Cartons picked", type: "number", required: true },
        { name: "weightKg", label: "Total weight (kg)", type: "number" },
        { name: "bay", label: "Loading bay", type: "select", required: true, wide: true, options: freeBays, hint: "Only free bays are shown" },
      ],
      initial: { batch: s.batch, location: "", cartons: s.cartons, weightKg: s.weightKg, bay: "" },
      apply: (x) => ({ stage: "Picked", batch: x.batch, location: x.location, cartons: Number(x.cartons), weightKg: Number(x.weightKg) || 0, bay: x.bay }),
      text: (x) => `Picked from ${x.location} into ${x.bay}`,
      done: (x) => `${s.id} is picked and loading in ${x.bay}.`,
    };
  }

  if (key === "pack") {
    return {
      title: "Pack and label",
      sub: "Check the labels on every carton. The packing list is made for you.",
      label: "Mark as packed",
      fields: [
        { name: "packedBy", label: "Packed by", type: "text", required: true, placeholder: "e.g. Sunitha" },
        { name: "labelled", label: "Labels", type: "select", required: true, options: ["Not yet", "Yes, labels checked"], hint: "Batch, customer and product on every carton" },
      ],
      initial: { packedBy: "", labelled: "Not yet" },
      apply: (x) => ({ stage: "Packed", packedBy: x.packedBy, packingList: `PL-2026-${s.id.split("-").pop()}` }),
      text: (x) => `Packed by ${x.packedBy}. Packing list PL-2026-${s.id.split("-").pop()}`,
      done: () => `${s.id} is packed and ready to leave.`,
    };
  }

  if (key === "dispatch") {
    return {
      title: "Dispatch the shipment",
      sub: "This creates the delivery challan and frees the loading bay.",
      label: "Dispatch",
      fields: [
        { name: "transporter", label: "Transporter", type: "select", options: transporters },
        { name: "vehicle", label: "Vehicle number", type: "text", required: true, placeholder: "e.g. AP 39 TX 4821" },
        { name: "driver", label: "Driver", type: "text", required: true },
        { name: "expectedDate", label: "Expected delivery", type: "date", required: true },
        { name: "freight", label: "Freight (₹)", type: "number" },
        { name: "invoiceNo", label: "Invoice number (optional)", type: "text", hint: "Fill this when Accounts has made the invoice" },
      ],
      initial: {
        transporter: transporters.includes(s.transporter) ? s.transporter : transporters[0],
        vehicle: "", driver: "", expectedDate: s.expectedDate, freight: s.freight, invoiceNo: "",
      },
      apply: (x, at) => ({
        stage: "Dispatched", transporter: x.transporter, vehicle: x.vehicle, driver: x.driver, invoiceNo: x.invoiceNo,
        freight: Number(x.freight) || 0, expectedDate: x.expectedDate, challanNo: nextChallanNo(d.shipments), dispatchedAt: at, bay: "",
      }),
      text: (x) => `Dispatched on ${x.vehicle}, driver ${x.driver}. Challan ${nextChallanNo(d.shipments)}`,
      done: () => `${s.id} has left the plant. The delivery challan is ready.`,
    };
  }

  if (key === "deliver") {
    return {
      title: "Record delivery",
      sub: "What did the customer receive?",
      label: "Save delivery",
      fields: [
        { name: "receivedBy", label: "Received by", type: "text", required: true, placeholder: "e.g. Ramesh Kumar" },
        { name: "deliveredQty", label: "Quantity received (units)", type: "number", required: true, hint: `Shipped: ${num(s.qty)}` },
        { name: "podRef", label: "Proof of delivery", type: "text", placeholder: "e.g. Signed challan" },
        { name: "remarks", label: "Remarks (optional)", type: "text", wide: true, placeholder: "Damage, shortage or anything else" },
      ],
      initial: { receivedBy: "", deliveredQty: s.qty, podRef: "Signed challan", remarks: "" },
      apply: (x, at) => ({
        stage: "Delivered", deliveredAt: at, receivedBy: x.receivedBy, deliveredQty: Number(x.deliveredQty),
        discrepancy: s.qty - Number(x.deliveredQty), podRef: x.podRef, remarks: x.remarks,
      }),
      text: (x) => `Delivered. ${num(x.deliveredQty)} units received by ${x.receivedBy}`,
      done: () => `${s.id} is delivered.`,
    };
  }

  return null;
}

/* ------------------------------------------------------------------
   Pop-up forms. Each returns nothing until it has something to show.
------------------------------------------------------------------- */
function NoneModal({ title, text, onClose }) {
  return (
    <Modal open title={title} onClose={onClose}>
      <p className="dp-note">{text}</p>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}

function ReleaseModal({ form, rows, onSubmit, onClose }) {
  if (!form) return null;
  const list = rows.filter((r) => r.s.pending > 0);
  if (list.length === 0) return <NoneModal title="Release finished goods" text="Every order is fully released." onClose={onClose} />;

  const options = list.map((r) => `${r.o.id} - ${r.o.customer} - ${r.o.product} (${num(r.s.pending)} not ready)`);
  const pre = options.find((o) => o.startsWith(`${form.soId} - `)) || "";
  const fields = [
    { name: "order", label: "Sales order", type: "select", required: true, wide: true, options },
    { name: "qty", label: "Quantity released (units)", type: "number", required: true, hint: "Goods that have passed QC and are in the finished goods store" },
    { name: "by", label: "Released by", type: "select", required: true, options: releasers },
    { name: "qcRef", label: "Final inspection number (optional)", type: "text", wide: true, placeholder: "e.g. INS-0009" },
  ];
  return (
    <Modal open title="Release finished goods" subtitle="Only goods that passed quality control can be dispatched." onClose={onClose}>
      <RecordForm key={form.soId || "any"} fields={fields} initial={{ order: pre, qty: "", by: "", qcRef: "" }} submitLabel="Release" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function PlanModal({ form, rows, onSubmit, onClose }) {
  if (!form) return null;
  const list = rows.filter((r) => r.s.available > 0);
  if (list.length === 0) {
    return <NoneModal title="Plan a shipment" text="No goods are ready to plan. Release finished goods first." onClose={onClose} />;
  }
  const options = list.map((r) => `${r.o.id} - ${r.o.customer} - ${r.o.product} (${num(r.s.available)} ready)`);
  const pre = options.find((o) => o.startsWith(`${form.soId} - `)) || "";
  const preRow = list.find((r) => r.o.id === form.soId);
  const fields = [
    { name: "order", label: "Sales order", type: "select", required: true, wide: true, options },
    { name: "qty", label: "Quantity to ship (units)", type: "number", required: true, hint: "Ship less than the ready quantity for a partial dispatch" },
    { name: "destination", label: "Destination", type: "text", required: true, placeholder: "e.g. Hyderabad" },
    { name: "expectedDate", label: "Expected delivery", type: "date", required: true },
    { name: "transporter", label: "Transporter", type: "select", options: transporters },
    { name: "priority", label: "Priority", type: "select", options: priorities },
    { name: "perCarton", label: "Units per carton", type: "number", required: true },
    { name: "freight", label: "Freight (₹)", type: "number" },
  ];
  return (
    <Modal open title="Plan a shipment" subtitle="Reserve released goods for one delivery." onClose={onClose}>
      <RecordForm
        key={form.soId || "any"}
        fields={fields}
        initial={{
          order: pre, qty: preRow ? preRow.s.available : "", destination: "", expectedDate: addDays(todayISO(), 3),
          transporter: transporters[0], priority: "Normal", perCarton: DEFAULT_PER_CARTON, freight: 0,
        }}
        submitLabel="Plan shipment"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function StepModal({ stepKey, shipId, cfg, onSubmit, onClose }) {
  if (!cfg) return null;
  return (
    <Modal open title={cfg.title} subtitle={cfg.sub} onClose={onClose}>
      <RecordForm key={stepKey + shipId} fields={cfg.fields} initial={cfg.initial} submitLabel={cfg.label} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function EditModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "destination", label: "Destination", type: "text", required: true },
    { name: "expectedDate", label: "Expected delivery", type: "date", required: true },
    { name: "transporter", label: "Transporter", type: "select", options: transporters },
    { name: "priority", label: "Priority", type: "select", options: priorities },
    { name: "freight", label: "Freight (₹)", type: "number" },
    ...(form.stage === "Planned" ? [{ name: "perCarton", label: "Units per carton", type: "number", required: true }] : []),
  ];
  return (
    <Modal open title="Edit shipment" subtitle={form.id} onClose={onClose}>
      <RecordForm key={form.id} fields={fields} initial={form.values} submitLabel="Save changes" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */
export default function Dispatch() {
  const [d, setD, resetD] = useDispatchStore();
  const [orders, setOrders] = useState(getSalesOrders);
  const quality = useMemo(() => readQuality(), []);
  const now = useNow(60000);

  const [openId, setOpenId] = useState(null);
  const [challanId, setChallanId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [orderFilter, setOrderFilter] = useState("To ship");
  const [shipFilter, setShipFilter] = useState("Active");

  const m = modal || NO_MODAL;
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast({ text, kind });
  const clearToast = useCallback(() => setToast(null), []);
  const closeModal = () => setModal(null);

  const rows = useMemo(
    () => orders.map((o) => ({ o, s: orderSummary(o, d.ready, d.shipments), holds: qcHoldsFor(quality, o.job) })),
    [orders, d.ready, d.shipments, quality]
  );

  const openShip = d.shipments.find((x) => x.id === openId) || null;
  const challanShip = d.shipments.find((x) => x.id === challanId) || null;
  const onRoad = d.shipments.filter((s) => s.stage === "Dispatched");
  const lateCount = onRoad.filter((s) => routeProgress(s, now).late).length;
  const inBays = d.shipments.filter((s) => s.stage === "Picked" || s.stage === "Packed").length;
  const readyUnits = rows.reduce((t, r) => t + r.s.available, 0);
  const notReady = rows.reduce((t, r) => t + r.s.pending, 0);

  /* ----- keep the sales order status in step ----- */
  const syncOrder = (soId, ships) => {
    const o = orders.find((x) => x.id === soId);
    if (!o) return;
    const sent = ships
      .filter((s) => s.soId === soId && (s.stage === "Dispatched" || s.stage === "Delivered"))
      .reduce((t, s) => t + Number(s.qty), 0);
    if (sent <= 0) return;
    setOrderStatus(soId, sent >= Number(o.qty) ? "Dispatched" : "Ready to Dispatch");
    setOrders(getSalesOrders());
  };

  /* ----- release goods ----- */
  const saveRelease = (x) => {
    const soId = String(x.order).split(" - ")[0];
    const row = rows.find((r) => r.o.id === soId);
    if (!row) return say("Choose an order.", "warn");
    const qty = Number(x.qty);
    if (!(qty > 0)) return say("Quantity must be more than 0.", "warn");
    if (qty > row.s.pending) return say(`Only ${num(row.s.pending)} units are not released yet.`, "warn");
    if (row.holds.length > 0) {
      return say(`Cannot release. ${row.holds.map((n) => n.id).join(", ")} is still open for ${row.o.job}. Close it in Quality first.`, "warn");
    }
    setD((s) => releaseGoods(s, soId, qty, x.by, x.qcRef, Date.now()));
    closeModal();
    say(`${num(qty)} units of ${row.o.product} released for dispatch.`);
  };

  /* ----- plan a shipment ----- */
  const savePlan = (x) => {
    const soId = String(x.order).split(" - ")[0];
    const row = rows.find((r) => r.o.id === soId);
    if (!row) return say("Choose an order.", "warn");
    const qty = Number(x.qty);
    if (!(qty > 0)) return say("Quantity must be more than 0.", "warn");
    if (qty > row.s.available) return say(`Only ${num(row.s.available)} units are ready to plan.`, "warn");
    if (!(Number(x.perCarton) > 0)) return say("Units per carton must be more than 0.", "warn");
    if (x.expectedDate < todayISO()) return say("Expected delivery cannot be in the past.", "warn");

    const id = nextDspId(d.shipments);
    const ship = {
      ...blankShipment(), id, soId, customer: row.o.customer, product: row.o.product, qty,
      perCarton: Number(x.perCarton), cartons: cartonsFor(qty, x.perCarton), destination: x.destination,
      transporter: x.transporter, priority: x.priority, expectedDate: x.expectedDate,
      freight: Number(x.freight) || 0, stage: "Planned", createdAt: Date.now(),
    };
    const partial = qty < row.s.pending + row.s.available;
    setD((s) => addShipment(s, ship, Date.now(), `Shipment planned: ${num(qty)} units to ${x.destination}`));
    closeModal();
    setOpenId(id);
    say(partial ? `${id} planned. This is a partial dispatch, the rest stays pending.` : `${id} planned.`);
  };

  /* ----- the steps of a shipment ----- */
  const openStep = (key, s) => {
    const used = d.shipments.filter((x) => x.id !== s.id && x.bay).length;
    if (key === "pick" && used >= bays.length) return say("All loading bays are in use. Dispatch a loaded shipment first.", "warn");
    setModal({ type: "step", step: key, id: s.id });
  };

  const modalShip = m.type === "step" ? d.shipments.find((x) => x.id === m.id) || null : null;
  const stepCfg = modalShip ? stepConfig(m.step, modalShip, d) : null;

  const doStep = (data) => {
    const s = modalShip;
    const cfg = stepCfg;
    if (!s || !cfg) return closeModal();

    if (m.step === "pick" && !(Number(data.cartons) > 0)) return say("Cartons picked must be more than 0.", "warn");
    if (m.step === "pack" && data.labelled !== "Yes, labels checked") {
      return say("Check the labels on every carton first, then choose Yes, labels checked.", "warn");
    }
    if (m.step === "dispatch" && data.expectedDate < todayISO()) return say("Expected delivery cannot be in the past.", "warn");
    if (m.step === "deliver" && !(Number(data.deliveredQty) >= 0 && Number(data.deliveredQty) <= s.qty)) {
      return say(`Quantity received must be between 0 and ${num(s.qty)}.`, "warn");
    }

    const time = Date.now();
    const patch = cfg.apply(data, time);
    setD((st) => patchShipment(st, s.id, patch, time, cfg.text(data)));

    if (m.step === "dispatch" || m.step === "deliver") {
      syncOrder(s.soId, d.shipments.map((x) => (x.id === s.id ? { ...x, ...patch } : x)));
    }

    const short = m.step === "deliver" ? s.qty - Number(data.deliveredQty) : 0;
    closeModal();
    if (short > 0) say(`${s.id} delivered, but ${num(short)} units were short. Check with the customer.`, "warn");
    else say(cfg.done(data));
  };

  /* ----- edit and delete ----- */
  const openEdit = (s) =>
    setModal({
      type: "edit",
      id: s.id,
      stage: s.stage,
      values: {
        destination: s.destination,
        expectedDate: s.expectedDate,
        transporter: transporters.includes(s.transporter) ? s.transporter : transporters[0],
        priority: s.priority,
        freight: s.freight,
        perCarton: s.perCarton,
      },
    });

  const saveEdit = (x) => {
    const s = d.shipments.find((y) => y.id === m.id);
    if (!s) return closeModal();
    const patch = {
      destination: x.destination, expectedDate: x.expectedDate, transporter: x.transporter,
      priority: x.priority, freight: Number(x.freight) || 0,
    };
    if (s.stage === "Planned") {
      if (!(Number(x.perCarton) > 0)) return say("Units per carton must be more than 0.", "warn");
      patch.perCarton = Number(x.perCarton);
      patch.cartons = cartonsFor(s.qty, x.perCarton);
    }
    setD((st) => patchShipment(st, s.id, patch, Date.now(), "Details edited"));
    closeModal();
    say(`${s.id} saved.`);
  };

  const askDelete = (s) => {
    if (s.stage === "Dispatched" || s.stage === "Delivered") {
      return say("A dispatched shipment cannot be deleted. It has a delivery challan on record.", "warn");
    }
    setModal({
      type: "ask",
      title: "Delete this shipment?",
      message: `${s.id} (${num(s.qty)} units for ${s.customer}) will be removed. The goods go back to ready to plan.`,
      label: "Yes, delete",
      run: () => {
        setD((st) => removeShipment(st, s.id));
        setOpenId(null);
        closeModal();
        say(`${s.id} deleted.`, "delete");
      },
    });
  };

  const askReset = () =>
    setModal({
      type: "ask",
      title: "Reset demo data?",
      message: "Everything you added or changed on this page will be replaced by the starting data. Sales order statuses are not changed.",
      label: "Yes, reset",
      run: () => {
        resetD();
        setOpenId(null);
        closeModal();
        say("Demo data restored.");
      },
    });

  const api = {
    onStep: (key) => openShip && openStep(key, openShip),
    onChallan: () => openShip && setChallanId(openShip.id),
    onEdit: () => openShip && openEdit(openShip),
    onDelete: () => openShip && askDelete(openShip),
  };

  /* ----- lists ----- */
  const shownRows = rows.filter((r) =>
    orderFilter === "To ship" ? r.s.dispatched < r.s.ordered : orderFilter === "Done" ? r.s.dispatched >= r.s.ordered : true
  );
  const shownShips = d.shipments.filter((s) =>
    shipFilter === "Active" ? s.stage !== "Delivered" : shipFilter === "Delivered" ? s.stage === "Delivered" : true
  );

  return (
    <div className="dp">
      <PageHeader icon={Truck} title="Dispatch and Distribution" description="Release finished goods, load the trucks, send them out and confirm delivery.">
        <div className="dp-actions">
          <button type="button" className="btn btn-ghost" onClick={askReset}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setModal({ type: "release", soId: "" })}>
            <PackageCheck size={15} />
            Release goods
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setModal({ type: "plan", soId: "" })}>
            <Plus size={16} />
            Plan shipment
          </button>
        </div>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={Boxes} tone="green" value={num(readyUnits)} label="Ready To Ship" help="Units that QC released and that are not in a shipment yet." />
        <StatCard icon={PackageCheck} tone="purple" value={inBays} label="In Loading Bays" help="Shipments that are picked or packed and waiting to leave." />
        <StatCard icon={Truck} tone="amber" value={onRoad.length} label="On The Road" help={`Shipments that have left and are not delivered yet. ${lateCount} are late.`} />
        <StatCard icon={Clock} tone="blue" value={num(notReady)} label="Not Ready Yet" help="Units on open sales orders that have not been released by QC." />
      </div>

      <ol className="dp-flow" aria-label="Dispatch steps">
        {flow.map((f, i) => (
          <li key={f}>
            <span>{i + 1}</span>
            {f}
          </li>
        ))}
      </ol>

      <Panel title="Loading bays" subtitle={`${inBays} of ${bays.length} bays in use`} help="Each square is a carton. Violet means picked, green means packed and ready. A bay is freed when its shipment is dispatched.">
        <div className="dp-bays">
          {bays.map((b) => {
            const ship = d.shipments.find((s) => s.bay === b && (s.stage === "Picked" || s.stage === "Packed"));
            return <TruckBay key={b} bay={b} ship={ship || null} onOpen={() => ship && setOpenId(ship.id)} />;
          })}
        </div>
      </Panel>

      <div className="dp-main">
        <Panel title="Orders to ship" subtitle="Where the units of each order are right now" help="Green is dispatched, blue is in a shipment, yellow is ready to plan, grey is not released yet.">
          <div className="dp-chips">
            {["To ship", "Done", "All"].map((f) => (
              <button key={f} type="button" className={`dp-chip ${orderFilter === f ? "on" : ""}`} onClick={() => setOrderFilter(f)}>
                {f}
              </button>
            ))}
          </div>

          {shownRows.length === 0 ? (
            <div className="dp-empty"><p>No orders here.</p></div>
          ) : (
            <div className="dp-orders">
              {shownRows.map((r) => (
                <article key={r.o.id} className="dp-order">
                  <div className="dp-order-head">
                    <div>
                      <b className="mono">{r.o.id}</b>
                      <strong>{r.o.customer}</strong>
                      <span>{r.o.product}</span>
                    </div>
                    <div className="dp-need">
                      <small>Needed by</small>
                      <b>{fmtShort(parseShortDate(r.o.delivery))}</b>
                    </div>
                  </div>

                  <StackBar sum={r.s} />

                  {r.holds.length > 0 && (
                    <p className="dp-hold">
                      <ShieldAlert size={14} />
                      QC hold: {r.holds.map((n) => n.id).join(", ")} is open on {r.o.job}. These goods cannot be released yet.
                    </p>
                  )}

                  <div className="dp-order-btns">
                    {r.s.pending > 0 && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModal({ type: "release", soId: r.o.id })}>
                        <PackageCheck size={14} />
                        Release goods
                      </button>
                    )}
                    {r.s.available > 0 && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ type: "plan", soId: r.o.id })}>
                        <Send size={14} />
                        Plan shipment
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </Panel>

        <div className="dp-col">
          <Panel title="On the road" subtitle={onRoad.length === 0 ? "No truck is out" : `${onRoad.length} shipment${onRoad.length > 1 ? "s" : ""}, ${lateCount} late`} help="The truck moves along the road as time passes. It turns red if the expected delivery date has passed.">
            {onRoad.length === 0 ? (
              <p className="dp-note">Nothing is on the road right now.</p>
            ) : (
              <ul className="dp-road">
                {onRoad.map((s) => {
                  const late = routeProgress(s, now).late;
                  return (
                    <li key={s.id}>
                      <div className="dp-road-top">
                        <span>
                          <b className="mono">{s.id}</b>
                          <strong>{s.customer}</strong>
                        </span>
                        <span className={`badge badge-${late ? "red" : "blue"}`}>{late ? "Late" : `ETA ${fmtShort(s.expectedDate)}`}</span>
                      </div>
                      <RouteBar ship={s} now={now} />
                      <div className="dp-road-btns">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openStep("deliver", s)}>
                          Record delivery
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpenId(s.id)}>
                          Open
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="Shipments" subtitle={`${shownShips.length} shown`} help="Every shipment, with its step. Click one to see its steps, challan and history.">
            <div className="dp-chips">
              {["Active", "Delivered", "All"].map((f) => (
                <button key={f} type="button" className={`dp-chip ${shipFilter === f ? "on" : ""}`} onClick={() => setShipFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
            {shownShips.length === 0 ? (
              <div className="dp-empty"><p>No shipments here.</p></div>
            ) : (
              <div className="dp-ships">
                {shownShips.map((s) => {
                  const si = shipStages.indexOf(s.stage);
                  return (
                    <button type="button" key={s.id} className="dp-ship" onClick={() => setOpenId(s.id)}>
                      <span className={`dp-sbar grad-${stageTone[s.stage]}`} />
                      <span className="dp-smain">
                        <b className="mono">{s.id}</b>
                        <strong>{s.customer}</strong>
                        <em>{num(s.qty)} units to {s.destination}</em>
                      </span>
                      <span className="dp-dots" aria-label={`Step: ${s.stage}`}>
                        {shipStages.map((st, i) => (
                          <i key={st} className={i <= si ? `grad-${stageTone[st]}` : ""} title={st} />
                        ))}
                        <b>{s.stage}</b>
                      </span>
                      <span className={`badge badge-${prioBadge[s.priority] || "blue"}`}>{s.priority}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>
      </div>

      <ShipmentDrawer ship={openShip} api={api} onClose={() => setOpenId(null)} />
      <ChallanModal ship={challanShip} onClose={() => setChallanId(null)} />

      <ReleaseModal form={at("release")} rows={rows} onSubmit={saveRelease} onClose={closeModal} />
      <PlanModal form={at("plan")} rows={rows} onSubmit={savePlan} onClose={closeModal} />
      <StepModal stepKey={m.step} shipId={m.id} cfg={stepCfg} onSubmit={doStep} onClose={closeModal} />
      <EditModal form={at("edit")} onSubmit={saveEdit} onClose={closeModal} />
      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}