import { machines } from "./planningData";

export const shiftNames = ["Shift A", "Shift B", "Shift C"];
export const reasons = [
  "Material change",
  "Setup or changeover",
  "Waiting for material",
  "Quality check",
  "Operator break",
  "Power cut",
  "Machine fault",
];
export const qcResults = ["Passed", "On hold", "Failed"];
export const outputSteps = [100, 500, 1000, 5000];
export const wasteSteps = [1, 5, 10, 25];
export const qcTone = { Passed: "green", "On hold": "amber", Failed: "red" };

// Shift A 6am-2pm, Shift B 2pm-10pm, Shift C 10pm-6am
export function currentShift(date = new Date()) {
  const h = date.getHours();
  if (h >= 6 && h < 14) return "Shift A";
  if (h >= 14 && h < 22) return "Shift B";
  return "Shift C";
}

const pad = (n) => String(n).padStart(2, "0");

export function fmtHMS(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export const fmtClock = (ms) =>
  new Date(ms).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

export function fmtMin(min) {
  const m = Math.round(Number(min) || 0);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

// Starting data so the floor is not empty on first open
export function seedFloor() {
  const now = Date.now();
  const M = 60000;
  const H = 60 * M;

  const down = {};
  machines.forEach((m) => {
    down[m.id] = m.status === "Breakdown";
  });

  return {
    down,
    runs: {
      "M-PR1": {
        machineId: "M-PR1",
        jobId: "JOB-2026-0142",
        product: "Snack Pouch 180x250",
        customer: "ABC Foods",
        process: "Printing",
        planned: 100000,
        operator: "Ravi",
        shift: currentShift(),
        setupMin: 25,
        startedAt: now - 3 * H,
        status: "Running",
        lastStart: now - 40 * M,
        runMs: 2 * H,
        pausedAt: 0,
        pauseReason: "",
        downMs: 20 * M,
        output: 38400,
        waste: 46,
      },
      "M-PR2": {
        machineId: "M-PR2",
        jobId: "JOB-2026-0139",
        product: "Laminated Roll PET+PE",
        customer: "XYZ Snacks",
        process: "Printing",
        planned: 3800,
        operator: "Anil",
        shift: currentShift(),
        setupMin: 20,
        startedAt: now - 2 * H,
        status: "Paused",
        lastStart: 0,
        runMs: 75 * M,
        pausedAt: now - 12 * M,
        pauseReason: "Material change",
        downMs: 5 * M,
        output: 2100,
        waste: 18,
      },
    },
    history: [
      {
        id: "PR-0003", jobId: "JOB-2026-0139", product: "Laminated Roll PET+PE", customer: "XYZ Snacks",
        machine: "Printing 02", machineId: "M-PR2", process: "Printing", operator: "Anil", shift: "Shift B",
        startedAt: now - 5 * H, endedAt: now - 3 * H, runMin: 95, downMin: 25, output: 1700, waste: 14,
        qc: "On hold", remarks: "Registration drift, QC is checking",
      },
      {
        id: "PR-0002", jobId: "JOB-2026-0121", product: "Snack Pouch 100x180", customer: "ABC Foods",
        machine: "Slitter 01", machineId: "M-SL1", process: "Slitting", operator: "Mahesh", shift: "Shift A",
        startedAt: now - 7 * H, endedAt: now - 5 * H, runMin: 95, downMin: 10, output: 9600, waste: 31,
        qc: "Passed", remarks: "",
      },
      {
        id: "PR-0001", jobId: "JOB-2026-0121", product: "Snack Pouch 100x180", customer: "ABC Foods",
        machine: "Pouching 01", machineId: "M-PO1", process: "Pouching", operator: "Sunitha", shift: "Shift A",
        startedAt: now - 10 * H, endedAt: now - 7 * H, runMin: 190, downMin: 15, output: 18200, waste: 22,
        qc: "Passed", remarks: "",
      },
    ],
    log: [
      { id: "l5", at: now - 12 * M, machineId: "M-PR2", machine: "Printing 02", kind: "pause", text: "Paused: Material change" },
      { id: "l4", at: now - 40 * M, machineId: "M-PR1", machine: "Printing 01", kind: "resume", text: "Resumed after 20 min" },
      { id: "l3", at: now - 65 * M, machineId: "M-PR1", machine: "Printing 01", kind: "output", text: "Output +5,000 (total 38,400)" },
      { id: "l2", at: now - 90 * M, machineId: "M-PR1", machine: "Printing 01", kind: "pause", text: "Paused: Setup or changeover" },
      { id: "l1", at: now - 3 * H, machineId: "M-LM2", machine: "Laminator 02", kind: "breakdown", text: "Machine reported down: heater fault" },
    ],
  };
}