import { addDays, todayISO, diffDays } from "../utils/dates";
import { nextId } from "../utils/ids";

export const processes = [
  { name: "Extrusion", color: "indigo" },
  { name: "Printing", color: "blue" },
  { name: "Lamination", color: "teal" },
  { name: "Slitting", color: "orange" },
  { name: "Pouching", color: "pink" },
];
export const processColor = Object.fromEntries(processes.map((p) => [p.name, p.color]));

export const machines = [
  { id: "M-EX1", name: "Extruder 01", process: "Extrusion", status: "Running" },
  { id: "M-PR1", name: "Printing 01", process: "Printing", status: "Running" },
  { id: "M-PR2", name: "Printing 02", process: "Printing", status: "Idle" },
  { id: "M-LM1", name: "Laminator 01", process: "Lamination", status: "Running" },
  { id: "M-LM2", name: "Laminator 02", process: "Lamination", status: "Breakdown" },
  { id: "M-SL1", name: "Slitter 01", process: "Slitting", status: "Running" },
  { id: "M-PO1", name: "Pouching 01", process: "Pouching", status: "Running" },
  { id: "M-PO2", name: "Pouching 02", process: "Pouching", status: "Idle" },
];
export const machineByName = Object.fromEntries(machines.map((m) => [m.name, m]));

export const routePresets = {
  "Print, laminate, slit, pouch": ["Printing", "Lamination", "Slitting", "Pouching"],
  "Print, laminate, slit (roll)": ["Printing", "Lamination", "Slitting"],
  "Print and slit": ["Printing", "Slitting"],
  "Extrude, print, slit": ["Extrusion", "Printing", "Slitting"],
};
export const routeNames = Object.keys(routePresets);

export const priorities = ["Urgent", "High", "Normal"];
export const shifts = ["Shift A", "Shift B", "Shift C"];
export const materialStates = ["Ready", "Short", "Ordered"];
export const toolingStates = ["Ready", "Missing", "In making"];
export const jobStages = ["Unscheduled", "Scheduled", "Running", "Completed"];

// ---------- Rules ----------
export const slotEnd = (s) => addDays(s.start, Number(s.days) - 1);

export const jobFinish = (job) => {
  const ends = (job.slots || []).map(slotEnd).sort();
  return ends.length ? ends[ends.length - 1] : null;
};

// Days the planned finish is after the due date
export const jobDelay = (job) => {
  if (job.stage === "Completed") return 0;
  const finish = jobFinish(job);
  if (!finish) return 0;
  return Math.max(0, diffDays(finish, job.due));
};

// Route steps that do not have a machine booked yet
export const missingSteps = (job) =>
  (job.route || []).filter((p) => !(job.slots || []).some((s) => s.process === p));

// Reasons a job cannot be released to the shop floor
export const jobBlockers = (job) => {
  const list = [];
  if (job.material !== "Ready") list.push(`Material is ${String(job.material).toLowerCase()}`);
  if (job.tooling !== "Ready") list.push(`Cylinders are ${String(job.tooling).toLowerCase()}`);
  return list;
};

// Keep the stage in step with the bookings
export function syncStage(job) {
  const missing = missingSteps(job).length;
  const hasSlots = (job.slots || []).length > 0;
  if (job.stage === "Unscheduled" && hasSlots && missing === 0) return "Scheduled";
  if (job.stage === "Scheduled" && missing > 0) return "Unscheduled";
  return job.stage;
}

// Is the machine already booked for any of these days?
export function findClash(jobs, slot, ignoreId) {
  for (const job of jobs) {
    for (const s of job.slots || []) {
      if (s.id === ignoreId || s.machine !== slot.machine) continue;
      if (slot.start <= slotEnd(s) && s.start <= slotEnd(slot)) return { job, slot: s };
    }
  }
  return null;
}

export function blankJob(rows) {
  return {
    id: nextId(rows, "JOB-2026-", 4),
    customer: "",
    product: "",
    soId: "",
    qty: 0,
    due: addDays(todayISO(), 30),
    priority: "Normal",
    routeName: routeNames[0],
    route: routePresets[routeNames[0]],
    material: "Ready",
    tooling: "Ready",
    stage: "Unscheduled",
    slots: [],
  };
}

// ---------- Dummy jobs (dates are relative to today) ----------
const rel = (n) => addDays(todayISO(), n);

