import { addDays, todayISO, diffDays } from "../utils/dates";

/* ---------- Placeholders to confirm with the accountant ---------- */
export const GST_RATE = 0.18; // the blueprint says tax rates must come from tax settings, not the UI

/* ---------- Chart of accounts (a small starter set) ---------- */
export const chart = [
  { code: "1000", name: "Cash in hand", type: "Asset" },
  { code: "1010", name: "HDFC Bank, current account", type: "Asset" },
  { code: "1020", name: "SBI Bank, savings account", type: "Asset" },
  { code: "1100", name: "Accounts receivable", type: "Asset" },
  { code: "1300", name: "GST input credit", type: "Asset" },
  { code: "1400", name: "Advances paid to suppliers", type: "Asset" },
  { code: "2000", name: "Accounts payable", type: "Liability" },
  { code: "2100", name: "GST output payable", type: "Liability" },
  { code: "2300", name: "Advances from customers", type: "Liability" },
  { code: "3000", name: "Owner's capital", type: "Equity" },
  { code: "4000", name: "Sales", type: "Income" },
  { code: "5000", name: "Raw material purchases", type: "Expense" },
  { code: "5100", name: "Salaries and wages", type: "Expense" },
  { code: "5200", name: "Electricity", type: "Expense" },
  { code: "5300", name: "Factory rent", type: "Expense" },
  { code: "5400", name: "Gas, diesel and fuel", type: "Expense" },
  { code: "5500", name: "Admin and employee expenses", type: "Expense" },
  { code: "5600", name: "Maintenance and other expenses", type: "Expense" },
  { code: "5300", name: "Factory rent", type: "Expense" },
  { code: "5400", name: "Gas, diesel and fuel", type: "Expense" },
  { code: "5500", name: "Admin and employee expenses", type: "Expense" },
  { code: "5600", name: "Maintenance and other expenses", type: "Expense" },
  { code: "2300", name: "Advances from customers", type: "Liability" },
  { code: "2400", name: "Bank loans", type: "Liability" },
  { code: "5600", name: "Maintenance and other expenses", type: "Expense" },
  { code: "5700", name: "Loan interest (finance cost)", type: "Expense" },
];
export const acctName = (code) => (chart.find((a) => a.code === code) || {}).name || code;
export const acctType = (code) => (chart.find((a) => a.code === code) || {}).type || "";

export const banks = [
  { code: "1000", name: "Cash in hand", kind: "Cash" },
  { code: "1010", name: "HDFC Bank", kind: "Current account" },
  { code: "1020", name: "SBI Bank", kind: "Savings account" },
];
export const bankName = (code) => (banks.find((b) => b.code === code) || {}).name || code;

export const customers = [
  { name: "ABC Foods", limit: 600000 },
  { name: "XYZ Snacks", limit: 500000 },
  { name: "Sri Foods", limit: 500000 },
  { name: "Green Valley Retail", limit: 400000 },
];
export const suppliers = ["Film Supplier", "Ink Supplier", "Adhesive Supplier", "Pellet Traders"];
export const modes = ["NEFT", "RTGS", "UPI", "Cheque", "Cash"];
export const approvers = ["MD / Owner", "Finance Manager"];

/* ---------- Ledger maths ---------- */
// Money the account has taken in minus money it has paid out, debit side positive
export const net = (journal, code, from = "") =>
  journal.reduce((sum, j) => (j.date < from ? sum : sum + j.lines.filter((l) => l.a === code).reduce((t, l) => t + l.dr - l.cr, 0)), 0);

// Assets and expenses grow on the debit side, the rest on the credit side
export const natural = (code, n) => (["Asset", "Expense"].includes(acctType(code)) ? n : -n);

export const docBalance = (d) => d.total - d.paid;

export function docStatus(d) {
  const bal = docBalance(d);
  if (bal <= 0) return { label: "Paid", tone: "green" };
  const late = diffDays(todayISO(), d.due);
  if (late > 0) return { label: `Overdue ${late}d`, tone: "red" };
  return { label: d.paid > 0 ? "Part paid" : "Open", tone: d.paid > 0 ? "blue" : "amber" };
}

// How many days past due (negative means not due yet)
export const daysLate = (d) => diffDays(todayISO(), d.due);

export const agingBuckets = [
  { key: "current", label: "Not due yet", test: (n) => n <= 0, color: "#4ade80" },
  { key: "d30", label: "1 to 30 days late", test: (n) => n >= 1 && n <= 30, color: "#fbbf24" },
  { key: "d60", label: "31 to 60 days late", test: (n) => n >= 31 && n <= 60, color: "#fb923c" },
  { key: "d90", label: "Over 60 days late", test: (n) => n > 60, color: "#f87171" },
];

export const nextNo = (list, prefix) => {
  const max = list.reduce((hi, x) => Math.max(hi, parseInt(String(x.id).split("-").pop(), 10) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(4, "0")}`;
};

export const daysAgo = (n) => addDays(todayISO(), -n);