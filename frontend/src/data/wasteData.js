import { addDays, todayISO } from "../utils/dates";
import { machines, jobs } from "./planningData";

/* ------------------------------------------------------------------
   Lists used by the forms (taken from the blueprint, Module 17)
------------------------------------------------------------------- */
export const wasteCategories = [
  "Printing setup waste",
  "Printing rejection",
  "Lamination waste",
  "Slitting edge trim",
  "Pouching rejection",
  "Material defects",
  "QC rejection",
  "Damaged raw materials",
  "Packaging waste",
  "Recyclable scrap",
];

// What kind of scrap each waste category becomes in the scrap store
export const categoryScrap = {
  "Printing setup waste": "Printed film",
  "Printing rejection": "Printed film",
  "Lamination waste": "Laminated film",
  "Slitting edge trim": "Film trim",
  "Pouching rejection": "Rejected pouches",
  "Material defects": "Raw film",
  "QC rejection": "Rejected pouches",
  "Damaged raw materials": "Raw film",
  "Packaging waste": "Packaging",
  "Recyclable scrap": "Film trim",
};

// Standard selling rate of each scrap type (₹ per kg). Dummy values.
export const scrapTypes = [
  { name: "Film trim", rate: 38, color: "teal" },
  { name: "Printed film", rate: 22, color: "violet" },
  { name: "Laminated film", rate: 14, color: "blue" },
  { name: "Rejected pouches", rate: 18, color: "pink" },
  { name: "Raw film", rate: 42, color: "green" },
  { name: "Packaging", rate: 9, color: "yellow" },
];
export const scrapByName = Object.fromEntries(scrapTypes.map((t) => [t.name, t]));

// What the material cost us (₹ per kg). Used to work out the cost of waste.
export const materials = [
  { name: "PET film", cost: 120 },
  { name: "PE film", cost: 116 },
  { name: "BOPP film", cost: 130 },
  { name: "Printing ink", cost: 310 },
  { name: "Adhesive", cost: 190 },
  { name: "LDPE pellets", cost: 95 },
  { name: "Cartons and cores", cost: 60 },
];
export const materialNames = materials.map((m) => m.name);
export const materialCost = Object.fromEntries(materials.map((m) => [m.name, m.cost]));

export const scrapLocations = ["SCR-A1-01", "SCR-A1-02", "SCR-A1-03", "SCR-A1-04"];
export const buyers = ["Sri Recyclers", "Ganesh Plastics", "Balaji Scrap Traders"];
export const disposals = ["Recycle in-house", "Dispose (not sellable)"];
export const approvers = ["QC Manager", "Production Manager", "Plant Head"];

// Kg of good output in the last 30 days for each process. Waste % needs this. Dummy values.
export const outputKg = { Extrusion: 1200, Printing: 6500, Lamination: 1500, Slitting: 4800, Pouching: 2000 };
export const WASTE_TARGET = 4; // percent. Above this a process is shown in red.

/* ------------------------------------------------------------------
   Stages
   Waste record:  Recorded -> Verified -> In scrap stock -> Closed
   Rework record: Rework pending -> Reworked   (or sent to scrap)
------------------------------------------------------------------- */
export const wasteStages = ["Recorded", "Verified", "In scrap stock", "Closed"];

export const stageTone = {
  Recorded: "blue",
  Verified: "violet",
  "In scrap stock": "yellow",
  Closed: "green",
  "Rework pending": "orange",
  Reworked: "green",
};

export const isClosed = (r) => r.stage === "Closed" || r.stage === "Reworked";
export const isRework = (r) => r.kind === "Rework";

