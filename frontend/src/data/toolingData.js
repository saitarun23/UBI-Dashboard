import { machines } from "./planningData";
import { approvedArtworkVersion } from "../utils/artwork";

export const stages = ["In making", "Inspection", "Available", "Issued", "Repair", "Retired"];

export const stageTone = {
  "In making": "blue",
  Inspection: "yellow",
  Available: "green",
  Issued: "orange",
  Repair: "rose",
  Retired: "indigo",
};

export const stageText = {
  "In making": "Being engraved and plated by the vendor.",
  Inspection: "Being checked before it is accepted.",
  Available: "In the rack, ready to fit on a machine.",
  Issued: "Fitted on a printing machine.",
  Repair: "Damaged. Waiting for repair.",
  Retired: "No longer used.",
};

export const conditions = ["New", "Good", "Worn", "Damaged"];
export const issueConditions = ["New", "Good", "Worn"];
export const returnConditions = ["Good", "Worn", "Damaged"];
export const owners = ["Company", "Customer"];
export const plateTypes = ["Photopolymer", "Digital photopolymer", "Rubber"];
export const PLATE_LIFE = 10; // a plate is replaced after about 10 runs

export const locations = [
  "Rack A1",
  "Rack A2",
  "Rack A3",
  "Rack B1",
  "Rack B2",
  "Plate Cabinet 1",
  "Plate Cabinet 2",
  "At vendor",
];

export const colourHex = {
  Yellow: "#fbbf24",
  Magenta: "#e879f9",
  Cyan: "#22d3ee",
  Black: "#1f2937",
  White: "#f1f5f9",
  Orange: "#fb923c",
  Green: "#34d399",
  Red: "#f87171",
  Blue: "#3b82f6",
  Special: "#a855f7",
};
export const colourNames = Object.keys(colourHex);
export const defaultColours = [
  "Yellow", "Magenta", "Cyan", "Black", "White", "Orange", "Green", "Red", "Blue", "Special",
];

// Which printing machines can take a set
export const printingMachines = machines.filter((m) => m.process === "Printing").map((m) => m.name);
export const scopeOptions = ["All printing machines", ...printingMachines.map((n) => `${n} only`)];
export const scopeToMachines = (label) =>
  label === "All printing machines" ? printingMachines : [String(label).replace(" only", "")];
export const machinesToScope = (list) =>
  !list || list.length === 0 || list.length >= printingMachines.length
    ? "All printing machines"
    : `${list[0]} only`;

export const fmtWhen = (ms) =>
  new Date(ms).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

export const setCost = (set) => (set.cylinders || []).reduce((s, c) => s + Number(c.cost || 0), 0);

// One status for the whole set, worked out from its cylinders
export function setHealth(set) {
  const cyl = set.cylinders || [];
  const n = cyl.length;
  if (n === 0) return { key: "empty", label: "No cylinders yet", tone: "indigo" };
  const count = (s) => cyl.filter((c) => c.status === s).length;
  if (count("Retired") === n) return { key: "retired", label: "Retired", tone: "indigo" };
  if (count("Issued") === n) return { key: "issued", label: "Issued to machine", tone: "orange" };
  if (count("Issued") > 0) return { key: "partial", label: "Partly issued", tone: "yellow" };
  if (count("Repair") > 0) return { key: "repair", label: "Needs repair", tone: "rose" };
  if (count("In making") + count("Inspection") > 0) return { key: "making", label: "Being made", tone: "blue" };
  if (count("Available") === n) return { key: "ready", label: "Complete and ready", tone: "green" };
  return { key: "incomplete", label: "Incomplete", tone: "yellow" };
}

// Reasons a set cannot be issued. Machine checks run only when a machine is given.
export function issueBlockers(set, machine, sets) {
  const list = [];
  const cyl = set.cylinders || [];

  if (cyl.length === 0) list.push("This set has no cylinders.");

  const notReady = cyl.filter((c) => c.status !== "Available");
  if (notReady.length > 0) {
    list.push(
      `${notReady.length} cylinder${notReady.length > 1 ? "s are" : " is"} not ready: ${notReady
        .map((c) => `${c.id} (${c.status})`)
        .join(", ")}.`
    );
  }

  const approved = approvedArtworkVersion(set.productId);
  if (approved && approved !== set.artworkVersion) {
    list.push(
      `This set was engraved for artwork ${set.artworkVersion}, but the approved version is ${approved}.`
    );
  }

  if (machine) {
    if (!(set.machines || []).includes(machine)) {
      list.push(`${machine} cannot take this set. It fits: ${(set.machines || []).join(", ")}.`);
    }
    const busy = sets.find(
      (s) =>
        s.id !== set.id &&
        s.issue &&
        s.issue.machine === machine &&
        s.cylinders.some((c) => c.status === "Issued")
    );
    if (busy) list.push(`${machine} already has ${busy.id} fitted. Return that set first.`);
  }

  return list;
}

/* ---------------- Starting data ---------------- */

const pad4 = (n) => String(n).padStart(4, "0");
const pick = (v, i) => (Array.isArray(v) ? v[i] : v);

const cyls = (start, colours, o) =>
  colours.map((colour, i) => ({
    id: `CYL-${pad4(start + i)}`,
    number: i + 1,
    colour,
    status: pick(o.status, i),
    condition: pick(o.condition, i),
    cost: o.cost,
    usage: o.usage,
    engraving: o.engraving,
  }));

