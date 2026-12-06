import { seedFinance, expense, loanDisburse, loanOpening, emiPayment } from "./financeActions";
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

// Saves the books and returns the number of the newest journal entry, for example JV-0031
function write(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: ignore */
  }
  return s.journal[s.journal.length - 1].id;
}

export const postExpense = (args) => write(expense(readFinance(), args));

export const postLoanDisbursement = (args) => write(loanDisburse(readFinance(), args));

// If the loan is older than the books, its unpaid balance is recorded first, then the EMI
export function postLoanEmi({ openingPrincipal = 0, ...args }) {
  let s = readFinance();
  if (openingPrincipal > 0) s = loanOpening(s, { date: args.date, loanNo: args.loanNo, amount: openingPrincipal });
  return write(emiPayment(s, args));
}