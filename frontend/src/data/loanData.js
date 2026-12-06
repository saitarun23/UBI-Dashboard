import { addDays, todayISO, diffDays } from "../utils/dates";
import { shiftMonth } from "./hrData";

/* ---------- Lists (blueprint Module 15) ---------- */
export const bankNames = ["HDFC Bank", "SBI Bank", "ICICI Bank", "Axis Bank", "Canara Bank"];
export const loanKinds = ["Term loan", "Working capital loan", "Vehicle loan", "Equipment loan", "Other"];
export const payModes = ["NEFT", "RTGS", "Cheque", "Auto debit (ECS)"];
export const palette = ["#4d8dff", "#fb923c", "#a855f7", "#2dd4bf", "#f472b6", "#fbbf24"];
export const DUE_SOON = 7; // an EMI due within this many days is flagged

/* ---------- The maths ---------- */
// The fixed monthly payment of a loan: P x r x (1 + r)^n / ((1 + r)^n - 1)
export function emiOf(amount, rate, months) {
  const r = rate / 1200;
  if (r === 0) return Math.round(amount / months);
  const f = Math.pow(1 + r, months);
  return Math.round((amount * r * f) / (f - 1));
}

// Every instalment of a loan. Early on most of the EMI is interest. Later most of it is principal.
export function scheduleOf(loan) {
  const emi = emiOf(loan.amount, loan.rate, loan.tenure);
  const start = loan.disbursed.slice(0, 7);
  const r = loan.rate / 1200;
  const rows = [];
  let bal = loan.amount;
  for (let n = 1; n <= loan.tenure; n++) {
    const interest = Math.round(bal * r);
    const principal = n === loan.tenure ? bal : emi - interest;
    bal -= principal;
    rows.push({ n, due: `${shiftMonth(start, n)}-${String(loan.dueDay).padStart(2, "0")}`, emi: principal + interest, principal, interest, balance: bal });
  }
  return rows;
}

// Where one loan stands today
export function loanStats(loan, paid) {
  const rows = scheduleOf(loan);
  const done = paid[loan.id] || {};
  const paidRows = rows.filter((r) => done[r.n]);
  const next = rows.find((r) => !done[r.n]) || null;
  const outstanding = paidRows.length ? rows[paidRows.length - 1].balance : loan.amount;
  const days = next ? diffDays(next.due, todayISO()) : null; // negative means overdue
  return {
    rows,
    done,
    next,
    days,
    outstanding,
    paidCount: paidRows.length,
    emi: rows[0].emi,
    interestPaid: paidRows.reduce((t, r) => t + r.interest, 0),
    interestTotal: rows.reduce((t, r) => t + r.interest, 0),
    repaidPct: ((loan.amount - outstanding) / loan.amount) * 100,
    closed: !next,
    status: !next ? "Closed" : days < 0 ? "Overdue" : days <= DUE_SOON ? "Due soon" : "On track",
  };
}

export const colorOf = (loans, id) => palette[Math.max(0, loans.findIndex((l) => l.id === id)) % palette.length];

export const nextLoanId = (list) => {
  const max = list.reduce((hi, x) => Math.max(hi, parseInt(String(x.id).split("-").pop(), 10) || 0), 0);
  return `LN-${String(max + 1).padStart(3, "0")}`;
};

/* ---------- Starting data ---------- */
export function seedLoans() {
  const t = todayISO();
  const docs = (...names) => names.map((name) => ({ name, ok: true }));
  const loans = [
    { id: "LN-001", bank: "HDFC Bank", kind: "Term loan", amount: 2500000, rate: 9.5, tenure: 60, disbursed: addDays(t, -420), dueDay: 5, purpose: "Printing machine purchase", asset: "Printing machine 02", accountNo: "XXXX 7781", booked: false, docs: docs("Sanction letter", "Loan agreement", "Repayment schedule", "Hypothecation deed") },
    { id: "LN-002", bank: "SBI Bank", kind: "Working capital loan", amount: 1000000, rate: 10.25, tenure: 36, disbursed: addDays(t, -240), dueDay: 12, purpose: "Raw material working capital", asset: "", accountNo: "XXXX 3340", booked: false, docs: docs("Sanction letter", "Loan agreement", "Stock statement") },
    { id: "LN-003", bank: "ICICI Bank", kind: "Equipment loan", amount: 600000, rate: 9, tenure: 48, disbursed: addDays(t, -600), dueDay: 20, purpose: "Forklift purchase", asset: "Forklift FL-02", accountNo: "XXXX 9015", booked: false, docs: docs("Sanction letter", "Loan agreement") },
  ];

  // Instalments that fell due more than 10 days ago were already paid. A newer one is still waiting.
  const cutoff = addDays(t, -10);
  const paid = {};
  loans.forEach((l) => {
    paid[l.id] = {};
    scheduleOf(l).forEach((r) => {
      if (r.due < cutoff) paid[l.id][r.n] = { date: r.due, bank: "1010", jv: "Before these books" };
    });
  });
  return { loans, paid };
}