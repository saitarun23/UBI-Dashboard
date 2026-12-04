import { addDays, todayISO } from "../utils/dates";

export const categories = [
  "Film", "Pellets", "Ink", "Solvent", "Adhesive", "Consumables",
  "Packing", "Spare parts", "WIP rolls", "Finished goods", "Scrap",
];
export const uoms = ["kg", "nos", "m", "ltr"];
export const suppliers = [
  "Apex Films", "Sri Polymers", "Inkra Colours", "Bond Adhesives", "Pack Well Cartons", "Spares Hub",
];
export const qcOptions = ["Accepted", "On hold", "Rejected"];
export const adjustReasons = ["Stock count correction", "Damaged", "Spillage or loss", "Found extra"];
export const movementTypes = ["Receipt", "Issue", "Transfer", "Adjustment", "Quarantine", "Release"];
export const movementTone = {
  Receipt: "green", Issue: "blue", Transfer: "purple",
  Adjustment: "amber", Quarantine: "red", Release: "green",
};

// Which warehouse area each category is kept in
export const categoryZone = {
  Film: "MW", Pellets: "MW", Consumables: "MW", Packing: "MW", "Spare parts": "MW",
  Ink: "INK", Solvent: "ADH", Adhesive: "ADH",
  "WIP rolls": "WIP", "Finished goods": "FG", Scrap: "SCR",
};

// Layout of the warehouse. capacity = number of positions (pallet spaces) in each bin
export const zones = [
  { id: "MW", name: "Main Warehouse", capacity: 4, color: "green", racks: [{ id: "A", levels: 3, bays: 4 }, { id: "B", levels: 3, bays: 4 }] },
  { id: "INK", name: "Ink Store", capacity: 4, color: "pink", racks: [{ id: "A", levels: 2, bays: 4 }] },
  { id: "ADH", name: "Adhesive Store", capacity: 4, color: "orange", racks: [{ id: "A", levels: 2, bays: 3 }] },
  { id: "WIP", name: "WIP Area", capacity: 4, color: "blue", racks: [{ id: "A", levels: 2, bays: 5 }] },
  { id: "FG", name: "Finished Goods", capacity: 6, color: "teal", racks: [{ id: "A", levels: 3, bays: 5 }, { id: "B", levels: 3, bays: 5 }] },
  { id: "SCR", name: "Scrap Area", capacity: 6, color: "yellow", racks: [{ id: "A", levels: 1, bays: 4 }] },
];
export const zoneById = Object.fromEntries(zones.map((z) => [z.id, z]));

const pad2 = (n) => String(n).padStart(2, "0");
export const binId = (zone, rack, level, bay) => `${zone}-${rack}${level}-${pad2(bay)}`;

export const bins = zones.flatMap((z) =>
  z.racks.flatMap((r) =>
    Array.from({ length: r.levels }, (_, i) => i + 1).flatMap((level) =>
      Array.from({ length: r.bays }, (_, i) => i + 1).map((bay) => ({
        id: binId(z.id, r.id, level, bay),
        zone: z.id,
        rack: r.id,
        level,
        bay,
        capacity: z.capacity,
      }))
    )
  )
);
export const binById = Object.fromEntries(bins.map((b) => [b.id, b]));

/* ---------- Space and stock rules ---------- */
export const itemsById = (items) => Object.fromEntries(items.map((i) => [i.id, i]));

// How many bin positions a quantity of an item takes up
export const lotSpaceOf = (item, qty) =>
  item && Number(item.perPos) > 0 ? Number(qty) / Number(item.perPos) : 0;

// binId -> { used positions, lots }
export function usageMap(items, lots) {
  const byId = itemsById(items);
  const map = {};
  lots.forEach((l) => {
    if (!map[l.binId]) map[l.binId] = { used: 0, lots: [] };
    map[l.binId].used += lotSpaceOf(byId[l.itemId], l.qty);
    map[l.binId].lots.push(l);
  });
  return map;
}

export function fillInfo(used, capacity) {
  const pct = capacity > 0 ? (used / capacity) * 100 : 0;
  let key = "empty";
  if (pct > 100.0001) key = "over";
  else if (pct >= 90) key = "full";
  else if (pct >= 60) key = "high";
  else if (pct >= 25) key = "mid";
  else if (pct > 0) key = "low";
  return { pct, key };
}