export function seedTooling() {
  const now = Date.now();
  const H = 3600000;
  const eight = ["Yellow", "Magenta", "Cyan", "Black", "White", "Orange", "Green", "Special"];
  const six = ["Yellow", "Magenta", "Cyan", "Black", "White", "Special"];
  const five = ["Yellow", "Magenta", "Cyan", "Black", "White"];

  const sets = [
    {
      id: "CYL-SET-0082", customer: "ABC Foods", product: "ABC Foods Snack Pouch", productId: "PRD-000125",
      artworkVersion: "V2", ownership: "Company", location: "Rack A1", machines: printingMachines,
      diameter: 150, repeat: 471, faceWidth: 700, engravingVendor: "Sri Gravures", platingVendor: "Kiran Platers",
      toolingCharge: 60000,
      issue: { jobId: "JOB-2026-0142", machine: "Printing 01", issuedAt: now - 3 * H, issuedBy: "Raju", receivedBy: "Ravi", condition: "Good" },
      cylinders: cyls(821, eight, { status: "Issued", condition: "Good", cost: 9500, usage: 12, engraving: "Gravure 60 l/cm" }),
    },
    {
      id: "CYL-SET-0087", customer: "XYZ Snacks", product: "XYZ Snacks Laminated Roll", productId: "PRD-000126",
      artworkVersion: "V1", ownership: "Company", location: "Rack A2", machines: printingMachines,
      diameter: 150, repeat: 471, faceWidth: 700, engravingVendor: "Sri Gravures", platingVendor: "Kiran Platers",
      toolingCharge: 42000,
      issue: { jobId: "JOB-2026-0139", machine: "Printing 02", issuedAt: now - 2 * H, issuedBy: "Raju", receivedBy: "Anil", condition: "Good" },
      cylinders: cyls(831, six, { status: "Issued", condition: "Good", cost: 9000, usage: 5, engraving: "Gravure 60 l/cm" }),
    },
    {
      id: "CYL-SET-0091", customer: "XYZ Snacks", product: "Chips Pouch 90g", productId: "",
      artworkVersion: "V1", ownership: "Customer", location: "Rack A3", machines: printingMachines,
      diameter: 150, repeat: 471, faceWidth: 700, engravingVendor: "Sri Gravures", platingVendor: "Kiran Platers",
      toolingCharge: 0, issue: null,
      cylinders: cyls(841, eight, { status: "Available", condition: "Good", cost: 9500, usage: 2, engraving: "Gravure 60 l/cm" }),
    },
    {
      id: "CYL-SET-0095", customer: "ABC Foods", product: "Snack Pouch 100x180", productId: "",
      artworkVersion: "V3", ownership: "Company", location: "Rack B1", machines: ["Printing 01"],
      diameter: 130, repeat: 408, faceWidth: 600, engravingVendor: "Sri Gravures", platingVendor: "Kiran Platers",
      toolingCharge: 51000, issue: null,
      cylinders: cyls(851, six, {
        status: ["Available", "Repair", "Available", "Available", "Available", "Available"],
        condition: ["Worn", "Damaged", "Worn", "Worn", "Worn", "Worn"],
        cost: 8500, usage: 18, engraving: "Gravure 55 l/cm",
      }),
    },
    {
      id: "CYL-SET-0102", customer: "Green Valley Pickles", product: "Pickle Pouch 200g", productId: "PRD-000128",
      artworkVersion: "V1", ownership: "Company", location: "At vendor", machines: printingMachines,
      diameter: 140, repeat: 440, faceWidth: 650, engravingVendor: "Sri Gravures", platingVendor: "Kiran Platers",
      toolingCharge: 0, issue: null,
      cylinders: cyls(861, five, {
        status: ["In making", "In making", "In making", "Inspection", "Inspection"],
        condition: "New", cost: 9000, usage: 0, engraving: "Gravure 60 l/cm",
      }),
    },
  ];

  const plate = (id, colour, status, condition, usageCount) => ({
    id, customer: "Sri Dairy", product: "Milk Pouch 500ml", colour, artworkVersion: "V1",
    plateType: "Photopolymer", thickness: 1.14, size: "550 x 320 mm", sleeve: "Sleeve 350 mm",
    plateMaker: "Anand Plates", cost: 6800, location: "Plate Cabinet 1", status, condition, usageCount,
  });

  const plates = [
    plate("PLT-0041", "Cyan", "Available", "Good", 3),
    plate("PLT-0042", "Magenta", "Available", "Good", 3),
    plate("PLT-0043", "Yellow", "Available", "Good", 3),
    plate("PLT-0044", "Black", "Repair", "Damaged", 7),
    plate("PLT-0045", "White", "In making", "New", 0),
  ];

  const history = [
    { id: "H5", at: now - 2 * H, action: "Issued", setId: "CYL-SET-0087", cylinder: "", jobId: "JOB-2026-0139", machine: "Printing 02", by: "Raju", note: "Received by Anil. Condition Good" },
    { id: "H4", at: now - 3 * H, action: "Issued", setId: "CYL-SET-0082", cylinder: "", jobId: "JOB-2026-0142", machine: "Printing 01", by: "Raju", note: "Received by Ravi. Condition Good" },
    { id: "H3", at: now - 25 * H, action: "Moved to Repair", setId: "CYL-SET-0095", cylinder: "CYL-0852", jobId: "", machine: "", by: "", note: "From Available" },
    { id: "H2", at: now - 26 * H, action: "Returned", setId: "CYL-SET-0095", cylinder: "", jobId: "JOB-2026-0121", machine: "Printing 01", by: "Ravi", note: "Cleaning: Cleaned. 1 damaged" },
    { id: "H1", at: now - 50 * H, action: "Set created", setId: "CYL-SET-0102", cylinder: "", jobId: "", machine: "", by: "", note: "5 cylinders ordered" },
  ];

  return { sets, plates, history };
}