import { addDays, todayISO, diffDays } from "../utils/dates";
import { machines as planMachines } from "./planningData";

export const DAY = 86400000;

export const woStages = {
  Breakdown: ["Reported", "Inspection", "Repair", "Testing", "Approval", "Back in service"],
  Preventive: ["Scheduled", "In progress", "Done"],
};

export const stageTone = {
  Reported: "rose",
  Inspection: "orange",
  Repair: "yellow",
  Testing: "violet",
  Approval: "blue",
  "Back in service": "green",
  Scheduled: "blue",
  "In progress": "orange",
  Done: "green",
};

export const statusTone = { Running: "green", Idle: "indigo", Maintenance: "cyan", Breakdown: "rose" };
export const severities = ["Low", "Medium", "High", "Critical"];
export const sevBadge = { Low: "blue", Medium: "amber", High: "red", Critical: "red" };
export const technicians = ["Mahesh", "Kiran", "Anil", "External vendor"];
export const partUnits = ["nos", "kg", "m", "set"];
export const OTHER_PART = "Other part (bought outside)";

/* ---------- Small rules ---------- */
export const woClosed = (o) => o.stage === "Back in service" || o.stage === "Done";
export const isOpenBreakdown = (o) => o.kind === "Breakdown" && o.stage !== "Back in service";

