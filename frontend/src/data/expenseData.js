import { addDays, todayISO, diffDays } from "../utils/dates";
import { shiftMonth } from "./hrData";

/* ---------- Groups and categories (blueprint Module 14) ---------- */
// "budget" is what the group is allowed to spend in 30 days. Placeholders to confirm with management.
export const groups = [
  { name: "Factory utilities", color: "#4d8dff", budget: 600000 },
  { name: "Factory operations", color: "#fb923c", budget: 100000 },
  { name: "Factory overhead", color: "#a855f7", budget: 200000 },
  { name: "Employee expenses", color: "#f472b6", budget: 50000 },
  { name: "Admin expenses", color: "#2dd4bf", budget: 50000 },
  { name: "Logistics and other", color: "#fbbf24", budget: 60000 },
];
export const groupColor = Object.fromEntries(groups.map((g) => [g.name, g.color]));

// "acct" is the Finance account the expense is booked to
export const categories = [
  { name: "Electricity", group: "Factory utilities", acct: "5200" },
  { name: "Commercial gas", group: "Factory utilities", acct: "5400" },
  { name: "Diesel and fuel", group: "Factory utilities", acct: "5400" },
  { name: "Water", group: "Factory utilities", acct: "5600" },
  { name: "Maintenance and repair", group: "Factory operations", acct: "5600" },
  { name: "Spare parts", group: "Factory operations", acct: "5600" },
  { name: "Consumables", group: "Factory operations", acct: "5600" },
  { name: "Factory rent", group: "Factory overhead", acct: "5300" },
  { name: "Security and cleaning", group: "Factory overhead", acct: "5600" },
  { name: "Staff welfare", group: "Employee expenses", acct: "5500" },
  { name: "Travel", group: "Employee expenses", acct: "5500" },
  { name: "Stationery and office", group: "Admin expenses", acct: "5500" },
  { name: "Phone and internet", group: "Admin expenses", acct: "5500" },
  { name: "Software and subscriptions", group: "Admin expenses", acct: "5500" },
  { name: "Professional and legal fees", group: "Admin expenses", acct: "5500" },
  { name: "Freight and courier", group: "Logistics and other", acct: "5600" },
  { name: "Insurance and certificates", group: "Logistics and other", acct: "5600" },
  { name: "Bank charges", group: "Logistics and other", acct: "5600" },
  { name: "Other", group: "Logistics and other", acct: "5600" },
];
export const catOf = (name) => categories.find((c) => c.name === name) || categories[categories.length - 1];
export const groupOf = (name) => catOf(name).group;

export const POWER_BUDGET = 450000; // electricity bill budget for one month
export const PRODUCTION_KG = 60000; // kg produced in a month. Used for power cost per kg. Placeholder.
export const GAS_REORDER = 20; // order more cylinders when stock falls below this
export const meter = "MTR-01, main plant";

export const managers = ["Department Manager", "Plant Head"];
export const financeApprovers = ["Finance Manager", "MD / Owner"];
export const approvers = ["Plant Head", "Finance Manager", "MD / Owner"];
export const payModes = ["NEFT", "RTGS", "UPI", "Cheque", "Cash"];
export const rentKinds = ["Factory", "Warehouse", "Office", "Equipment"];

/* ---------- Stages ---------- */
// Normal expense: Requested, Approved, Paid. Staff claim: Submitted, Manager approved, Finance approved, Paid.
export const stagesOf = (e) => (e.source === "claim" ? ["Submitted", "Manager approved", "Finance approved", "Paid"] : ["Requested", "Approved", "Paid"]);
export const isUnpaid = (e) => e.stage !== "Paid" && e.stage !== "Rejected";
export const canPay = (e) => e.stage === "Approved" || e.stage === "Finance approved";
export const needsApproval = (e) => ["Requested", "Submitted", "Manager approved"].includes(e.stage);
export const filters = ["Needs action", "Unpaid", "Paid", "Claims", "All"];
export const daysLate = (e) => diffDays(todayISO(), e.due);

/* ---------- Numbers ---------- */
export const monthKey = (iso) => iso.slice(0, 7);

// Spend booked in a window of days (not counting rejected ones), by group
export function spendByGroup(expenses, fromISO, toISO) {
  const out = Object.fromEntries(groups.map((g) => [g.name, 0]));
  expenses.forEach((e) => {
    if (e.stage === "Rejected" || e.date < fromISO || e.date > toISO) return;
    out[groupOf(e.category)] += e.amount;
  });
  return out;
}

export const gasStock = (gas) => gas.reduce((t, g) => t + (g.type === "Bought" ? g.qty : -g.qty), 0);

