import { addDays, todayISO, diffDays } from "../utils/dates";

/* ---------- Lists used by the forms (blueprint Module 16) ---------- */
export const equipmentTypes = [
  "Fire hood",
  "Fire extinguisher",
  "Fire alarm or detector",
  "Emergency exit light",
  "First aid",
  "Eye wash or shower",
  "Gas leak detector",
  "Other",
];
export const conditions = ["Good", "Needs repair", "Failed", "Out of service"];
export const responsibles = ["Safety Officer", "Plant Head", "Maintenance Manager", "Stores Manager"];
export const caseKinds = ["Incident", "Near miss", "Inspection finding"];
export const severities = ["Low", "Medium", "High", "Critical"];
export const sevBadge = { Low: "blue", Medium: "amber", High: "red", Critical: "red" };
export const people = ["Mahesh", "Kiran", "Anil", "Maintenance Manager", "Safety Officer"];
export const verifiers = ["Safety Officer", "Plant Head", "Production Manager"];

// Inspection -> Finding -> Assigned person -> Completion -> Verification -> Closure
export const caseStages = ["Reported", "Assigned", "Completed", "Verified", "Closed"];
export const stageTone = { Reported: "rose", Assigned: "orange", Completed: "blue", Verified: "violet", Closed: "green" };

/* ---------- Small rules ---------- */
export const nextDate = (last, everyDays) => addDays(last, Number(everyDays));

// How far away a due date is, with a label and a colour
export function dueInfo(last, everyDays) {
  const date = nextDate(last, everyDays);
  const days = diffDays(date, todayISO());
  if (days < 0) return { date, days, label: `Overdue ${-days}d`, tone: "red" };
  if (days === 0) return { date, days, label: "Due today", tone: "amber" };
  if (days <= 7) return { date, days, label: `Due in ${days}d`, tone: "amber" };
  return { date, days, label: `Due in ${days}d`, tone: "green" };
}

export function equipStatus(e) {
  if (e.condition === "Failed" || e.condition === "Out of service") return { label: "Unavailable", tone: "red" };
  if (e.expiry && e.expiry < todayISO()) return { label: "Expired", tone: "red" };
  const d = dueInfo(e.lastInspection, e.everyDays);
  if (d.days <= 7) return { label: d.label, tone: d.tone };
  if (e.condition === "Needs repair") return { label: "Needs repair", tone: "amber" };
  return { label: "OK", tone: "green" };
}