export function nextWoId(list) {
  const max = list.reduce((hi, x) => {
    const n = parseInt(String(x.id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);
  return `WO-2026-${String(max + 1).padStart(4, "0")}`;
}

export const partsCost = (o) => (o.parts || []).reduce((s, p) => s + Number(p.cost || 0), 0);
export const woCost = (o) => partsCost(o) + Number(o.labourCost || 0) + Number(o.vendorCost || 0);

// Minutes the machine was (or has been) stopped by a breakdown
export const downtimeMin = (o, now) =>
  o.kind !== "Breakdown"
    ? 0
    : Math.max(0, Math.round(((o.stage === "Back in service" ? o.restoredAt : now) - o.reportedAt) / 60000));

export const nextDue = (m) => addDays(m.pm.lastDone, Number(m.pm.everyDays) || 0);

export function dueInfo(m) {
  const days = diffDays(nextDue(m), todayISO());
  const label = days < 0 ? `Overdue by ${-days} day${days === -1 ? "" : "s"}` : days === 0 ? "Due today" : `In ${days} day${days === 1 ? "" : "s"}`;
  const tone = days < 0 ? "red" : days <= 3 ? "amber" : "green";
  return { days, label, tone };
}

export const healthTone = (score) => (score >= 80 ? "green" : score >= 60 ? "yellow" : "rose");

// Health score from 0 to 100
export function machineHealth(m, orders, now) {
  const mine = orders.filter((o) => o.machineId === m.id && o.kind === "Breakdown");
  const open = mine.some(isOpenBreakdown);
  const recent = mine.filter((o) => now - o.reportedAt <= 90 * DAY).length;
  const overdue = Math.max(0, diffDays(todayISO(), nextDue(m)));
  const penalty = {
    breakdown: open ? 40 : 0,
    overdue: Math.min(30, overdue * 3),
    history: Math.min(24, recent * 8),
  };
  const score = Math.max(0, Math.min(100, 100 - penalty.breakdown - penalty.overdue - penalty.history));
  return { score, penalty, open, recent, overdue };
}

export function machineStatus(m, orders, floor) {
  if (orders.some((o) => o.machineId === m.id && isOpenBreakdown(o))) return "Breakdown";
  if (floor && floor.down && floor.down[m.id]) return "Breakdown";
  if (orders.some((o) => o.machineId === m.id && o.kind === "Preventive" && o.stage === "In progress")) {
    return "Maintenance";
  }
  if (floor && floor.runs && floor.runs[m.id]) return "Running";
  return "Idle";
}

// Last 90 days
export function machineStats(m, orders, now) {
  const mine = orders.filter((o) => o.machineId === m.id && now - o.createdAt <= 90 * DAY);
  return {
    breakdowns: mine.filter((o) => o.kind === "Breakdown").length,
    downMin: mine.reduce((s, o) => s + downtimeMin(o, now), 0),
    cost: mine.reduce((s, o) => s + woCost(o), 0),
    pmDone: mine.filter((o) => o.kind === "Preventive" && o.stage === "Done").length,
  };
}

export const blankOrder = () => ({
  title: "", severity: "", reportedBy: "", assignedTo: "", vendor: "",
  createdAt: 0, reportedAt: 0, restoredAt: 0, stage: "", cause: "", plan: "", action: "",
  testResult: "", approvedBy: "", labourHours: 0, labourCost: 0, vendorCost: 0,
  scheduledFor: "", doneOn: "", doneAt: 0, parts: [], history: [],
});

/* ---------- Starting data (dates are relative to today) ---------- */
export function seedMaintenance() {
  const now = Date.now();
  const H = 3600000;
  const rel = (n) => addDays(todayISO(), n);
  const hist = (list) => list.map(([h, text], i) => ({ id: `h${i}-${h}`, at: now - h * H, text }));

  const meta = {
    "M-EX1": ["Polytech", "BF-1200", "EX-2019-044", "2019-06-12", 31200, "Screw and barrel inspection", 90, -60, "Mahesh", "2024-06-11"],
    "M-PR1": ["Gravuretek", "RG-8C", "PR-2020-118", "2020-02-03", 24800, "Inspection and cleaning", 7, -5, "Anil", "2025-02-02"],
    "M-PR2": ["Gravuretek", "RG-8C", "PR-2022-052", "2022-09-20", 15300, "Inspection and cleaning", 7, -9, "Anil", "2027-09-19"],
    "M-LM1": ["LamTech", "DL-1000", "LM-2020-031", "2020-05-18", 22100, "Heater inspection", 30, -22, "Kiran", "2025-05-17"],
    "M-LM2": ["LamTech", "DL-1000", "LM-2021-077", "2021-11-08", 19700, "Heater inspection", 30, -41, "Kiran", "2026-11-07"],
    "M-SL1": ["SlitPro", "SR-1300", "SL-2020-014", "2020-07-27", 21400, "Blade inspection", 7, -6, "Mahesh", "2025-07-26"],
    "M-PO1": ["PouchMaster", "PM-400", "PO-2021-029", "2021-03-02", 17900, "Seal bar and cutter check", 14, -4, "Sunitha", "2026-03-01"],
    "M-PO2": ["PouchMaster", "PM-400", "PO-2023-006", "2023-01-16", 9600, "Seal bar and cutter check", 14, -3, "Sunitha", "2028-01-15"],
  };

  const machines = planMachines.map((pm) => {
    const [make, model, serial, installed, hours, task, every, last, owner, warranty] = meta[pm.id];
    return {
      id: pm.id, name: pm.name, process: pm.process, make, model, serial, installed, hours,
      owner, warrantyTill: warranty, pm: { task, everyDays: every, lastDone: rel(last) },
    };
  });

  const wo = (o) => ({ ...blankOrder(), ...o });

  const orders = [
    wo({
      id: "WO-2026-0001", machineId: "M-LM2", kind: "Breakdown",
      title: "Heater fault: temperature does not reach the set value", severity: "High",
      reportedBy: "Kiran", assignedTo: "Mahesh",
      createdAt: now - 200 * 60000, reportedAt: now - 200 * 60000, stage: "Repair",
      cause: "Heating element burnt out", plan: "Replace the heating element and check the thermocouple",
      parts: [{ id: "pp1", name: "Heating element 3 kW", qty: 1, uom: "nos", cost: 8500, source: "Outside", itemId: "", lotId: "" }],
      history: hist([[0.5, "Heating element 3 kW added (₹8,500)"], [1.2, "Root cause recorded: Heating element burnt out"], [2.4, "Inspection started by Mahesh"], [3.33, "Breakdown reported by Kiran"]]),
    }),
    wo({
      id: "WO-2026-0002", machineId: "M-PR1", kind: "Breakdown",
      title: "Doctor blade holder cracked", severity: "Medium", reportedBy: "Ravi", assignedTo: "Anil",
      createdAt: now - 12 * 24 * H, reportedAt: now - 12 * 24 * H, restoredAt: now - 12 * 24 * H + 95 * 60000,
      stage: "Back in service", cause: "Holder cracked after repeated blade changes",
      plan: "Replace the holder and the blades", action: "Replaced the holder and 2 doctor blades",
      testResult: "Passed", approvedBy: "Production Manager", labourHours: 2, labourCost: 1200,
      parts: [{ id: "pp2", name: "Doctor blade", qty: 2, uom: "nos", cost: 900, source: "Stock", itemId: "MAT-013", lotId: "LOT-0019" }],
      history: hist([[12 * 24 - 1.6, "Production Manager approved. Machine back in service"], [12 * 24, "Breakdown reported by Ravi"]]),
    }),
    wo({
      id: "WO-2026-0003", machineId: "M-PO1", kind: "Breakdown",
      title: "Seal bar overheating", severity: "Medium", reportedBy: "Sunitha", assignedTo: "Kiran",
      createdAt: now - 31 * 24 * H, reportedAt: now - 31 * 24 * H, restoredAt: now - 31 * 24 * H + 240 * 60000,
      stage: "Back in service", cause: "Faulty thermocouple", plan: "Replace the thermocouple",
      action: "Replaced the thermocouple and recalibrated", testResult: "Passed", approvedBy: "Production Manager",
      labourHours: 2, labourCost: 800,
      parts: [{ id: "pp3", name: "Thermocouple", qty: 1, uom: "nos", cost: 1800, source: "Outside", itemId: "", lotId: "" }],
      history: hist([[31 * 24 - 4, "Production Manager approved. Machine back in service"], [31 * 24, "Breakdown reported by Sunitha"]]),
    }),
    wo({
      id: "WO-2026-0004", machineId: "M-SL1", kind: "Preventive", title: "Blade inspection",
      assignedTo: "Mahesh", createdAt: now - 2 * 24 * H, scheduledFor: rel(1), stage: "Scheduled",
      history: hist([[2 * 24, "Maintenance scheduled"]]),
    }),
    wo({
      id: "WO-2026-0005", machineId: "M-PR1", kind: "Preventive", title: "Inspection and cleaning",
      assignedTo: "Anil", createdAt: now - 1 * 24 * H, scheduledFor: rel(2), stage: "Scheduled",
      history: hist([[24, "Maintenance scheduled"]]),
    }),
    wo({
      id: "WO-2026-0006", machineId: "M-LM1", kind: "Preventive", title: "Heater inspection",
      assignedTo: "Kiran", createdAt: now - 23 * 24 * H, scheduledFor: rel(-22), stage: "Done",
      doneOn: rel(-22), doneAt: now - 22 * 24 * H, action: "Heaters checked, all within limits",
      labourHours: 1.5, labourCost: 600,
      history: hist([[22 * 24, "Finished: heaters checked, all within limits"], [23 * 24, "Maintenance scheduled"]]),
    }),
  ];

  return { machines, orders };
}