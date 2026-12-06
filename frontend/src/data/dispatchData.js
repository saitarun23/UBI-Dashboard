import { addDays, todayISO } from "../utils/dates";

export const transporters = ["VRL Logistics", "Sri Balaji Transport", "Gati Express", "Own vehicle"];
export const bays = ["Bay 1", "Bay 2", "Bay 3", "Bay 4"];
export const fgLocations = ["FG-A1-01", "FG-A1-02", "FG-B1-01", "FG-B1-02"];
export const releasers = ["QC Manager", "Production Manager", "Plant Head"];
export const priorities = ["Urgent", "High", "Normal"];
export const prioBadge = { Urgent: "red", High: "amber", Normal: "blue" };
export const shipStages = ["Planned", "Picked", "Packed", "Dispatched", "Delivered"];
export const stageTone = { Planned: "blue", Picked: "violet", Packed: "yellow", Dispatched: "orange", Delivered: "green" };
export const DEFAULT_PER_CARTON = 1000;

const sum = (list, fn) => list.reduce((s, x) => s + Number(fn(x) || 0), 0);
const pad4 = (n) => String(n).padStart(4, "0");
const maxOf = (values) =>
  values.reduce((hi, v) => {
    const n = parseInt(String(v).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);

export const cartonsFor = (qty, perCarton) =>
  Math.max(1, Math.ceil(Number(qty) / Math.max(1, Number(perCarton) || DEFAULT_PER_CARTON)));

export const nextDspId = (list) => `DSP-2026-${pad4(maxOf(list.map((s) => s.id)) + 1)}`;
export const nextChallanNo = (list) =>
  `DC-2026-${pad4(maxOf(list.map((s) => s.challanNo).filter(Boolean)) + 1)}`;

// How much of one sales order is where
export function orderSummary(order, ready, shipments) {
  const mine = shipments.filter((s) => s.soId === order.id);
  const ordered = Number(order.qty);
  const released = Math.min(ordered, Number(ready[order.id] || 0));
  const dispatched = sum(mine.filter((s) => s.stage === "Dispatched" || s.stage === "Delivered"), (s) => s.qty);
  const planned = sum(mine.filter((s) => ["Planned", "Picked", "Packed"].includes(s.stage)), (s) => s.qty);
  const available = Math.max(0, released - dispatched - planned);
  const pending = Math.max(0, ordered - released);
  return { ordered, released, dispatched, planned, available, pending };
}

// How far along the road a shipment is, by time
export function routeProgress(s, now) {
  const start = s.dispatchedAt;
  const end = new Date(`${s.expectedDate}T18:00:00`).getTime();
  if (!start || !end || Number.isNaN(end) || end <= start) return { pct: 50, late: false };
  const pct = Math.min(100, Math.max(0, Math.round(((now - start) / (end - start)) * 100)));
  return { pct, late: now > end };
}

export const blankShipment = () => ({
  id: "", soId: "", customer: "", product: "", qty: 0, perCarton: DEFAULT_PER_CARTON, cartons: 0, weightKg: 0,
  destination: "", transporter: "", priority: "Normal", expectedDate: "", freight: 0, stage: "Planned", createdAt: 0,
  bay: "", batch: "", location: "", packingList: "", packedBy: "",
  challanNo: "", invoiceNo: "", driver: "", vehicle: "", dispatchedAt: 0,
  deliveredAt: 0, receivedBy: "", deliveredQty: 0, discrepancy: 0, podRef: "", remarks: "", history: [],
});

/* ---------- Starting data (dates are relative to today) ---------- */
export function seedDispatch() {
  const now = Date.now();
  const H = 3600000;
  const rel = (n) => addDays(todayISO(), n);
  const hist = (list) => list.map(([h, text], i) => ({ id: `h${i}-${h}`, at: now - h * H, text }));
  const sh = (o) => ({ ...blankShipment(), ...o });

  const shipments = [
    sh({
      id: "DSP-2026-0003", soId: "SO-2026-0104", customer: "Green Valley Pickles", product: "Pickle Pouch 200g",
      qty: 50000, perCarton: 500, cartons: 100, destination: "Guntur", transporter: "Sri Balaji Transport",
      priority: "High", expectedDate: rel(2), freight: 6500, stage: "Packed", createdAt: now - 30 * H,
      bay: "Bay 2", batch: "FG-00502", location: "FG-A1-02", weightKg: 420, packingList: "PL-2026-0003", packedBy: "Sunitha",
      history: hist([[1, "Packed. Packing list PL-2026-0003"], [5, "Picked from FG-A1-02 into Bay 2"], [30, "Shipment planned: 50,000 units to Guntur"]]),
    }),
    sh({
      id: "DSP-2026-0002", soId: "SO-2026-0094", customer: "ABC Foods", product: "Snack Pouch 100x180",
      qty: 30000, perCarton: 1000, cartons: 30, destination: "Hyderabad", transporter: "VRL Logistics",
      priority: "Normal", expectedDate: rel(1), freight: 4200, stage: "Dispatched", createdAt: now - 60 * H,
      batch: "FG-00488", location: "FG-A1-01", weightKg: 260, packingList: "PL-2026-0002", packedBy: "Sunitha",
      challanNo: "DC-2026-0002", invoiceNo: "INV-103", driver: "Ramu", vehicle: "AP 39 TX 4821", dispatchedAt: now - 26 * H,
      history: hist([[26, "Dispatched. Delivery challan DC-2026-0002"], [30, "Packed. Packing list PL-2026-0002"], [40, "Picked from FG-A1-01"], [60, "Shipment planned: 30,000 units to Hyderabad"]]),
    }),
    sh({
      id: "DSP-2026-0001", soId: "SO-2026-0094", customer: "ABC Foods", product: "Snack Pouch 100x180",
      qty: 50000, perCarton: 1000, cartons: 50, destination: "Hyderabad", transporter: "VRL Logistics",
      priority: "Normal", expectedDate: rel(-6), freight: 5800, stage: "Delivered", createdAt: now - 12 * 24 * H,
      batch: "FG-00480", location: "FG-A1-01", weightKg: 430, packingList: "PL-2026-0001", packedBy: "Sunitha",
      challanNo: "DC-2026-0001", invoiceNo: "INV-101", driver: "Suresh", vehicle: "AP 28 TZ 1190", dispatchedAt: now - 8 * 24 * H,
      deliveredAt: now - 6 * 24 * H, receivedBy: "Ramesh Kumar", deliveredQty: 50000, discrepancy: 0, podRef: "Signed challan",
      history: hist([[6 * 24, "Delivered. 50,000 units received by Ramesh Kumar"], [8 * 24, "Dispatched. Delivery challan DC-2026-0001"], [9 * 24, "Packed. Packing list PL-2026-0001"], [12 * 24, "Shipment planned: 50,000 units to Hyderabad"]]),
    }),
  ];

  const ready = { "SO-2026-0094": 80000, "SO-2026-0102": 60000, "SO-2026-0104": 50000 };

  const releases = [
    { id: "R1", at: now - 30 * H, soId: "SO-2026-0104", qty: 50000, by: "QC Manager", qcRef: "INS-0009" },
    { id: "R2", at: now - 4 * H, soId: "SO-2026-0102", qty: 60000, by: "QC Manager", qcRef: "" },
    { id: "R3", at: now - 12 * 24 * H, soId: "SO-2026-0094", qty: 80000, by: "Production Manager", qcRef: "INS-0009" },
  ];

  return { ready, shipments, releases };
}