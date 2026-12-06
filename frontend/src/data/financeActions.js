import { GST_RATE, nextNo, daysAgo } from "./financeData";
import { addDays, todayISO } from "../utils/dates";

/* Every action below adds balanced entries to the journal. Nothing edits a balance directly. */
const post = (s, date, ref, memo, lines) => {
  const live = lines.filter((l) => l.dr || l.cr);
  return { ...s, journal: [...s.journal, { id: nextNo(s.journal, "JV"), date, ref, memo, lines: live }] };
};

export function addInvoice(s, { customer, date = todayISO(), base, terms }) {
  const tax = Math.round(base * GST_RATE);
  const total = base + tax;
  const inv = { id: nextNo(s.invoices, "INV"), customer, date, due: addDays(date, Number(terms)), base, tax, total, paid: 0 };
  const next = post(s, date, inv.id, `Sales invoice to ${customer}`, [
    { a: "1100", dr: total, cr: 0 },
    { a: "4000", dr: 0, cr: base },
    { a: "2100", dr: 0, cr: tax },
  ]);
  return { ...next, invoices: [...s.invoices, inv] };
}

export function addBill(s, { supplier, billNo, date = todayISO(), base, terms }) {
  const tax = Math.round(base * GST_RATE);
  const total = base + tax;
  const bill = { id: nextNo(s.bills, "BILL"), supplier, billNo, date, due: addDays(date, Number(terms)), base, tax, total, paid: 0, approvedBy: "" };
  const next = post(s, date, bill.id, `Purchase bill from ${supplier}`, [
    { a: "5000", dr: base, cr: 0 },
    { a: "1300", dr: tax, cr: 0 },
    { a: "2000", dr: 0, cr: total },
  ]);
  return { ...next, bills: [...s.bills, bill] };
}

export const approveBill = (s, id, by) => ({ ...s, bills: s.bills.map((b) => (b.id === id ? { ...b, approvedBy: by } : b)) });

const spread = (list, alloc, key) => list.map((d) => {
  const a = alloc.find((x) => x.id === d.id);
  return a ? { ...d, [key]: d.paid + a.amount } : d;
});

// Customer receipt: full, part, many invoices at once, or an advance with nothing allocated
export function receive(s, { customer, date = todayISO(), amount, mode, bank, ref, alloc }) {
  const used = alloc.reduce((t, a) => t + a.amount, 0);
  const advance = amount - used;
  const rec = { id: nextNo(s.receipts, "RCT"), date, customer, amount, mode, bank, ref, alloc, advance };
  const next = post(s, date, rec.id, `Receipt from ${customer} (${mode}${ref ? `, ${ref}` : ""})`, [
    { a: bank, dr: amount, cr: 0 },
    { a: "1100", dr: 0, cr: used },
    { a: "2300", dr: 0, cr: advance },
  ]);
  return { ...next, receipts: [...s.receipts, rec], invoices: spread(s.invoices, alloc, "paid") };
}

// Supplier payment, only for approved bills
export function pay(s, { supplier, date = todayISO(), amount, mode, bank, ref, alloc }) {
  const used = alloc.reduce((t, a) => t + a.amount, 0);
  const advance = amount - used;
  const pmt = { id: nextNo(s.payments, "PAY"), date, supplier, amount, mode, bank, ref, alloc, advance };
  const next = post(s, date, pmt.id, `Payment to ${supplier} (${mode}${ref ? `, ${ref}` : ""})`, [
    { a: "2000", dr: used, cr: 0 },
    { a: "1400", dr: advance, cr: 0 },
    { a: bank, dr: 0, cr: amount },
  ]);
  return { ...next, payments: [...s.payments, pmt], bills: spread(s.bills, alloc, "paid") };
}

export const transfer = (s, { from, to, amount, date = todayISO() }) =>
  post(s, date, "Transfer", "Transfer between accounts", [
    { a: to, dr: amount, cr: 0 },
    { a: from, dr: 0, cr: amount },
  ]);

// Pay an expense straight from a bank or cash account. Any tax in the bill goes to GST input credit.
export const expense = (s, { date, acct, amount, bank, memo, tax = 0 }) =>
  post(s, date, "Expense", memo, [
    { a: acct, dr: amount - tax, cr: 0 },
    { a: "1300", dr: tax, cr: 0 },
    { a: bank, dr: 0, cr: amount },
  ]);
export const toggleCleared = (s, key) => ({ ...s, cleared: { ...s.cleared, [key]: !s.cleared[key] } });

// A bank loan arrives in the bank account
export const loanDisburse = (s, { date, loanNo, bank, amount, memo }) =>
  post(s, date, loanNo, memo, [
    { a: bank, dr: amount, cr: 0 },
    { a: "2400", dr: 0, cr: amount },
  ]);

