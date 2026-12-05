import { scrapByName, nextSaleId } from "./wasteData";
import { todayISO } from "../utils/dates";

const uid = () => Math.random().toString(36).slice(2, 7);

// Adds a line to the record's history (newest first)
const note = (r, text, at) =>
  text ? { ...r, history: [{ id: `${at}${uid()}`, at, text }, ...r.history].slice(0, 60) } : r;

export const addRecord = (s, rec, at, text) => ({ ...s, records: [note(rec, text, at), ...s.records] });

export const patchRecord = (s, id, patch, at, text) => ({
  ...s,
  records: s.records.map((r) => (r.id === id ? note({ ...r, ...patch }, text, at) : r)),
});

export const removeRecord = (s, id) => ({ ...s, records: s.records.filter((r) => r.id !== id) });

// Sells every record of one scrap type that is waiting in the scrap store.
// Each record gets its own share of the money, so the report by job stays correct.
export function sellScrap(s, { type, buyer, rate }, at) {
  const price = Number(rate) > 0 ? Number(rate) : scrapByName[type].rate;
  const rows = s.records.filter((r) => r.kind === "Waste" && r.stage === "In scrap stock" && r.scrapType === type);
  if (rows.length === 0) return { state: s, sale: null };

  const saleId = nextSaleId(s.sales);
  const kg = rows.reduce((sum, r) => sum + Number(r.qty), 0);
  const total = Math.round(kg * price);
  const ids = rows.map((r) => r.id);

  const records = s.records.map((r) =>
    ids.includes(r.id)
      ? note(
          { ...r, stage: "Closed", disposal: "Sold", saleId, saleAmount: Math.round(Number(r.qty) * price) },
          `Sold to ${buyer} at ₹${price}/kg (${saleId})`,
          at
        )
      : r
  );

  const sale = { id: saleId, date: todayISO(), buyer, type, kg: Math.round(kg * 10) / 10, rate: price, total, recordIds: ids };
  return { state: { ...s, records, sales: [sale, ...s.sales] }, sale };
}

// Rework that could not be saved becomes ordinary waste (already verified)
export const reworkToScrap = (s, id, at, by) => ({
  ...s,
  records: s.records.map((r) =>
    r.id === id
      ? note(
          {
            ...r,
            kind: "Waste",
            category: "QC rejection",
            scrapType: "Rejected pouches",
            stage: "Verified",
            verifiedBy: by,
            location: "",
            disposal: "",
            saleId: "",
            saleAmount: 0,
          },
          `Rework not possible. Sent to scrap, approved by ${by}`,
          at
        )
      : r
  ),
});
