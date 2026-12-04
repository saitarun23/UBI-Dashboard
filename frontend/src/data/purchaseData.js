import { addDays, todayISO, diffDays, fmtShort } from "../utils/dates";

export const padNo = (n, w) => String(n).padStart(w, "0");

const maxNo = (ids) =>
  ids.reduce((hi, id) => {
    const n = parseInt(String(id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);

export const nextPrId = (reqs) => `PR-2026-${padNo(maxNo(reqs.map((r) => r.id)) + 1, 4)}`;
export const nextSupplierId = (list) => `SUP-${padNo(maxNo(list.map((s) => s.id)) + 1, 3)}`;

const fmtQ = (n) => Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export const stages = ["Request", "Quotes", "Approval", "Delivery", "Invoice", "Paid"];
export const stageTone = {
  Request: "blue",
  Quotes: "violet",
  Approval: "yellow",
  Delivery: "orange",
  Invoice: "teal",
  Paid: "green",
};
export const stageIndex = (s) => stages.indexOf(s);

export const reasons = [
  "Stock below reorder level",
  "Needed for a production job",
  "Maintenance spare or service",
  "Department request",
  "New machine or service",
];
export const departments = ["Stores", "Production", "Maintenance", "Quality", "Admin"];
export const priorities = ["Urgent", "High", "Normal"];
export const payModes = ["NEFT", "RTGS", "Cheque", "UPI"];
export const unitOptions = ["kg", "nos", "m", "ltr", "job"];
export const OTHER_ITEM = "Other (not in the stock list)";

/* ---------- Approval rules (example limits: confirm with the company) ---------- */
export const approvalLimits = { manager: 50000, finance: 200000 };
export const approvalRoles = ["Purchase Manager", "Finance", "Management"];

export function approvalLevels(total) {
  if (total <= approvalLimits.manager) return approvalRoles.slice(0, 1);
  if (total <= approvalLimits.finance) return approvalRoles.slice(0, 2);
  return approvalRoles;
}

export const freshChain = (total) =>
  approvalLevels(total).map((role) => ({ role, status: "Pending", at: 0, note: "" }));

/* ---------- Money ---------- */
export function totalsFor(qty, rate, taxPct, freight) {
  const sub = Number(qty) * Number(rate);
  const tax = (sub * (Number(taxPct) || 0)) / 100;
  const fr = Number(freight) || 0;
  return { sub, tax, freight: fr, total: sub + tax + fr };
}
export const quoteTotals = (qty, q) => totalsFor(qty, q.rate, q.taxPct, q.freight);
export const poTotals = (po) => totalsFor(po.qty, po.rate, po.taxPct, po.freight);

export const receivedQty = (r) => (r.receipts || []).reduce((s, x) => s + Number(x.qty || 0), 0);

export function caseValue(r) {
  if (r.po) return poTotals(r.po).total;
  const quotes = r.quotes || [];
  const chosen = quotes.find((q) => q.id === r.selectedQuoteId);
  if (chosen) return quoteTotals(r.qty, chosen).total;
  if (quotes.length) return Math.min(...quotes.map((q) => quoteTotals(r.qty, q).total));
  return Number(r.qty) * Number(r.estRate || 0);
}
export const valueIsEstimate = (r) => !r.po && (r.quotes || []).length === 0;

/* ---------- 3-way match: order, goods received, invoice ---------- */
export function expectedPayable(r) {
  if (!r.po) return 0;
  const rec = receivedQty(r);
  return rec > 0 ? totalsFor(rec, r.po.rate, r.po.taxPct, r.po.freight).total : 0;
}

export function matchCheck(r) {
  if (!r.po || !r.invoice) return null;
  const received = receivedQty(r);
  const expected = expectedPayable(r);
  const diff = Math.round((Number(r.invoice.amount) - expected) * 100) / 100;
  const tolerance = Math.max(expected * 0.01, 100);
  return { received, expected, diff, ok: received > 0 && Math.abs(diff) <= tolerance };
}

export const invoiceDue = (r) =>
  r.invoice && r.po ? addDays(r.invoice.date, Number(r.po.paymentDays || 0)) : "";

export const isLate = (r) =>
  r.stage === "Delivery" &&
  Boolean(r.po) &&
  r.po.deliveryDate < todayISO() &&
  receivedQty(r) < Number(r.po.qty);

export function statusText(r) {
  const quotes = (r.quotes || []).length;
  switch (r.stage) {
    case "Request":
      return "New. Not sent to suppliers yet";
    case "Quotes":
      if (quotes === 0) return "Waiting for quotes";
      return r.selectedQuoteId
        ? `${quotes} quote${quotes > 1 ? "s" : ""}, one selected`
        : `${quotes} quote${quotes > 1 ? "s" : ""} to compare`;
    case "Approval": {
      const next = (r.approval || []).find((a) => a.status === "Pending");
      return next ? `Waiting for ${next.role}` : "Approved. Ready to send";
    }
    case "Delivery":
      return `${fmtQ(receivedQty(r))} of ${fmtQ(r.po ? r.po.qty : 0)} ${r.uom} received`;
    case "Invoice":
      return r.invoice ? `Invoice due ${fmtShort(invoiceDue(r))}` : "Invoice not entered yet";
    default:
      return r.payment ? `Paid on ${fmtShort(r.payment.paidOn)}` : "Paid";
  }
}

/* ---------- Supplier performance ---------- */
export function supplierStats(name, requests) {
  const placed = requests.filter(
    (r) => r.po && r.po.supplier === name && ["Delivery", "Invoice", "Paid"].includes(r.stage)
  );
  const spend = placed.reduce((s, r) => s + poTotals(r.po).total, 0);
  const finished = placed.filter(
    (r) => ["Invoice", "Paid"].includes(r.stage) && (r.receipts || []).length > 0
  );
  const onTime = finished.filter((r) => {
    const last = r.receipts.map((x) => x.date).sort().slice(-1)[0];
    return last <= r.po.deliveryDate;
  }).length;
  const quotes = requests.reduce(
    (s, r) => s + (r.quotes || []).filter((q) => q.supplier === name).length,
    0
  );
  return {
    orders: placed.length,
    spend,
    deliveries: finished.length,
    onTimePct: finished.length ? Math.round((onTime / finished.length) * 100) : null,
    quotes,
  };
}

export function blankRequest(rows) {
  return {
    id: nextPrId(rows),
    itemId: "",
    name: "",
    uom: "kg",
    qty: 0,
    estRate: 0,
    reason: reasons[0],
    department: "Stores",
    requestedBy: "",
    neededBy: addDays(todayISO(), 14),
    jobId: "",
    priority: "Normal",
    stage: "Request",
    createdAt: Date.now(),
    quotes: [],
    selectedQuoteId: "",
    po: null,
    approval: [],
    receipts: [],
    invoice: null,
    payment: null,
    history: [],
  };
}

/* ---------- Starting data (dates are relative to today) ---------- */
export function seedPurchase() {
  const now = Date.now();
  const H = 3600000;
  const d = (n) => addDays(todayISO(), n);
  const hist = (list) => list.map(([hoursAgo, text], i) => ({ id: `h${i}-${hoursAgo}`, at: now - hoursAgo * H, text }));

  const suppliers = [
    { id: "SUP-001", name: "Apex Films", contact: "Ramesh Gupta", phone: "98480 11001", city: "Hyderabad", supplies: "PET, BOPP and barrier films" },
    { id: "SUP-002", name: "Sri Polymers", contact: "Lakshmi Rao", phone: "98480 11002", city: "Vijayawada", supplies: "PE film and LDPE pellets" },
    { id: "SUP-003", name: "Mega Polyfilms", contact: "Anil Shah", phone: "98480 11003", city: "Chennai", supplies: "PET and PE films" },
    { id: "SUP-004", name: "Coastal Resins", contact: "Venkat Naidu", phone: "98480 11004", city: "Visakhapatnam", supplies: "Pellets and resins" },
    { id: "SUP-005", name: "Inkra Colours", contact: "Meena Iyer", phone: "98480 11005", city: "Hyderabad", supplies: "Printing inks and solvents" },
    { id: "SUP-006", name: "Bond Adhesives", contact: "Prakash Reddy", phone: "98480 11006", city: "Bengaluru", supplies: "Adhesives and hardeners" },
    { id: "SUP-007", name: "Pack Well Cartons", contact: "Suresh Babu", phone: "98480 11007", city: "Guntur", supplies: "Cartons and cores" },
    { id: "SUP-008", name: "Sunrise Packaging", contact: "Kavitha Devi", phone: "98480 11008", city: "Vijayawada", supplies: "Cartons and pallets" },
    { id: "SUP-009", name: "Spares Hub", contact: "Mohan Das", phone: "98480 11009", city: "Hyderabad", supplies: "Blades, bearings and spares" },
    { id: "SUP-010", name: "Print Care Services", contact: "Rajesh Kumar", phone: "98480 11010", city: "Hyderabad", supplies: "Machine servicing" },
  ];

  const base = {
    jobId: "", receipts: [], invoice: null, payment: null, po: null, approval: [], selectedQuoteId: "", quotes: [],
  };

  const requests = [
    {
      ...base,
      id: "PR-2026-0001", itemId: "MAT-001", name: "PET film 12 micron", uom: "kg", qty: 2000, estRate: 28,
      reason: reasons[0], department: "Stores", requestedBy: "Raju", neededBy: d(10), priority: "Urgent",
      stage: "Quotes", createdAt: now - 72 * H,
      quotes: [
        { id: "Q1", supplier: "Apex Films", rate: 28.5, deliveryDays: 5, creditDays: 30, taxPct: 18, freight: 2500, notes: "Price valid for 7 days" },
        { id: "Q2", supplier: "Sri Polymers", rate: 27.2, deliveryDays: 12, creditDays: 15, taxPct: 18, freight: 3000, notes: "" },
        { id: "Q3", supplier: "Mega Polyfilms", rate: 29.8, deliveryDays: 3, creditDays: 45, taxPct: 18, freight: 0, notes: "Free delivery" },
      ],
      history: hist([[24, "Quote added: Mega Polyfilms"], [26, "Quote added: Sri Polymers"], [30, "Quote added: Apex Films"], [48, "Sent to suppliers for quotes"], [72, "Request created: stock below reorder level"]]),
    },
    {
      ...base,
      id: "PR-2026-0002", itemId: "MAT-007", name: "Printing ink, mixed colours", uom: "kg", qty: 100, estRate: 505,
      reason: reasons[0], department: "Stores", requestedBy: "Raju", neededBy: d(14), priority: "High",
      stage: "Request", createdAt: now - 5 * H,
      history: hist([[5, "Request created: stock below reorder level"]]),
    },
    {
      ...base,
      id: "PR-2026-0003", itemId: "MAT-005", name: "LDPE pellets", uom: "kg", qty: 4000, estRate: 96,
      reason: reasons[1], department: "Production", requestedBy: "Kiran", neededBy: d(9), priority: "High",
      stage: "Approval", createdAt: now - 96 * H,
      quotes: [
        { id: "Q1", supplier: "Sri Polymers", rate: 96, deliveryDays: 5, creditDays: 30, taxPct: 18, freight: 0, notes: "" },
        { id: "Q2", supplier: "Coastal Resins", rate: 98.5, deliveryDays: 3, creditDays: 15, taxPct: 18, freight: 0, notes: "" },
      ],
      selectedQuoteId: "Q1",
      po: { id: "PO-2026-0318", date: d(-1), supplier: "Sri Polymers", qty: 4000, rate: 96, taxPct: 18, freight: 0, deliveryDate: d(5), paymentDays: 30, sentOn: "" },
      approval: [
        { role: "Purchase Manager", status: "Approved", at: now - 20 * H, note: "" },
        { role: "Finance", status: "Pending", at: 0, note: "" },
        { role: "Management", status: "Pending", at: 0, note: "" },
      ],
      history: hist([[20, "Purchase Manager approved PO-2026-0318"], [24, "PO-2026-0318 drafted for Sri Polymers, needs 3 approval(s)"], [30, "Selected quote from Sri Polymers"], [72, "Quote added: Coastal Resins"], [80, "Quote added: Sri Polymers"], [96, "Request created: needed for a production job"]]),
    },
    {
      ...base,
      id: "PR-2026-0004", itemId: "MAT-011", name: "Packing carton", uom: "nos", qty: 6000, estRate: 25,
      reason: reasons[1], department: "Production", requestedBy: "Sunitha", neededBy: d(-3), priority: "Normal",
      stage: "Delivery", createdAt: now - 14 * 24 * H,
      quotes: [
        { id: "Q1", supplier: "Pack Well Cartons", rate: 25, deliveryDays: 6, creditDays: 30, taxPct: 18, freight: 1800, notes: "" },
        { id: "Q2", supplier: "Sunrise Packaging", rate: 26.5, deliveryDays: 4, creditDays: 30, taxPct: 18, freight: 1500, notes: "" },
      ],
      selectedQuoteId: "Q1",
      po: { id: "PO-2026-0309", date: d(-9), supplier: "Pack Well Cartons", qty: 6000, rate: 25, taxPct: 18, freight: 1800, deliveryDate: d(-2), paymentDays: 30, sentOn: d(-8) },
      approval: [
        { role: "Purchase Manager", status: "Approved", at: now - 9 * 24 * H, note: "" },
        { role: "Finance", status: "Approved", at: now - 9 * 24 * H + H, note: "" },
      ],
      receipts: [{ id: "R1", ref: "GRN-2026-0004", date: d(-7), qty: 3000, rejected: 0, qc: "Accepted", batch: "PW-79" }],
      history: hist([[7 * 24, "Received 3,000 nos (GRN-2026-0004)"], [8 * 24, "PO-2026-0309 sent to Pack Well Cartons"], [9 * 24, "Finance approved PO-2026-0309"]]),
    },
    {
      ...base,
      id: "PR-2026-0005", itemId: "MAT-006", name: "Printing ink, white", uom: "kg", qty: 240, estRate: 380,
      reason: reasons[0], department: "Stores", requestedBy: "Raju", neededBy: d(-9), priority: "Normal",
      stage: "Invoice", createdAt: now - 20 * 24 * H,
      quotes: [{ id: "Q1", supplier: "Inkra Colours", rate: 380, deliveryDays: 6, creditDays: 30, taxPct: 18, freight: 1500, notes: "" }],
      selectedQuoteId: "Q1",
      po: { id: "PO-2026-0301", date: d(-18), supplier: "Inkra Colours", qty: 240, rate: 380, taxPct: 18, freight: 1500, deliveryDate: d(-8), paymentDays: 30, sentOn: d(-17) },
      approval: [
        { role: "Purchase Manager", status: "Approved", at: now - 18 * 24 * H, note: "" },
        { role: "Finance", status: "Approved", at: now - 18 * 24 * H + H, note: "" },
      ],
      receipts: [{ id: "R1", ref: "GRN-2026-0003", date: d(-10), qty: 240, rejected: 0, qc: "Accepted", batch: "IK-501" }],
      invoice: { no: "IK/2026/441", date: d(-9), amount: 109116 },
      history: hist([[9 * 24, "Invoice IK/2026/441 entered for ₹1,09,116"], [9.5 * 24, "Delivery finished"], [10 * 24, "Received 240 kg (GRN-2026-0003)"]]),
    },
    {
      ...base,
      id: "PR-2026-0006", itemId: "MAT-013", name: "Doctor blade", uom: "nos", qty: 22, estRate: 450,
      reason: reasons[2], department: "Maintenance", requestedBy: "Mahesh", neededBy: d(-45), priority: "Normal",
      stage: "Paid", createdAt: now - 60 * 24 * H,
      quotes: [{ id: "Q1", supplier: "Spares Hub", rate: 450, deliveryDays: 5, creditDays: 15, taxPct: 18, freight: 0, notes: "" }],
      selectedQuoteId: "Q1",
      po: { id: "PO-2026-0292", date: d(-50), supplier: "Spares Hub", qty: 22, rate: 450, taxPct: 18, freight: 0, deliveryDate: d(-38), paymentDays: 15, sentOn: d(-49) },
      approval: [{ role: "Purchase Manager", status: "Approved", at: now - 50 * 24 * H, note: "" }],
      receipts: [{ id: "R1", ref: "GRN-2026-0001", date: d(-40), qty: 22, rejected: 0, qc: "Accepted", batch: "SH-09" }],
      invoice: { no: "SH/118", date: d(-38), amount: 11682 },
      payment: { mode: "NEFT", ref: "UTR884412", paidOn: d(-25) },
      history: hist([[25 * 24, "Payment recorded: NEFT UTR884412"], [38 * 24, "Invoice SH/118 entered for ₹11,682"]]),
    },
    {
      ...base,
      id: "PR-2026-0007", itemId: "", name: "Annual servicing of Printing 01", uom: "job", qty: 1, estRate: 45000,
      reason: reasons[2], department: "Maintenance", requestedBy: "Mahesh", neededBy: d(21), priority: "Normal",
      stage: "Quotes", createdAt: now - 30 * H,
      quotes: [{ id: "Q1", supplier: "Print Care Services", rate: 42000, deliveryDays: 7, creditDays: 15, taxPct: 18, freight: 0, notes: "Two technicians, two days" }],
      history: hist([[10, "Quote added: Print Care Services"], [28, "Sent to suppliers for quotes"], [30, "Request created: maintenance spare or service"]]),
    },
  ];

  return { requests, suppliers, seq: { po: 318 } };
}