export const jobs = [
  {
    id: "JOB-2026-0142", customer: "ABC Foods", product: "Snack Pouch 180x250", soId: "SO-2026-0102",
    qty: 100000, due: rel(45), priority: "High", routeName: routeNames[0], route: routePresets[routeNames[0]],
    material: "Ready", tooling: "Ready", stage: "Running",
    slots: [
      { id: "s1", process: "Printing", machine: "Printing 01", start: rel(-2), days: 4, shift: "Shift A", operator: "Ravi" },
      { id: "s2", process: "Lamination", machine: "Laminator 01", start: rel(2), days: 3, shift: "Shift A", operator: "Kiran" },
      { id: "s3", process: "Slitting", machine: "Slitter 01", start: rel(5), days: 2, shift: "Shift B", operator: "Mahesh" },
      { id: "s4", process: "Pouching", machine: "Pouching 01", start: rel(7), days: 5, shift: "Shift A", operator: "Sunitha" },
    ],
  },
  {
    id: "JOB-2026-0139", customer: "XYZ Snacks", product: "Laminated Roll PET+PE", soId: "SO-2026-0099",
    qty: 3800, due: rel(3), priority: "Urgent", routeName: routeNames[1], route: routePresets[routeNames[1]],
    material: "Ready", tooling: "Ready", stage: "Running",
    slots: [
      { id: "s5", process: "Printing", machine: "Printing 02", start: rel(-3), days: 3, shift: "Shift B", operator: "Anil" },
      { id: "s6", process: "Lamination", machine: "Laminator 02", start: rel(1), days: 3, shift: "Shift A", operator: "Kiran" },
      { id: "s7", process: "Slitting", machine: "Slitter 01", start: rel(3), days: 2, shift: "Shift A", operator: "Mahesh" },
    ],
  },
  {
    id: "JOB-2026-0151", customer: "Sri Dairy", product: "Milk Pouch 500ml", soId: "SO-2026-0101",
    qty: 200000, due: rel(19), priority: "Urgent", routeName: routeNames[0], route: routePresets[routeNames[0]],
    material: "Short", tooling: "Ready", stage: "Unscheduled", slots: [],
  },
  {
    id: "JOB-2026-0155", customer: "Green Valley Pickles", product: "Pickle Pouch 200g", soId: "SO-2026-0104",
    qty: 50000, due: rel(21), priority: "Normal", routeName: routeNames[0], route: routePresets[routeNames[0]],
    material: "Ready", tooling: "Missing", stage: "Unscheduled", slots: [],
  },
  {
    id: "JOB-2026-0148", customer: "XYZ Snacks", product: "Chips Pouch 90g", soId: "",
    qty: 150000, due: rel(30), priority: "Normal", routeName: routeNames[0], route: routePresets[routeNames[0]],
    material: "Ready", tooling: "Ready", stage: "Scheduled",
    slots: [
      { id: "s8", process: "Printing", machine: "Printing 01", start: rel(2), days: 3, shift: "Shift A", operator: "Ravi" },
      { id: "s9", process: "Lamination", machine: "Laminator 01", start: rel(5), days: 2, shift: "Shift B", operator: "Kiran" },
      { id: "s10", process: "Slitting", machine: "Slitter 01", start: rel(7), days: 2, shift: "Shift A", operator: "Mahesh" },
      { id: "s11", process: "Pouching", machine: "Pouching 02", start: rel(9), days: 4, shift: "Shift B", operator: "Sunitha" },
    ],
  },
  {
    id: "JOB-2026-0121", customer: "ABC Foods", product: "Snack Pouch 100x180", soId: "SO-2026-0094",
    qty: 80000, due: rel(-5), priority: "Normal", routeName: routeNames[0], route: routePresets[routeNames[0]],
    material: "Ready", tooling: "Ready", stage: "Completed",
    slots: [
      { id: "s12", process: "Printing", machine: "Printing 01", start: rel(-12), days: 3, shift: "Shift A", operator: "Ravi" },
      { id: "s13", process: "Lamination", machine: "Laminator 01", start: rel(-9), days: 2, shift: "Shift A", operator: "Kiran" },
      { id: "s14", process: "Slitting", machine: "Slitter 01", start: rel(-7), days: 1, shift: "Shift B", operator: "Mahesh" },
      { id: "s15", process: "Pouching", machine: "Pouching 01", start: rel(-6), days: 2, shift: "Shift A", operator: "Sunitha" },
    ],
  },
];