import { seedFinance, expense } from "./financeActions";
import { net } from "./financeData";

// Lets other modules post to the Finance books. Both modules save in the browser,
// so this reads Finance's saved data, adds the entry and saves it back.
const KEY = "erp.finance.v1";

const valid = (s) =>
  s &&
  Array.isArray(s.journal) &&
  Array.isArray(s.invoices) &&
  Array.isArray(s.bills) &&
  Array.isArray(s.receipts) &&
  Array.isArray(s.payments) &&
  s.cleared &&
  typeof s.cleared === "object";

export function readFinance() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY));
    if (valid(p)) return p;
  } catch {
    /* fall back to the starting data */
  }
  return seedFinance();
}

export const balanceOf = (code) => net(readFinance().journal, code);

// Returns the journal number, for example JV-0031
export function postExpense(args) {
  const next = expense(readFinance(), args);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: ignore */
  }
  return next.journal[next.journal.length - 1].id;
}