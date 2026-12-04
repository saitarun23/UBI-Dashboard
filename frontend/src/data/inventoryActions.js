import { todayISO } from "../utils/dates";

const uid = () => Math.random().toString(36).slice(2, 7);
const pad = (n, w) => String(n).padStart(w, "0");
const round3 = (n) => Math.round(Number(n) * 1000) / 1000;

const maxNo = (ids) =>
  ids.reduce((hi, id) => {
    const n = parseInt(String(id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);

export const nextItemId = (items) => `MAT-${pad(maxNo(items.map((i) => i.id)) + 1, 3)}`;
export const nextRollId = (rolls, prefix) =>
  `${prefix}-${pad(
    maxNo(rolls.filter((r) => String(r.id).startsWith(`${prefix}-`)).map((r) => r.id)) + 1,
    5
  )}`;
const nextLotId = (state) => `LOT-${pad(state.seq.lot + 1, 4)}`;
const nextGrnId = (state) => `GRN-2026-${pad(state.seq.grn + 1, 4)}`;

const log = (state, entry) => ({
  ...state,
  ledger: [
    { id: `E${entry.at}${uid()}`, lotId: "", fromBin: "", toBin: "", ref: "", by: "", note: "", ...entry },
    ...state.ledger,
  ].slice(0, 400),
});

// Two lots are the same stock if item, batch, bin and status all match
const sameStock = (a, b) =>
  a.itemId === b.itemId && a.batch === b.batch && a.status === b.status && a.binId === b.binId;

/* ---------- Items ---------- */
export const createItem = (state, item) => ({ ...state, items: [item, ...state.items] });
export const updateItem = (state, id, patch) => ({
  ...state,
  items: state.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
});
export const deleteItem = (state, id) => ({ ...state, items: state.items.filter((i) => i.id !== id) });

/* ---------- Receiving (GRN) ---------- */
export function receiveGoods(state, d, at) {
  const item = state.items.find((i) => i.id === d.itemId);
  if (!item) return { state, grnId: "", lotId: "" };

  const grnId = nextGrnId(state);
  const accepted = d.qc === "Rejected" ? 0 : Math.max(0, round3(d.received - d.rejected));
  let next = { ...state, seq: { ...state.seq, grn: state.seq.grn + 1 } };
  let lotId = "";

  if (accepted > 0) {
    const incoming = {
      id: nextLotId(next),
      itemId: item.id,
      batch: d.supplierBatch,
      supplier: d.supplier,
      qty: accepted,
      binId: d.binId,
      status: d.qc === "On hold" ? "Quarantine" : "Available",
      receivedOn: todayISO(),
      grn: grnId,
    };
    const existing = next.lots.find((l) => sameStock(l, incoming));
    if (existing) {
      lotId = existing.id;
      next = {
        ...next,
        lots: next.lots.map((l) =>
          l.id === existing.id ? { ...l, qty: round3(l.qty + accepted) } : l
        ),
      };
    } else {
      lotId = incoming.id;
      next = { ...next, seq: { ...next.seq, lot: next.seq.lot + 1 }, lots: [incoming, ...next.lots] };
    }
  }

  const note =
    d.qc === "Rejected"
      ? `Whole delivery rejected (${d.received} received). PO ${d.po}`
      : `${d.qc}. ${d.rejected > 0 ? `${d.rejected} rejected. ` : ""}PO ${d.po}`;

  next = log(next, {
    at,
    type: "Receipt",
    itemId: item.id,
    itemName: item.name,
    lotId,
    qty: accepted,
    uom: item.uom,
    toBin: accepted > 0 ? d.binId : "",
    ref: grnId,
    by: d.by,
    note,
  });
  return { state: next, grnId, lotId };
}

/* ---------- Issue to a job ---------- */
export function issueStock(state, lotId, qty, d, at) {
  const lot = state.lots.find((l) => l.id === lotId);
  const item = lot ? state.items.find((i) => i.id === lot.itemId) : null;
  if (!lot || !item) return state;

  const amount = Math.min(round3(qty), lot.qty);
  const left = round3(lot.qty - amount);
  const lots =
    left <= 0
      ? state.lots.filter((l) => l.id !== lotId)
      : state.lots.map((l) => (l.id === lotId ? { ...l, qty: left } : l));

  return log({ ...state, lots }, {
    at,
    type: "Issue",
    itemId: item.id,
    itemName: item.name,
    lotId,
    qty: -amount,
    uom: item.uom,
    fromBin: lot.binId,
    ref: d.ref,
    by: d.by,
    note: left <= 0 ? "Lot used up" : `${left} ${item.uom} left in the lot`,
  });
}

/* ---------- Transfer between bins ---------- */
export function transferLot(state, lotId, qty, toBin, by, at) {
  const lot = state.lots.find((l) => l.id === lotId);
  const item = lot ? state.items.find((i) => i.id === lot.itemId) : null;
  if (!lot || !item) return state;

  const amount = Math.min(round3(qty), lot.qty);
  const whole = amount >= lot.qty;
  const moved = { ...lot, qty: amount, binId: toBin };
  const dest = state.lots.find((l) => l.id !== lot.id && sameStock(l, moved));

  let lots = whole
    ? state.lots.filter((l) => l.id !== lot.id)
    : state.lots.map((l) => (l.id === lot.id ? { ...l, qty: round3(l.qty - amount) } : l));
  let seq = state.seq;
  let finalId;

  if (dest) {
    finalId = dest.id;
    lots = lots.map((l) => (l.id === dest.id ? { ...l, qty: round3(l.qty + amount) } : l));
  } else if (whole) {
    finalId = lot.id;
    lots = [{ ...lot, binId: toBin }, ...lots];
  } else {
    seq = { ...seq, lot: seq.lot + 1 };
    finalId = `LOT-${pad(seq.lot, 4)}`;
    lots = [{ ...moved, id: finalId }, ...lots];
  }

  return log({ ...state, lots, seq }, {
    at,
    type: "Transfer",
    itemId: item.id,
    itemName: item.name,
    lotId: finalId,
    qty: amount,
    uom: item.uom,
    fromBin: lot.binId,
    toBin,
    by,
    note: whole ? "Whole lot moved" : "Part of the lot moved",
  });
}

/* ---------- Stock count correction ---------- */
export function adjustLot(state, lotId, counted, reason, by, at) {
  const lot = state.lots.find((l) => l.id === lotId);
  const item = lot ? state.items.find((i) => i.id === lot.itemId) : null;
  if (!lot || !item) return state;

  const diff = round3(counted - lot.qty);
  if (diff === 0) return state;

  const lots =
    counted <= 0
      ? state.lots.filter((l) => l.id !== lotId)
      : state.lots.map((l) => (l.id === lotId ? { ...l, qty: round3(counted) } : l));

  return log({ ...state, lots }, {
    at,
    type: "Adjustment",
    itemId: item.id,
    itemName: item.name,
    lotId,
    qty: diff,
    uom: item.uom,
    fromBin: lot.binId,
    by,
    note: reason,
  });
}

/* ---------- Quarantine and release ---------- */
export function setLotStatus(state, lotId, status, by, at) {
  const lot = state.lots.find((l) => l.id === lotId);
  const item = lot ? state.items.find((i) => i.id === lot.itemId) : null;
  if (!lot || !item || lot.status === status) return state;

  return log(
    { ...state, lots: state.lots.map((l) => (l.id === lotId ? { ...l, status } : l)) },
    {
      at,
      type: status === "Available" ? "Release" : "Quarantine",
      itemId: item.id,
      itemName: item.name,
      lotId,
      qty: 0,
      uom: item.uom,
      fromBin: lot.binId,
      by,
      note: `${lot.status} to ${status}`,
    }
  );
}

/* ---------- Rolls ---------- */
export const createRoll = (state, roll) => ({ ...state, rolls: [roll, ...state.rolls] });
export const updateRoll = (state, id, patch) => ({
  ...state,
  rolls: state.rolls.map((r) => (r.id === id ? { ...r, ...patch } : r)),
});
export const deleteRoll = (state, id) => ({ ...state, rolls: state.rolls.filter((r) => r.id !== id) });
export const holdRolls = (state, ids) => ({
  ...state,
  rolls: state.rolls.map((r) =>
    ids.includes(r.id) && r.qc === "Passed" ? { ...r, qc: "On hold" } : r
  ),
});