const nextNo = (list, prefix, pad, year) => {
  const max = list.reduce((hi, x) => {
    const n = parseInt(String(x.id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);
  return `${prefix}${year ? "2026-" : ""}${String(max + 1).padStart(pad, "0")}`;
};
export const nextEquipId = (list) => nextNo(list, "SE-", 3, false);
export const nextCaseId = (list) => nextNo(list, "SC-", 4, true);

export const caseOpen = (c) => c.stage !== "Closed";
export const caseOverdue = (c) => caseOpen(c) && c.dueDate && c.dueDate < todayISO() && c.stage === "Assigned";

/* ---------- Starting data ---------- */
export function seedSafety() {
  const t = todayISO();
  const r = (n) => addDays(t, n);
  const at = (d) => Date.now() - d * 86400000;

  const eq = (n, name, type, location, maker, serial, responsible, everyDays, last, expiry, condition) => ({
    id: `SE-${String(n).padStart(3, "0")}`,
    name, type, location, maker, serial, responsible, everyDays,
    lastInspection: r(last), expiry: expiry === null ? "" : r(expiry), condition,
  });

  const equipment = [
    eq(1, "Fire hood, Printing 01", "Fire hood", "Printing hall", "To be confirmed", "FH-2201", "Safety Officer", 30, -12, null, "Good"),
    eq(2, "Fire hood, Laminator 01", "Fire hood", "Lamination hall", "To be confirmed", "FH-2202", "Safety Officer", 30, -34, null, "Needs repair"),
    eq(3, "Fire extinguisher ABC, Ink store", "Fire extinguisher", "Ink store", "Safeguard", "FE-5510", "Stores Manager", 90, -40, 120, "Good"),
    eq(4, "Fire extinguisher CO2, Electrical room", "Fire extinguisher", "Electrical room", "Safeguard", "FE-5522", "Maintenance Manager", 90, -50, -10, "Good"),
    eq(5, "Emergency exit light, Main gate", "Emergency exit light", "Main gate", "Philips", "EL-0931", "Safety Officer", 60, -20, null, "Good"),
    eq(6, "First aid box, Pouching hall", "First aid", "Pouching hall", "Local", "FA-0102", "Safety Officer", 30, -28, 25, "Good"),
    eq(7, "Eye wash station, Ink store", "Eye wash or shower", "Ink store", "Haws", "EW-0044", "Stores Manager", 30, -45, null, "Failed"),
    eq(8, "Gas leak detector, Gas store", "Gas leak detector", "Gas store", "Honeywell", "GD-7781", "Maintenance Manager", 60, -15, 200, "Good"),
  ];

  const cs = (n, kind, title, location, severity, by, equipmentId, stage, extra = {}) => ({
    id: `SC-2026-${String(n).padStart(4, "0")}`,
    kind, title, location, severity, reportedBy: by, equipmentId,
    date: r(extra.ago ? -extra.ago : 0),
    stage,
    assignedTo: extra.assignedTo || "", action: extra.action || "", dueDate: extra.dueDate || "",
    completion: extra.completion || "", verifiedBy: extra.verifiedBy || "",
    history: [{ id: `h${n}`, at: at(extra.ago || 0), text: `${kind} reported by ${by}` }],
  });

  const cases = [
    cs(1, "Near miss", "Forklift nearly hit a worker at the slitter aisle", "Slitter aisle", "High", "Mahesh", "", "Reported", { ago: 0 }),
    cs(2, "Inspection finding", "Filter on the fire hood is clogged with solvent residue", "Lamination hall", "High", "Safety Officer", "SE-002", "Assigned", { ago: 4, assignedTo: "Maintenance Manager", action: "Replace the filter and test the hood", dueDate: r(2) }),
    cs(3, "Incident", "Small solvent spill near the printing machine", "Printing hall", "Medium", "Ravi", "", "Completed", { ago: 6, assignedTo: "Kiran", action: "Clean up and put spill kit in place", dueDate: r(-3), completion: "Spill cleaned. Spill kit placed beside Printing 01." }),
    cs(4, "Inspection finding", "Exit sign not lit at the back door", "Back door", "Medium", "Safety Officer", "", "Closed", { ago: 20, assignedTo: "Anil", action: "Replace the lamp", dueDate: r(-15), completion: "Lamp replaced", verifiedBy: "Safety Officer" }),
  ];

  const dr = (n, title, kind, everyDays, last) => ({ id: `ST-${String(n).padStart(3, "0")}`, title, kind, everyDays, lastDone: r(last) });
  const drills = [
    dr(1, "Fire safety training", "Training", 365, -300),
    dr(2, "Emergency evacuation drill", "Drill", 180, -200),
    dr(3, "PPE usage training", "Training", 365, -100),
    dr(4, "First aid training", "Training", 365, -355),
    dr(5, "Solvent spill drill", "Drill", 90, -60),
  ];

  const ppe = [
    { id: "PPE-1", item: "Safety shoes (pairs)", stock: 40, min: 20 },
    { id: "PPE-2", item: "Hand gloves (pairs)", stock: 120, min: 100 },
    { id: "PPE-3", item: "Ear plugs (pairs)", stock: 8, min: 50 },
    { id: "PPE-4", item: "Face masks", stock: 300, min: 150 },
    { id: "PPE-5", item: "Safety goggles", stock: 25, min: 20 },
    { id: "PPE-6", item: "Aprons", stock: 18, min: 10 },
  ];

  return { equipment, cases, drills, ppe };
}