import { addDays, todayISO } from "../utils/dates";

export const pad = (n, w) => String(n).padStart(w, "0");

export function nextNo(prefix, list, w = 4) {
  const max = list.reduce((hi, x) => {
    const n = parseInt(String(x.id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);
  return `${prefix}-${pad(max + 1, w)}`;
}

export const processes = ["Incoming", "Extrusion", "Printing", "Lamination", "Curing", "Slitting", "Pouching", "Final"];
export const processColor = {
  Incoming: "cyan", Extrusion: "indigo", Printing: "blue", Lamination: "teal",
  Curing: "violet", Slitting: "orange", Pouching: "pink", Final: "green",
};

export const defectTypes = [
  "Dimensions",
  "Print and colour",
  "Bonding and sealing",
  "Surface and look",
  "Material, packing, labels",
];
const [D1, D2, D3, D4, D5] = defectTypes;

export const kindLabels = { range: "Measured number", check: "Pass or fail" };

export const dispositions = ["Rework", "Reject or scrap", "Use as is (approved deviation)"];
export const ncrStages = ["Reported", "Investigating", "Decision", "Closed"];
export const ncrTone = { Reported: "blue", Investigating: "orange", Decision: "violet", Closed: "green" };
export const ncrHelp = {
  Reported: "A problem was found. Check the details, then start the investigation.",
  Investigating: "Find out why it happened. Write down the root cause to move on.",
  Decision: "Decide what happens to the affected stock, finish every corrective action, and get it approved.",
  Closed: "This NCR is closed. Reopen it only if the problem comes back.",
};

export const complaintStages = ["New", "Investigating", "Action", "Closed"];
export const complaintTone = { New: "blue", Investigating: "orange", Action: "violet", Closed: "green" };
export const resolutions = ["Replacement", "Rework", "Credit note", "No action needed"];

export const capaStatuses = ["Open", "In progress", "Done"];
export const capaTone = { Open: "amber", "In progress": "blue", Done: "green" };

/* ---------- Reading rules ---------- */

// "empty", "pass", "near" (inside the range but close to a limit) or "fail"
export function readingState(p, raw) {
  if (p.kind === "check") {
    if (raw === "Pass") return "pass";
    if (raw === "Fail") return "fail";
    return "empty";
  }
  if (raw === "" || raw === null || raw === undefined) return "empty";
  const v = Number(raw);
  if (Number.isNaN(v)) return "empty";

  const min = Number(p.min);
  const max = Number(p.max);
  if (v < min || v > max) return "fail";

  const span = max - min;
  const edge = span * 0.1;
  const target = p.target === "" ? null : Number(p.target);
  const nearLow = v - min < edge && target !== min;
  const nearHigh = max - v < edge && target !== max;
  return span > 0 && (nearLow || nearHigh) ? "near" : "pass";
}

// Position (0 to 100) on the meter. The green zone is the middle half.
export function markerPos(p, raw) {
  const v = Number(raw);
  const span = Number(p.max) - Number(p.min);
  if (!(span > 0)) return 50;
  const lo = Number(p.min) - span / 2;
  return Math.min(100, Math.max(0, ((v - lo) / (span * 2)) * 100));
}

export const specText = (p) =>
  p.kind === "check"
    ? "Must pass"
    : `Allowed ${p.min} to ${p.max} ${p.unit}`.trim() + (p.target !== "" ? ` (target ${p.target})` : "");

export const describeReading = (r) =>
  r.kind === "check" ? `${r.name}: Fail` : `${r.name}: ${r.value} ${r.unit} (allowed ${r.min} to ${r.max})`;

export const makeReadings = (tpl, values) =>
  tpl.params.map((p, i) => ({
    paramId: p.id,
    name: p.name,
    kind: p.kind,
    unit: p.unit,
    target: p.target,
    min: p.min,
    max: p.max,
    defect: p.defect,
    value: values[i],
    ok: readingState(p, values[i]) !== "fail",
  }));

/* ---------- Starting data ---------- */
const rng = (id, name, unit, target, min, max, defect) => ({ id, name, kind: "range", unit, target, min, max, defect });
const chk = (id, name, defect) => ({ id, name, kind: "check", unit: "", target: "", min: "", max: "", defect });

function defaultTemplates() {
  return [
    {
      id: "TPL-IQC", type: "Incoming", process: "Incoming", name: "Incoming film check",
      params: [
        rng("iq1", "Thickness difference from ordered", "%", 0, -5, 5, D1),
        rng("iq2", "Width difference from ordered", "mm", 0, -2, 2, D1),
        rng("iq3", "Net weight difference", "%", 0, -2, 2, D1),
        chk("iq4", "Surface is clean, no scratches or gels", D4),
        chk("iq5", "Colour and look match the sample", D4),
        chk("iq6", "Supplier test certificate received", D5),
      ],
    },
    {
      id: "TPL-EXT", type: "In-process", process: "Extrusion", name: "Extrusion check",
      params: [
        rng("ex1", "Film thickness", "micron", 78, 72, 84, D1),
        rng("ex2", "Film width", "mm", 1000, 995, 1005, D1),
        chk("ex3", "Film is clear, no gels or streaks", D4),
      ],
    },
    {
      id: "TPL-PRT", type: "In-process", process: "Printing", name: "Printing check",
      params: [
        rng("pr1", "Registration error", "mm", 0, 0, 0.3, D2),
        rng("pr2", "Colour difference (Delta E)", "dE", 0.8, 0, 2, D2),
        chk("pr3", "Ink sticks to the film (tape test)", D3),
        chk("pr4", "No print defects: streaks, dots or missing colour", D2),
      ],
    },
    {
      id: "TPL-LAM", type: "In-process", process: "Lamination", name: "Lamination check",
      params: [
        rng("lm1", "Bond strength", "N/15mm", 3.5, 2, 8, D3),
        rng("lm2", "Adhesive coating weight", "g/m2", 2.5, 2, 3, D3),
        rng("lm3", "Residual solvent", "mg/m2", 5, 0, 10, D3),
        chk("lm4", "No bubbles or wrinkles", D4),
      ],
    },
    {
      id: "TPL-CUR", type: "In-process", process: "Curing", name: "Curing release check",
      params: [
        rng("cu1", "Curing time completed", "hours", 48, 48, 120, D3),
        chk("cu2", "Roll is released for the next step", D3),
      ],
    },
    {
      id: "TPL-SLT", type: "In-process", process: "Slitting", name: "Slitting check",
      params: [
        rng("sl1", "Slit width", "mm", 360, 359, 361, D1),
        chk("sl2", "Edges are clean and straight", D4),
        chk("sl3", "Winding is even and firm", D4),
      ],
    },
    {
      id: "TPL-POU", type: "In-process", process: "Pouching", name: "Pouching check",
      params: [
        rng("po1", "Pouch width", "mm", 180, 179, 181, D1),
        rng("po2", "Pouch length", "mm", 250, 249, 251, D1),
        rng("po3", "Seal strength", "N/15mm", 25, 20, 40, D3),
        chk("po4", "Seals are even, no wrinkles or leaks", D3),
      ],
    },
    {
      id: "TPL-FIN", type: "Final", process: "Final", name: "Final release check",
      params: [
        rng("fn1", "Pouch weight per 1,000", "g", 4800, 4700, 4900, D1),
        chk("fn2", "Seal quality is good", D3),
        chk("fn3", "Appearance matches the approved artwork", D4),
        chk("fn4", "Quantity counted matches the order", D5),
        chk("fn5", "Packing and labels are correct", D5),
        chk("fn6", "Batch and roll details are recorded", D5),
      ],
    },
  ];
}

export function seedQuality() {
  const now = Date.now();
  const H = 3600000;
  const d = (n) => addDays(todayISO(), n);
  const templates = defaultTemplates();
  const byId = Object.fromEntries(templates.map((t) => [t.id, t]));
  const hist = (list) => list.map(([hoursAgo, text], i) => ({ id: `h${i}-${hoursAgo}`, at: now - hoursAgo * H, text }));

  const ins = (id, tplId, ref, refLabel, rollId, inspector, hoursAgo, values, result, ncrId = "") => {
    const tpl = byId[tplId];
    return {
      id, templateId: tpl.id, type: tpl.type, process: tpl.process, title: tpl.name,
      ref, refLabel, rollId, inspector, at: now - hoursAgo * H,
      readings: makeReadings(tpl, values), result, note: "", ncrId,
    };
  };

  const J42 = ["JOB-2026-0142", "JOB-2026-0142 - Snack Pouch 180x250"];
  const J39 = ["JOB-2026-0139", "JOB-2026-0139 - Laminated Roll PET+PE"];
  const J21 = ["JOB-2026-0121", "JOB-2026-0121 - Snack Pouch 100x180"];

  const explicit = [
    ins("INS-0001", "TPL-IQC", "MAT-001", "MAT-001 - PET film 12 micron", "RM-00841", "QC Inspector", 300, [1.2, 0.5, 0.3, "Pass", "Pass", "Pass"], "Passed"),
    ins("INS-0002", "TPL-IQC", "MAT-003", "MAT-003 - BOPP film 20 micron", "RM-00850", "QC Inspector", 72, [7.5, 0.8, -0.5, "Pass", "Pass", "Pass"], "On hold", "NCR-0002"),
    ins("INS-0003", "TPL-PRT", J39[0], J39[1], "", "QC Inspector", 54, [0.55, 1.4, "Pass", "Fail"], "On hold", "NCR-0001"),
    ins("INS-0004", "TPL-PRT", J42[0], J42[1], "PR-00201", "Anitha", 5, [0.2, 0.9, "Pass", "Pass"], "Passed"),
    ins("INS-0005", "TPL-LAM", J42[0], J42[1], "LR-00301", "Kiran", 4, [3.8, 2.6, 4, "Pass"], "Passed"),
    ins("INS-0006", "TPL-SLT", J42[0], J42[1], "SR-00401", "Kiran", 3, [360.2, "Pass", "Pass"], "Passed"),
    ins("INS-0007", "TPL-POU", J21[0], J21[1], "", "QC Inspector", 220, [180.1, 249.8, 17, "Fail"], "Failed", "NCR-0003"),
    ins("INS-0008", "TPL-POU", J21[0], J21[1], "", "QC Inspector", 190, [180, 250, 26, "Pass"], "Passed"),
    ins("INS-0009", "TPL-FIN", J21[0], J21[1], "", "Anitha", 180, [4790, "Pass", "Pass", "Pass", "Pass", "Pass"], "Passed"),
    ins("INS-0010", "TPL-PRT", J42[0], J42[1], "", "Anitha", 28, [0.28, 1.9, "Pass", "Pass"], "Passed"),
  ];

  // Extra passed sheets so the first-pass yield looks realistic
  const pool = ["TPL-EXT", "TPL-PRT", "TPL-LAM", "TPL-CUR", "TPL-SLT", "TPL-POU", "TPL-FIN"];
  const jobPool = [J21, J42, J39];
  const people = ["QC Inspector", "Anitha", "Kiran"];
  const extra = Array.from({ length: 14 }, (_, i) => {
    const tpl = byId[pool[i % pool.length]];
    const [ref, label] = jobPool[i % jobPool.length];
    const values = tpl.params.map((p) => (p.kind === "check" ? "Pass" : Number(p.target)));
    return ins(`INS-${pad(11 + i, 4)}`, tpl.id, ref, label, "", people[i % people.length], 40 + i * 9, values, "Passed");
  });

  const ncrs = [
    {
      id: "NCR-0001", title: "Registration error and print defects", process: "Printing", defectType: D2,
      jobId: "JOB-2026-0139", product: "Laminated Roll PET+PE", material: "", rollId: "",
      qtyAffected: 1700, uom: "units",
      description: "Registration error: 0.55 mm (allowed 0 to 0.3); No print defects: Fail",
      reportedBy: "QC Inspector", reportedAt: now - 52 * H, stage: "Investigating", holdPlaced: true,
      rootCause: "", disposition: "", approvedBy: "", inspectionId: "INS-0003",
      history: hist([[50, "Investigation started"], [52, "NCR reported"]]),
    },
    {
      id: "NCR-0002", title: "Thickness difference from ordered out of range", process: "Incoming", defectType: D1,
      jobId: "", product: "", material: "BOPP film 20 micron", rollId: "RM-00850",
      qtyAffected: 480, uom: "kg",
      description: "Thickness difference from ordered: 7.5 % (allowed -5 to 5)",
      reportedBy: "QC Inspector", reportedAt: now - 70 * H, stage: "Decision", holdPlaced: true,
      rootCause: "Supplier extruded the batch thicker than ordered", disposition: "", approvedBy: "",
      inspectionId: "INS-0002",
      history: hist([[40, "Root cause recorded: supplier extruded the batch thicker than ordered"], [60, "Investigation started"], [70, "NCR reported"]]),
    },
    {
      id: "NCR-0003", title: "Seal strength and seal quality failed", process: "Pouching", defectType: D3,
      jobId: "JOB-2026-0121", product: "Snack Pouch 100x180", material: "", rollId: "",
      qtyAffected: 2400, uom: "units",
      description: "Seal strength: 17 N/15mm (allowed 20 to 40); Seals are even, no wrinkles or leaks: Fail",
      reportedBy: "QC Inspector", reportedAt: now - 9 * 24 * H, stage: "Closed", holdPlaced: true,
      rootCause: "Seal temperature drifted low after a material change", disposition: "Rework",
      approvedBy: "QC Manager", closedAt: now - 7 * 24 * H, inspectionId: "INS-0007",
      history: hist([[7 * 24, "Closed: Rework. Approved by QC Manager"], [8 * 24, "Root cause recorded: seal temperature drifted low"], [9 * 24, "NCR reported"]]),
    },
  ];

  const capas = [
    { id: "CAPA-0001", ncrId: "NCR-0002", kind: "Corrective", action: "Return lot AF-1109 to Apex Films and ask for a replacement", owner: "Purchase Manager", due: d(3), status: "In progress", doneOn: "" },
    { id: "CAPA-0002", ncrId: "NCR-0002", kind: "Preventive", action: "Ask Apex Films for a thickness certificate with every delivery", owner: "QC Manager", due: d(10), status: "Open", doneOn: "" },
    { id: "CAPA-0003", ncrId: "NCR-0001", kind: "Corrective", action: "Re-register the print job and re-run the affected rolls", owner: "Production Manager", due: d(-1), status: "In progress", doneOn: "" },
    { id: "CAPA-0004", ncrId: "NCR-0003", kind: "Corrective", action: "Rework the sealed pouches", owner: "Production Manager", due: d(-7), status: "Done", doneOn: d(-7) },
    { id: "CAPA-0005", ncrId: "NCR-0003", kind: "Preventive", action: "Check seal temperature every 2 hours", owner: "Production Manager", due: d(-3), status: "Done", doneOn: d(-4) },
  ];

  const complaints = [
    {
      id: "CMP-0001", customer: "ABC Foods", product: "Snack Pouch 180x250", invoice: "INV-101",
      batch: "FG-00501", qty: 2000, defect: "Poor sealing on some pouches", date: d(-3), photos: 3,
      stage: "Investigating", investigation: "", corrective: "", resolution: "Not decided", cost: 0,
      ncrId: "", closedOn: "",
    },
    {
      id: "CMP-0002", customer: "XYZ Snacks", product: "Laminated Roll PET+PE", invoice: "INV-092",
      batch: "LR-00301", qty: 300, defect: "Bubbles in the lamination", date: d(-20), photos: 2,
      stage: "Closed", investigation: "Air was trapped during lamination on one side of the roll",
      corrective: "Adjust the nip pressure and add a bubble check every 30 minutes",
      resolution: "Replacement", cost: 18000, ncrId: "", closedOn: d(-12),
    },
  ];

  return { templates, inspections: [...explicit, ...extra], ncrs, capas, complaints };
}