/* ------------------------------------------------------------------
   Small rules
------------------------------------------------------------------- */
export function nextWasteId(list) {
  const max = list.reduce((hi, x) => {
    const n = parseInt(String(x.id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);
  return `WS-2026-${String(max + 1).padStart(4, "0")}`;
}

export function nextSaleId(list) {
  const max = list.reduce((hi, x) => {
    const n = parseInt(String(x.id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);
  return `SCS-2026-${String(max + 1).padStart(4, "0")}`;
}

export const wasteCost = (r) => Math.round(Number(r.qty || 0) * (materialCost[r.material] || 0));
export const processOf = (machineName) => (machines.find((m) => m.name === machineName) || {}).process || "";
export const jobOptions = jobs.map((j) => j.id);
export const machineNames = machines.map((m) => m.name);

const sum = (list, fn) => list.reduce((s, x) => s + Number(fn(x) || 0), 0);

// Records (waste only) inside the last N days, including today
export function inLastDays(records, days) {
  const from = addDays(todayISO(), -(days - 1));
  return records.filter((r) => r.date >= from && !isRework(r));
}

export function wasteByProcess(records) {
  const recent = inLastDays(records, 30);
  return Object.keys(outputKg).map((p) => {
    const kg = sum(recent.filter((r) => r.process === p), (r) => r.qty);
    const out = outputKg[p];
    return { name: p, kg: Math.round(kg), pct: Math.round((kg / (kg + out)) * 1000) / 10 };
  });
}

export function wasteByCategory(records) {
  const map = {};
  inLastDays(records, 30).forEach((r) => {
    map[r.category] = (map[r.category] || 0) + Number(r.qty);
  });
  return Object.entries(map)
    .map(([name, kg]) => ({ name, kg: Math.round(kg) }))
    .sort((a, b) => b.kg - a.kg);
}

export function wasteTrend(records, days = 14) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const iso = addDays(todayISO(), -i);
    const kg = sum(records.filter((r) => r.date === iso && !isRework(r)), (r) => r.qty);
    out.push({ date: iso, day: iso.slice(8), kg: Math.round(kg) });
  }
  return out;
}

export function wasteByMachine(records) {
  const map = {};
  inLastDays(records, 30).forEach((r) => {
    if (!map[r.machine]) map[r.machine] = { id: r.machine, machine: r.machine, process: r.process, kg: 0, cost: 0, count: 0 };
    map[r.machine].kg += Number(r.qty);
    map[r.machine].cost += wasteCost(r);
    map[r.machine].count += 1;
  });
  return Object.values(map).sort((a, b) => b.cost - a.cost);
}

// Scrap sitting in the store, grouped by type
export function stockByType(records) {
  return scrapTypes.map((t) => {
    const rows = records.filter((r) => !isRework(r) && r.stage === "In scrap stock" && r.scrapType === t.name);
    const kg = sum(rows, (r) => r.qty);
    return { ...t, rows, kg: Math.round(kg * 10) / 10, value: Math.round(kg * t.rate) };
  });
}

export function blankRecord() {
  return {
    kind: "Waste",
    category: "",
    machine: "",
    job: "No job",
    material: materialNames[0],
    batch: "",
    qty: 0,
    operator: "",
    remarks: "",
  };
}

/* ------------------------------------------------------------------
   Starting data so the page is not empty on first open
------------------------------------------------------------------- */
export function seedWaste() {
  const today = todayISO();
  const at = (d) => Date.now() - d * 86400000;
  let n = 0;

  const rec = (daysAgo, category, machine, job, material, qty, operator, stage, extra = {}) => {
    n += 1;
    const date = addDays(today, -daysAgo);
    const scrapType = categoryScrap[category];
    return {
      id: `WS-2026-${String(n).padStart(4, "0")}`,
      kind: "Waste",
      date,
      category,
      machine,
      process: processOf(machine),
      job,
      material,
      batch: extra.batch || "",
      qty,
      operator,
      remarks: extra.remarks || "",
      scrapType,
      stage,
      verifiedBy: extra.verifiedBy || "",
      location: extra.location || "",
      disposal: extra.disposal || "",
      saleId: extra.saleId || "",
      saleAmount: extra.saleAmount || 0,
      history: [{ id: `h${n}a`, at: at(daysAgo), text: `Waste recorded by ${operator}` }],
    };
  };

  const records = [
    rec(0, "Printing setup waste", "Printing 01", "JOB-2026-0142", "PET film", 38, "Ravi", "Recorded", { batch: "RM-00841", remarks: "Colour matching at start of job" }),
    rec(0, "Slitting edge trim", "Slitter 01", "JOB-2026-0139", "PET film", 24, "Mahesh", "Recorded", { remarks: "Normal edge trim" }),
    rec(1, "Lamination waste", "Laminator 01", "JOB-2026-0142", "Adhesive", 9, "Kiran", "Verified", { verifiedBy: "QC Manager" }),
    rec(1, "Printing rejection", "Printing 02", "JOB-2026-0139", "PE film", 52, "Anil", "Verified", { verifiedBy: "QC Manager", remarks: "Registration drift on 3 rolls" }),
    rec(2, "Slitting edge trim", "Slitter 01", "JOB-2026-0142", "PET film", 31, "Mahesh", "In scrap stock", { verifiedBy: "QC Manager", location: "SCR-A1-01" }),
    rec(2, "Pouching rejection", "Pouching 01", "JOB-2026-0142", "PE film", 18, "Sunitha", "In scrap stock", { verifiedBy: "Production Manager", location: "SCR-A1-03" }),
    rec(3, "Printing setup waste", "Printing 01", "JOB-2026-0142", "PET film", 44, "Ravi", "In scrap stock", { verifiedBy: "QC Manager", location: "SCR-A1-02" }),
    rec(4, "Slitting edge trim", "Slitter 01", "JOB-2026-0139", "PE film", 27, "Mahesh", "In scrap stock", { verifiedBy: "QC Manager", location: "SCR-A1-01" }),
    rec(5, "QC rejection", "Pouching 01", "JOB-2026-0142", "PE film", 61, "Sunitha", "Verified", { verifiedBy: "QC Manager", remarks: "Weak side seal, whole carton failed" }),
    rec(6, "Damaged raw materials", "Extruder 01", "No job", "LDPE pellets", 15, "Suresh", "In scrap stock", { verifiedBy: "Production Manager", location: "SCR-A1-04", remarks: "Wet bag in the pellet store" }),
    rec(8, "Slitting edge trim", "Slitter 01", "JOB-2026-0142", "PET film", 35, "Mahesh", "Closed", { verifiedBy: "QC Manager", location: "SCR-A1-01", disposal: "Sold", saleId: "SCS-2026-0001", saleAmount: 1330 }),
    rec(9, "Printing setup waste", "Printing 02", "JOB-2026-0139", "PET film", 40, "Anil", "Closed", { verifiedBy: "QC Manager", location: "SCR-A1-02", disposal: "Sold", saleId: "SCS-2026-0001", saleAmount: 880 }),
    rec(11, "Packaging waste", "Pouching 02", "No job", "Cartons and cores", 12, "Sunitha", "Closed", { verifiedBy: "Plant Head", location: "SCR-A1-04", disposal: "Disposed" }),
    rec(13, "Lamination waste", "Laminator 01", "JOB-2026-0142", "PET film", 29, "Kiran", "Closed", { verifiedBy: "QC Manager", location: "SCR-A1-03", disposal: "Recycled in-house" }),
    rec(16, "Printing rejection", "Printing 01", "JOB-2026-0142", "PET film", 47, "Ravi", "Closed", { verifiedBy: "QC Manager", location: "SCR-A1-02", disposal: "Sold", saleId: "SCS-2026-0002", saleAmount: 1034 }),
    rec(20, "Slitting edge trim", "Slitter 01", "JOB-2026-0139", "PE film", 33, "Mahesh", "Closed", { verifiedBy: "QC Manager", location: "SCR-A1-01", disposal: "Sold", saleId: "SCS-2026-0002", saleAmount: 1254 }),
    rec(24, "Material defects", "Extruder 01", "No job", "LDPE pellets", 22, "Suresh", "Closed", { verifiedBy: "QC Manager", location: "SCR-A1-04", disposal: "Disposed" }),
  ];

  const reworkOne = (id, daysAgo, machine, job, qty, operator, reason, stage, extra = {}) => ({
    id,
    kind: "Rework",
    date: addDays(today, -daysAgo),
    category: "Rework",
    machine,
    process: processOf(machine),
    job,
    material: "PE film",
    batch: "",
    qty,
    operator,
    remarks: reason,
    scrapType: "Rejected pouches",
    stage,
    recoveredKg: extra.recoveredKg || 0,
    history: [{ id: `${id}h`, at: at(daysAgo), text: `Rework logged by ${operator}: ${reason}` }],
  });

  const rework = [
    reworkOne("WS-2026-0018", 1, "Pouching 01", "JOB-2026-0142", 40, "Sunitha", "Seal temperature too low, re-seal", "Rework pending"),
    reworkOne("WS-2026-0019", 3, "Slitter 01", "JOB-2026-0139", 85, "Mahesh", "Loose winding, rewind needed", "Rework pending"),
    reworkOne("WS-2026-0020", 7, "Laminator 01", "JOB-2026-0142", 120, "Kiran", "Wrinkles on one edge, re-slit", "Reworked", { recoveredKg: 104 }),
  ];

  const sales = [
    { id: "SCS-2026-0002", date: addDays(today, -15), buyer: "Ganesh Plastics", type: "Mixed film", kg: 80, rate: 28.6, total: 2288, recordIds: ["WS-2026-0015", "WS-2026-0016"] },
    { id: "SCS-2026-0001", date: addDays(today, -7), buyer: "Sri Recyclers", type: "Mixed film", kg: 75, rate: 29.6, total: 2210, recordIds: ["WS-2026-0011", "WS-2026-0012"] },
  ];

  return { records: [...rework, ...records], sales };
}