// A loan taken before these books started: record what is still owed, against the owner's capital
export const loanOpening = (s, { date, loanNo, amount }) =>
  post(s, date, loanNo, `Opening balance of loan ${loanNo}`, [
    { a: "3000", dr: amount, cr: 0 },
    { a: "2400", dr: 0, cr: amount },
  ]);

// One EMI. The principal part pays down the loan. Only the interest part is an expense.
export const emiPayment = (s, { date, loanNo, bank, principal, interest, memo }) =>
  post(s, date, loanNo, memo, [
    { a: "2400", dr: principal, cr: 0 },
    { a: "5700", dr: interest, cr: 0 },
    { a: bank, dr: 0, cr: principal + interest },
  ]);

/* ---------- Starting data ---------- */
export function seedFinance() {
  let s = { journal: [], invoices: [], bills: [], receipts: [], payments: [], cleared: {} };
  s = post(s, daysAgo(120), "Opening", "Opening balances", [
    { a: "1010", dr: 2500000, cr: 0 }, { a: "1020", dr: 500000, cr: 0 }, { a: "1000", dr: 50000, cr: 0 }, { a: "3000", dr: 0, cr: 3050000 },
  ]);

  const inv = (customer, ago, base, terms = 30) => (s = addInvoice(s, { customer, date: daysAgo(ago), base, terms }));
  inv("XYZ Snacks", 100, 100000); // far overdue
  inv("ABC Foods", 75, 200000);
  inv("Green Valley Retail", 65, 120000);
  inv("ABC Foods", 50, 250000);
  inv("XYZ Snacks", 40, 180000);
  inv("Sri Foods", 20, 320000);
  inv("ABC Foods", 10, 400000);

  const idOf = (n) => s.invoices[n].id;
  s = receive(s, { customer: "ABC Foods", date: daysAgo(40), amount: 236000, mode: "NEFT", bank: "1010", ref: "UTR449120", alloc: [{ id: idOf(1), amount: 236000 }] });
  s = receive(s, { customer: "ABC Foods", date: daysAgo(20), amount: 150000, mode: "RTGS", bank: "1010", ref: "UTR552031", alloc: [{ id: idOf(3), amount: 150000 }] });

  const bill = (supplier, billNo, ago, base, terms) => (s = addBill(s, { supplier, billNo, date: daysAgo(ago), base, terms }));
  bill("Film Supplier", "FS/2291", 90, 300000, 30);
  bill("Pellet Traders", "PT-118", 45, 150000, 30);
  bill("Ink Supplier", "INK-5530", 20, 85000, 15);
  bill("Film Supplier", "FS/2355", 30, 380000, 30);
  bill("Adhesive Supplier", "AD-771", 5, 45000, 30);
  s = { ...s, bills: s.bills.map((b, i) => (i < 4 ? { ...b, approvedBy: i % 2 ? "Finance Manager" : "MD / Owner" } : b)) };
  s = pay(s, { supplier: "Film Supplier", date: daysAgo(60), amount: 354000, mode: "RTGS", bank: "1010", ref: "UTR330212", alloc: [{ id: s.bills[0].id, amount: 354000 }] });
  s = pay(s, { supplier: "Pellet Traders", date: daysAgo(10), amount: 100000, mode: "NEFT", bank: "1010", ref: "UTR610447", alloc: [{ id: s.bills[1].id, amount: 100000 }] });

  s = expense(s, { date: daysAgo(35), acct: "5200", amount: 382000, bank: "1010", memo: "Electricity bill, previous month" });
  s = expense(s, { date: daysAgo(5), acct: "5200", amount: 416500, bank: "1010", memo: "Electricity bill, this month" });
  s = expense(s, { date: daysAgo(30), acct: "5300", amount: 150000, bank: "1010", memo: "Factory rent" });
  s = expense(s, { date: daysAgo(3), acct: "5300", amount: 150000, bank: "1010", memo: "Factory rent" });
  s = expense(s, { date: daysAgo(35), acct: "5100", amount: 250000, bank: "1010", memo: "Salaries" });
  s = expense(s, { date: daysAgo(5), acct: "5100", amount: 245000, bank: "1010", memo: "Salaries" });
  s = transfer(s, { from: "1010", to: "1000", amount: 50000, date: daysAgo(15) });

  // Money older than 10 days has already shown up on the bank statement
  const cleared = {};
  s.journal.forEach((j) => j.lines.forEach((l) => { if (["1010", "1020"].includes(l.a) && j.date <= daysAgo(10)) cleared[`${j.id}|${l.a}`] = true; }));
  return { ...s, cleared };
}