export const freeIn = (bin, usage) => bin.capacity - (usage[bin.id] ? usage[bin.id].used : 0);
export const homeZone = (item) => categoryZone[item.category] || "MW";

// Bins in the item's own area that have free space, emptiest first
export function binOptions(item, usage, needSpace, excludeId) {
  return bins
    .filter((b) => b.zone === homeZone(item) && b.id !== excludeId)
    .map((b) => ({ bin: b, free: freeIn(b, usage) }))
    .filter((x) => x.free > 0.0001 && x.free + 1e-9 >= needSpace)
    .sort((a, b) => b.free - a.free);
}

export const binLabel = (bin, free) => `${bin.id} - ${free.toFixed(1)} of ${bin.capacity} free`;

export function stockOf(item, lots) {
  const mine = lots.filter((l) => l.itemId === item.id);
  const available = mine.filter((l) => l.status === "Available").reduce((s, l) => s + Number(l.qty), 0);
  const held = mine.filter((l) => l.status !== "Available").reduce((s, l) => s + Number(l.qty), 0);
  return { available, held, total: available + held, lots: mine.length };
}

export function levelStatus(item, available) {
  if (Number(item.reorder) > 0) {
    if (available <= 0) return "Out of stock";
    if (available <= Number(item.reorder)) return "Low";
  }
  return "OK";
}

/* ---------- Roll tracing ---------- */
export const rollTypes = [
  { name: "Raw material reel", prefix: "RM", color: "indigo" },
  { name: "Printed roll", prefix: "PR", color: "blue" },
  { name: "Laminated roll", prefix: "LR", color: "teal" },
  { name: "Slit roll", prefix: "SR", color: "orange" },
  { name: "Finished goods batch", prefix: "FG", color: "green" },
];
export const rollType = Object.fromEntries(rollTypes.map((t) => [t.name, t]));
export const rollQc = ["Passed", "On hold", "Failed"];
export const rollQcTone = { Passed: "green", "On hold": "amber", Failed: "red" };

// Everything a roll was made from (up) and everything made from it (down)
export function lineage(rolls, id) {
  const byId = Object.fromEntries(rolls.map((r) => [r.id, r]));
  const walk = (start, next) => {
    const levels = [];
    const seen = new Set([start]);
    let frontier = [start];
    for (let guard = 0; guard < 20; guard += 1) {
      const found = [];
      frontier.forEach((f) => {
        next(f).forEach((n) => {
          if (byId[n] && !seen.has(n)) {
            seen.add(n);
            found.push(n);
          }
        });
      });
      if (found.length === 0) break;
      levels.push(found.map((x) => byId[x]));
      frontier = found;
    }
    return levels;
  };
  const up = walk(id, (x) => (byId[x] ? byId[x].parents || [] : []));
  const down = walk(id, (x) => rolls.filter((r) => (r.parents || []).includes(x)).map((r) => r.id));
  return { up: up.reverse(), down };
}

export const descendantIds = (rolls, id) =>
  lineage(rolls, id).down.flat().map((r) => r.id);