export const nextExpenseId = (list) => {
  const max = list.reduce((hi, x) => Math.max(hi, parseInt(String(x.id).split("-").pop(), 10) || 0), 0);
  return `EXP-2026-${String(max + 1).padStart(4, "0")}`;
};
export const nextSimple = (list, prefix) => {
  const max = list.reduce((hi, x) => Math.max(hi, parseInt(String(x.id).split("-").pop(), 10) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(3, "0")}`;
};

/* ---------- Starting data ---------- */
export function seedExpenses() {
  const t = todayISO();
  const r = (n) => addDays(t, n);
  let n = 0;
  const ex = (o) => ({
    id: `EXP-2026-${String(++n).padStart(4, "0")}`, tax: 0, billNo: "", note: "", requestedBy: "Accounts", approvedBy: "", financeBy: "",
    paidOn: "", bank: "", jv: "", source: "manual", rentId: "", forMonth: "", ...o,
  });
  const paid = (o) => ex({ stage: "Paid", paidOn: o.date, bank: "1010", jv: "Posted", approvedBy: "Finance Manager", ...o });

  const expenses = [
    paid({ category: "Electricity", vendor: "State Power Distribution", billNo: "EB/2610/4471", date: r(-35), due: r(-30), amount: 382000, source: "power", forMonth: monthKey(r(-35)) }),
    paid({ category: "Electricity", vendor: "State Power Distribution", billNo: "EB/2611/5120", date: r(-5), due: r(2), amount: 416500, source: "power", forMonth: monthKey(r(-5)) }),
    paid({ category: "Factory rent", vendor: "R. Venkata Rao", billNo: "Rent", date: r(-30), due: r(-30), amount: 150000, source: "rent", rentId: "AGR-001", forMonth: monthKey(r(-30)) }),
    paid({ category: "Factory rent", vendor: "R. Venkata Rao", billNo: "Rent", date: r(-3), due: r(-3), amount: 150000, source: "rent", rentId: "AGR-001", forMonth: monthKey(r(-3)) }),
    ex({ category: "Stationery and office", vendor: "Office Mart", billNo: "OM-3381", date: r(-1), due: r(6), amount: 4200, tax: 640, stage: "Requested", requestedBy: "Padma Latha", note: "Registers and printer paper" }),
    ex({ category: "Spare parts", vendor: "Bharat Bearings", billNo: "BB/1182", date: r(-2), due: r(5), amount: 18500, tax: 2822, stage: "Approved", approvedBy: "Plant Head", requestedBy: "Imran Khan", note: "Bearing set for the printing machine" }),
    ex({ category: "Freight and courier", vendor: "Blue Dart", billNo: "BD-90551", date: r(0), due: r(7), amount: 3150, tax: 480, stage: "Requested", requestedBy: "Venkat Rao" }),
    ex({ category: "Security and cleaning", vendor: "Shield Security", billNo: "SS-1204", date: r(-4), due: r(-1), amount: 28000, stage: "Approved", approvedBy: "Finance Manager", requestedBy: "Plant Head", note: "Monthly guard service" }),
    ex({ category: "Phone and internet", vendor: "Airtel Business", billNo: "AB-77120", date: r(-1), due: r(9), amount: 3540, tax: 540, stage: "Requested", requestedBy: "Padma Latha" }),
    ex({ category: "Commercial gas", vendor: "Gas Agency", billNo: "Gas, 30 cylinders", date: r(-12), due: r(-2), amount: 58500, stage: "Approved", approvedBy: "Finance Manager", source: "gas", requestedBy: "Venkat Rao" }),
    ex({ category: "Travel", vendor: "Imran Khan", billNo: "Claim", date: r(-2), due: r(5), amount: 2850, stage: "Submitted", source: "claim", requestedBy: "Imran Khan", note: "Visit to the film supplier, Hyderabad. Bus and auto." }),
    ex({ category: "Freight and courier", vendor: "Venkat Rao", billNo: "Claim", date: r(-3), due: r(4), amount: 640, stage: "Manager approved", source: "claim", approvedBy: "Plant Head", requestedBy: "Venkat Rao", note: "Courier charges paid in cash" }),
    ex({ category: "Phone and internet", vendor: "Padma Latha", billNo: "Claim", date: r(-6), due: r(1), amount: 1199, stage: "Finance approved", source: "claim", approvedBy: "Department Manager", financeBy: "Finance Manager", requestedBy: "Padma Latha", note: "Home internet recharge for work" }),
  ];

  // Meter readings of the last five months. The last two match the electricity bills above.
  const mk = (k) => shiftMonth(t.slice(0, 7), k);
  const data = [[-5, 38900, 339000], [-4, 40600, 358500], [-3, 41700, 372000], [-2, 42800, 382000], [-1, 46250, 416500]];
  let reading = 120000;
  const readings = data.map(([k, units, amount], i) => {
    const prev = reading;
    reading += units;
    return { id: `RD-${String(i + 1).padStart(3, "0")}`, month: mk(k), prev, curr: reading, units, amount, billNo: `EB/${mk(k).replace("-", "").slice(2)}`, expenseId: k >= -2 ? expenses[k === -2 ? 0 : 1].id : "" };
  });

  const gas = [
    { id: "G-001", date: r(-45), type: "Bought", qty: 40, rate: 1950, supplier: "Gas Agency", note: "" },
    { id: "G-002", date: r(-38), type: "Used", qty: 18, rate: 0, supplier: "", note: "Lamination dryer" },
    { id: "G-003", date: r(-25), type: "Used", qty: 20, rate: 0, supplier: "", note: "Lamination dryer" },
    { id: "G-004", date: r(-12), type: "Bought", qty: 30, rate: 1950, supplier: "Gas Agency", note: "" },
    { id: "G-005", date: r(-6), type: "Used", qty: 14, rate: 0, supplier: "", note: "Lamination dryer and canteen" },
  ];

  const agreements = [
    { id: "AGR-001", kind: "Factory", location: "Factory shed, Plot 14", landlord: "R. Venkata Rao", no: "AGR/F/2023-11", monthly: 150000, deposit: 900000, start: r(-700), end: r(65), dueDay: 5 },
    { id: "AGR-002", kind: "Warehouse", location: "Godown, Survey 77", landlord: "S. Lakshmi", no: "AGR/W/2025-02", monthly: 45000, deposit: 135000, start: r(-330), end: r(400), dueDay: 10 },
    { id: "AGR-003", kind: "Office", location: "Office, 2nd floor", landlord: "Metro Estates", no: "AGR/O/2026-01", monthly: 25000, deposit: 50000, start: r(-150), end: r(210), dueDay: 1 },
  ];

  return { expenses, readings, gas, agreements };
}