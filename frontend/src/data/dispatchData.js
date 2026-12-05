import { addDays, todayISO } from "../utils/dates";

/* ---------- Lists (blueprint Module 18) ---------- */
// Step 2 to 6 of the blueprint: plan, pick, pack, dispatch, deliver
export const stages = ["Planned", "Picking", "Packing", "In transit", "Delivered"];
export const stageTone = { Planned: "blue", Picking: "violet", Packing: "orange", "In transit": "teal", Delivered: "green" };
export const stageColor = { Planned: "#4d8dff", Picking: "#818cf8", Packing: "#fb923c", "In transit": "#2dd4bf", Delivered: "#4ade80" };

export const transporters = ["VRL Logistics", "Gati", "Local tempo", "Customer pickup"];
export const pickers = ["Storekeeper 1", "Storekeeper 2", "Dispatch Manager"];

// The label of the button that moves a shipment to the next stage
export const nextLabel = { Planned: "Start picking", Picking: "Picking done", Packing: "Dispatch now", "In transit": "Confirm delivery" };

/* ---------- Numbers for one sales order ---------- */
const sumQty = (list, test) => list.filter(test).reduce((s, x) => s + Number(x.qty), 0);

// ready  = good quantity released by QC so far (it includes what already left)
// sent   = on a truck or delivered
// moving = planned, being picked or being packed
export function orderFigures(order, shipments) {
  const mine = shipments.filter((x) => x.orderId === order.id);
  const sent = sumQty(mine, (x) => x.stage === "In transit" || x.stage === "Delivered");
  const moving = sumQty(mine, (x) => x.stage === "Planned" || x.stage === "Picking" || x.stage === "Packing");
  const plannable = Math.max(0, order.ready - sent - moving);
  const notReady = Math.max(0, order.ordered - order.ready);
  return { sent, moving, plannable, notReady, pending: Math.max(0, order.ordered - sent - moving) };
}

export const fmtQty = (n, unit) => `${Number(n || 0).toLocaleString("en-IN")} ${unit}`;

// Of the shipments that arrived, how many arrived by the order's due date
export function onTimeRate(shipments, orders) {
  const done = shipments.filter((x) => x.stage === "Delivered");
  if (done.length === 0) return null;
  const ok = done.filter((x) => {
    const o = orders.find((q) => q.id === x.orderId);
    return o && x.deliveredOn <= o.due;
  }).length;
  return Math.round((ok / done.length) * 100);
}

const nextNo = (list, prefix) => {
  const max = list.reduce((hi, x) => {
    const n = parseInt(String(x.id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);
  return `${prefix}-2026-${String(max + 1).padStart(4, "0")}`;
};
export const nextShipmentId = (list) => nextNo(list, "DSP");
export const nextChallanNo = (list) => nextNo(list.filter((x) => x.challanNo).map((x) => ({ id: x.challanNo })), "DC");

/* ---------- Starting data ---------- */
export function seedDispatch() {
  const t = todayISO();
  const r = (n) => addDays(t, n);
  const at = (d, h = 0) => Date.now() - d * 86400000 - h * 3600000;

  const orders = [
    { id: "SO-2026-0102", customer: "ABC Foods", product: "Snack pouch, 8 colour (PRD-000125)", unit: "pcs", ordered: 100000, ready: 60000, due: r(9), city: "Hyderabad", address: "Plot 14, Industrial Area, Hyderabad 500032", priority: "High" },
    { id: "SO-2026-0098", customer: "XYZ Snacks", product: "Namkeen pouch 200 g", unit: "pcs", ordered: 50000, ready: 50000, due: r(2), city: "Bengaluru", address: "14 Peenya 2nd Stage, Bengaluru 560058", priority: "Urgent" },
    { id: "SO-2026-0091", customer: "Sri Foods", product: "Laminated roll, PET + PE", unit: "kg", ordered: 4000, ready: 4000, due: r(5), city: "Chennai", address: "Survey 77, Ambattur Estate, Chennai 600058", priority: "Normal" },
    { id: "SO-2026-0087", customer: "Green Valley Retail", product: "Pulses pouch 1 kg", unit: "pcs", ordered: 30000, ready: 12000, due: r(14), city: "Vijayawada", address: "D-21 Autonagar, Vijayawada 520007", priority: "Normal" },
  ];

  const tl = (...rows) => rows.map(([stage, d, h, note], i) => ({ id: `t${i}${d}${h}`, stage, at: at(d, h), note: note || "" }));

  const shipments = [
    {
      id: "DSP-2026-0004", orderId: "SO-2026-0098", qty: 20000, stage: "Planned", transporter: "Gati", plannedFor: r(1),
      pickedBy: "", batch: "", cartons: 0, weightKg: 0, vehicle: "", driver: "", freight: 0, invoiceNo: "", challanNo: "",
      etaDate: "", receivedBy: "", shortQty: 0, deliveredOn: "",
      timeline: tl(["Planned", 0, 2, "Planned for Gati"]),
    },
    {
      id: "DSP-2026-0003", orderId: "SO-2026-0091", qty: 2000, stage: "Packing", transporter: "VRL Logistics", plannedFor: r(1),
      pickedBy: "Storekeeper 1", batch: "FG-00488", cartons: 0, weightKg: 0, vehicle: "", driver: "", freight: 0, invoiceNo: "", challanNo: "",
      etaDate: "", receivedBy: "", shortQty: 0, deliveredOn: "",
      timeline: tl(["Planned", 1, 6, "Planned for VRL Logistics"], ["Picking", 1, 2, "Picked by Storekeeper 1"], ["Packing", 0, 3, "Batch FG-00488"]),
    },
    {
      id: "DSP-2026-0002", orderId: "SO-2026-0102", qty: 20000, stage: "In transit", transporter: "VRL Logistics", plannedFor: r(-2),
      pickedBy: "Storekeeper 2", batch: "FG-00471", cartons: 40, weightKg: 610, vehicle: "TS 09 UB 4417", driver: "Ramesh", freight: 18500, invoiceNo: "INV-2026-0233", challanNo: "DC-2026-0002",
      etaDate: r(1), receivedBy: "", shortQty: 0, deliveredOn: "",
      timeline: tl(["Planned", 3, 4, "Planned for VRL Logistics"], ["Picking", 2, 8, "Picked by Storekeeper 2"], ["Packing", 2, 3, "Batch FG-00471, 40 cartons"], ["In transit", 1, 4, "Challan DC-2026-0002, vehicle TS 09 UB 4417"]),
    },
    {
      id: "DSP-2026-0001", orderId: "SO-2026-0087", qty: 8000, stage: "Delivered", transporter: "Local tempo", plannedFor: r(-8),
      pickedBy: "Storekeeper 1", batch: "FG-00452", cartons: 16, weightKg: 260, vehicle: "AP 39 TX 2208", driver: "Suresh", freight: 4200, invoiceNo: "INV-2026-0221", challanNo: "DC-2026-0001",
      etaDate: r(-5), receivedBy: "Store in-charge, Green Valley", shortQty: 120, deliveredOn: r(-5),
      timeline: tl(["Planned", 9, 3, "Planned for Local tempo"], ["Picking", 8, 8, "Picked by Storekeeper 1"], ["Packing", 8, 3, "Batch FG-00452, 16 cartons"], ["In transit", 7, 6, "Challan DC-2026-0001, vehicle AP 39 TX 2208"], ["Delivered", 5, 2, "Received by Store in-charge. 120 pcs short"]),
    },
  ];

  return { orders, shipments };
}