/* ---------- Starting data ---------- */
export function seedInventory() {
  const now = Date.now();
  const H = 3600000;
  const day = (n) => addDays(todayISO(), -n);

  const item = (n, name, category, uom, rate, reorder, max, perPos) => ({
    id: `MAT-${String(n).padStart(3, "0")}`, name, category, uom, rate, reorder, max, perPos,
  });
  const items = [
    item(1, "PET film 12 micron", "Film", "kg", 28, 800, 5000, 1000),
    item(2, "PE film 78 micron", "Film", "kg", 30, 1000, 6000, 1000),
    item(3, "BOPP film 20 micron", "Film", "kg", 34, 600, 4000, 1000),
    item(4, "Barrier film", "Film", "kg", 36, 400, 2500, 800),
    item(5, "LDPE pellets", "Pellets", "kg", 96, 2000, 12000, 1000),
    item(6, "Printing ink, white", "Ink", "kg", 380, 100, 600, 200),
    item(7, "Printing ink, mixed colours", "Ink", "kg", 505, 80, 500, 150),
    item(8, "Ethyl acetate solvent", "Solvent", "ltr", 95, 200, 1000, 400),
    item(9, "Dry lamination adhesive", "Adhesive", "kg", 250, 150, 800, 300),
    item(10, "Adhesive hardener", "Adhesive", "kg", 310, 60, 300, 150),
    item(11, "Packing carton", "Packing", "nos", 25, 1500, 8000, 1500),
    item(12, "Plastic core 3 inch", "Packing", "nos", 40, 200, 1200, 300),
    item(13, "Doctor blade", "Spare parts", "nos", 450, 10, 60, 40),
    item(14, "Snack Pouch 180x250 (finished)", "Finished goods", "nos", 2.5, 0, 200000, 20000),
    item(15, "Laminated roll PET+PE (WIP)", "WIP rolls", "kg", 70, 0, 5000, 800),
    item(16, "Film trim scrap", "Scrap", "kg", 18, 0, 4000, 1000),
  ];

  const lot = (n, itemId, batch, supplier, qty, bin, status, age, grn) => ({
    id: `LOT-${String(n).padStart(4, "0")}`, itemId, batch, supplier, qty, binId: bin, status, receivedOn: day(age), grn,
  });
  const lots = [
    lot(1, "MAT-001", "AF-1101", "Apex Films", 300, "MW-A1-01", "Available", 12, "GRN-2026-0001"),
    lot(2, "MAT-001", "AF-1108", "Apex Films", 120, "MW-A1-02", "Available", 1, "GRN-2026-0006"),
    lot(3, "MAT-002", "SP-2204", "Sri Polymers", 1800, "MW-A2-01", "Available", 20, "GRN-2026-0002"),
    lot(4, "MAT-002", "SP-2210", "Sri Polymers", 1200, "MW-A2-02", "Available", 8, "GRN-2026-0004"),
    lot(5, "MAT-003", "AF-1102", "Apex Films", 2400, "MW-B1-01", "Available", 15, "GRN-2026-0003"),
    lot(6, "MAT-003", "AF-1109", "Apex Films", 900, "MW-B1-02", "Quarantine", 1, "GRN-2026-0005"),
    lot(7, "MAT-004", "AF-1050", "Apex Films", 700, "MW-B2-01", "Available", 30, "GRN-2026-0001"),
    lot(8, "MAT-005", "SP-3001", "Sri Polymers", 4000, "MW-A3-01", "Available", 25, "GRN-2026-0002"),
    lot(9, "MAT-005", "SP-3004", "Sri Polymers", 3500, "MW-A3-02", "Available", 18, "GRN-2026-0003"),
    lot(10, "MAT-005", "SP-3009", "Sri Polymers", 1500, "MW-A3-03", "Available", 6, "GRN-2026-0004"),
    lot(11, "MAT-006", "IK-501", "Inkra Colours", 240, "INK-A1-01", "Available", 10, "GRN-2026-0003"),
    lot(12, "MAT-007", "IK-522", "Inkra Colours", 70, "INK-A1-02", "Available", 9, "GRN-2026-0004"),
    lot(13, "MAT-008", "BA-210", "Bond Adhesives", 650, "ADH-A1-01", "Available", 14, "GRN-2026-0003"),
    lot(14, "MAT-009", "BA-118", "Bond Adhesives", 180, "ADH-A2-01", "Available", 11, "GRN-2026-0003"),
    lot(15, "MAT-010", "BA-119", "Bond Adhesives", 40, "ADH-A2-02", "Available", 11, "GRN-2026-0003"),
    lot(16, "MAT-011", "PW-77", "Pack Well Cartons", 3200, "MW-B3-01", "Available", 22, "GRN-2026-0002"),
    lot(17, "MAT-011", "PW-79", "Pack Well Cartons", 3000, "MW-B3-02", "Available", 7, "GRN-2026-0004"),
    lot(18, "MAT-012", "PW-12", "Pack Well Cartons", 420, "MW-B3-03", "Available", 16, "GRN-2026-0003"),
    lot(19, "MAT-013", "SH-09", "Spares Hub", 22, "MW-B3-04", "Available", 40, "GRN-2026-0001"),
    lot(20, "MAT-014", "FG-0501", "In house", 45000, "FG-A1-01", "Available", 2, ""),
    lot(21, "MAT-014", "FG-0488", "In house", 60000, "FG-A1-02", "Available", 9, ""),
    lot(22, "MAT-015", "LR-0301", "In house", 1900, "WIP-A1-01", "Available", 1, ""),
    lot(23, "MAT-016", "SC-1120", "In house", 2600, "SCR-A1-01", "Available", 3, ""),
  ];

  const roll = (id, type, description, kg, parents, o = {}) => ({
    id, type, description, kg, parents, job: "", machine: "", supplierBatch: "", location: "", qc: "Passed", ...o,
  });
  const rolls = [
    roll("RM-00841", "Raw material reel", "PET film 12 micron reel", 500, [], { supplierBatch: "AF-1101", location: "MW-A1-01" }),
    roll("RM-00842", "Raw material reel", "PE film 78 micron reel", 500, [], { supplierBatch: "SP-2204", location: "MW-A2-01" }),
    roll("RM-00850", "Raw material reel", "BOPP film 20 micron reel", 480, [], { supplierBatch: "AF-1109", location: "MW-B1-02", qc: "On hold" }),
    roll("PR-00201", "Printed roll", "Snack pouch print, 8 colour", 470, ["RM-00841"], { job: "JOB-2026-0142", machine: "Printing 01", location: "WIP-A1-01" }),
    roll("LR-00301", "Laminated roll", "PET + PE laminate", 900, ["PR-00201", "RM-00842"], { job: "JOB-2026-0142", machine: "Laminator 01", location: "WIP-A1-01" }),
    roll("SR-00401", "Slit roll", "Snack pouch slit roll 360 mm", 300, ["LR-00301"], { job: "JOB-2026-0142", machine: "Slitter 01", location: "WIP-A1-02" }),
    roll("SR-00402", "Slit roll", "Snack pouch slit roll 360 mm", 300, ["LR-00301"], { job: "JOB-2026-0142", machine: "Slitter 01", location: "WIP-A1-02" }),
    roll("SR-00403", "Slit roll", "Snack pouch slit roll 360 mm", 290, ["LR-00301"], { job: "JOB-2026-0142", machine: "Slitter 01", location: "WIP-A1-02" }),
    roll("FG-00501", "Finished goods batch", "Snack Pouch 180x250, 45,000 pouches", 880, ["SR-00401", "SR-00402", "SR-00403"], { job: "JOB-2026-0142", machine: "Pouching 01", location: "FG-A1-01" }),
  ];

  const ledger = [
    { id: "E6", at: now - 1 * H, type: "Issue", itemId: "MAT-001", itemName: "PET film 12 micron", lotId: "LOT-0001", qty: -250, uom: "kg", fromBin: "MW-A1-01", toBin: "", ref: "JOB-2026-0142", by: "Admin", note: "Issued to Printing" },
    { id: "E5", at: now - 5 * H, type: "Receipt", itemId: "MAT-001", itemName: "PET film 12 micron", lotId: "LOT-0002", qty: 120, uom: "kg", fromBin: "", toBin: "MW-A1-02", ref: "GRN-2026-0006", by: "Raju", note: "Accepted" },
    { id: "E4", at: now - 9 * H, type: "Quarantine", itemId: "MAT-003", itemName: "BOPP film 20 micron", lotId: "LOT-0006", qty: 0, uom: "kg", fromBin: "MW-B1-02", toBin: "", ref: "GRN-2026-0005", by: "QC", note: "Thickness out of tolerance" },
    { id: "E3", at: now - 26 * H, type: "Transfer", itemId: "MAT-011", itemName: "Packing carton", lotId: "LOT-0017", qty: 3000, uom: "nos", fromBin: "MW-B3-01", toBin: "MW-B3-02", ref: "", by: "Admin", note: "Made room in the bay" },
    { id: "E2", at: now - 30 * H, type: "Adjustment", itemId: "MAT-006", itemName: "Printing ink, white", lotId: "LOT-0011", qty: -10, uom: "kg", fromBin: "INK-A1-01", toBin: "", ref: "", by: "Admin", note: "Spillage or loss" },
    { id: "E1", at: now - 50 * H, type: "Receipt", itemId: "MAT-005", itemName: "LDPE pellets", lotId: "LOT-0010", qty: 1500, uom: "kg", fromBin: "", toBin: "MW-A3-03", ref: "GRN-2026-0004", by: "Raju", note: "Accepted" },
  ];

  return { items, lots, rolls, ledger, seq: { lot: 23, grn: 6 } };
}