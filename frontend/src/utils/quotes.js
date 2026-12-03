import { quotations as seedQuotations, customers as seedCustomers } from "../data/salesData";
import { nextId } from "./ids";

const QUOTE_KEY = "erp.sales.quotations";
const CUSTOMER_KEY = "erp.sales.customers";

function readList(key, seed) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : seed;
  } catch {
    return seed;
  }
}

// Customer names for the drop-down (same list the Sales page uses)
export const getCustomerNames = () =>
  readList(CUSTOMER_KEY, seedCustomers).map((c) => c.name);

const validTill = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

// New quotation, or a new revision when existingId is given.
// Old revisions are kept and marked "Revised".
export function createQuotation({ existingId, customer, amount }) {
  let list = readList(QUOTE_KEY, seedQuotations);
  let id;
  let rev;

  if (existingId) {
    id = existingId;
    const count = list.filter((q) => q.id === id).length;
    rev = `Rev ${String(count + 1).padStart(2, "0")}`;
    list = list.map((q) => (q.id === id ? { ...q, status: "Revised" } : q));
  } else {
    id = nextId(list, "QUO-2026-", 4);
    rev = "Rev 01";
  }

  const row = {
    id,
    rev,
    customer,
    amount: Math.round(amount),
    validity: validTill(15),
    status: "Draft",
  };

  try {
    localStorage.setItem(QUOTE_KEY, JSON.stringify([row, ...list]));
  } catch {
    /* storage blocked: ignore */
  }
  return row;
}