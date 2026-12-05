import { addDays, todayISO, parseISO, toISO } from "../utils/dates";

/* ---------- Lists (blueprint Module 12) ---------- */
export const departments = ["Printing", "Lamination", "Slitting", "Pouching", "Extrusion", "Stores", "QC", "Maintenance", "Accounts"];
export const shifts = ["Shift A", "Shift B", "Shift C"];
export const deptColor = { Printing: "blue", Lamination: "teal", Slitting: "orange", Pouching: "pink", Extrusion: "violet", Stores: "yellow", QC: "green", Maintenance: "rose", Accounts: "purple" };

// What one mark in the attendance grid means. Click a cell to go to the next one.
export const codes = ["P", "A", "H", "L", "LT"];
export const codeInfo = {
  P: { label: "Present", cls: "p" },
  A: { label: "Absent", cls: "a" },
  H: { label: "Half day", cls: "h" },
  L: { label: "Leave", cls: "l" },
  LT: { label: "Late", cls: "lt" },
};

export const leaveTypes = { Casual: 12, Sick: 8, Earned: 15 }; // days per year
export const approvers = ["MD / Owner", "GM / Plant Head", "HR Manager"];
export const payModes = ["Bank transfer (NEFT)", "Bank transfer (RTGS)", "Cheque", "Cash"];

// Payroll steps from the blueprint (12.6)
export const payrollSteps = ["Employee data", "Attendance and leave", "Overtime", "Salary calculation", "Verification", "Approval", "Payment", "Payslips", "Accounting entries"];
export const PAY_STEP = 6;

/* Statutory and policy numbers. These are common Indian defaults used only as
   placeholders. The blueprint says to confirm them with the company accountant. */
export const OT_RATE = 2; // overtime pays this many times the normal hourly rate
export const PF_RATE = 0.12;
export const PF_CEILING = 15000; // PF is worked out on basic up to this amount
export const ESI_RATE = 0.0075;
export const ESI_LIMIT = 21000; // ESI applies when gross is not more than this

/* ---------- Dates ---------- */
export const monthOf = (iso) => iso.slice(0, 7);
export const isSunday = (iso) => parseISO(iso).getDay() === 0;

export function shiftMonth(key, n) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthDays(key) {
  const [y, m] = key.split("-").map(Number);
  const n = new Date(y, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => toISO(new Date(y, m - 1, i + 1)));
}

export const monthName = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
};

export const initials = (name) => name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/* ---------- Attendance and pay rules ---------- */
export function monthCounts(att, empId, key) {
  const a = att[empId] || {};
  const c = { P: 0, A: 0, H: 0, L: 0, LT: 0, unmarked: 0 };
  const today = todayISO();
  monthDays(key).forEach((d) => {
    if (isSunday(d)) return;
    if (a[d]) c[a[d]] += 1;
    else if (d <= today) c.unmarked += 1;
  });
  return c;
}

export function leaveUsed(leaves, empId, type) {
  return leaves.filter((l) => l.empId === empId && l.type === type && l.status === "Approved").reduce((s, l) => s + l.days, 0);
}

// Works out one month of pay for every active employee
export function computeLines(key, employees, att, otHours, advances) {
  const working = monthDays(key).filter((d) => !isSunday(d)).length;
  return employees
    .filter((e) => e.status === "Active")
    .map((e) => {
      const c = monthCounts(att, e.id, key);
      const lopDays = c.A + c.H * 0.5;
      const fixed = e.basic + e.hra + e.allowance;
      const ot = Number(otHours[e.id] || 0);
      const otPay = Math.round(ot * (e.basic / (working * 8)) * OT_RATE);
      const gross = fixed + otPay;
      const lop = Math.round((fixed / working) * lopDays);
      const pf = e.pf ? Math.round(Math.min(e.basic, PF_CEILING) * PF_RATE) : 0;
      const esi = gross <= ESI_LIMIT ? Math.round((gross - lop) * ESI_RATE) : 0;
      const adv = advances.filter((x) => x.empId === e.id && x.balance > 0).reduce((s, x) => s + Math.min(x.monthly, x.balance), 0);
      const deductions = lop + pf + esi + adv;
      return {
        empId: e.id, name: e.name, dept: e.dept, role: e.role, bank: e.bank,
        basic: e.basic, hra: e.hra, allowance: e.allowance, ot, otPay, gross,
        lopDays, lop, pf, esi, adv, deductions, net: gross - deductions,
        working, presentDays: c.P + c.LT + c.H * 0.5 + c.L,
      };
    });
}

export const totals = (lines) =>
  lines.reduce((t, l) => ({
    gross: t.gross + l.gross, lop: t.lop + l.lop, pf: t.pf + l.pf, esi: t.esi + l.esi, adv: t.adv + l.adv,
    deductions: t.deductions + l.deductions, net: t.net + l.net, otPay: t.otPay + l.otPay,
  }), { gross: 0, lop: 0, pf: 0, esi: 0, adv: 0, deductions: 0, net: 0, otPay: 0 });

export const getRun = (s, key) => s.payroll[key] || { step: 0, otHours: {}, closed: false };

export const nextId = (list, prefix, pad = 3) => {
  const max = list.reduce((hi, x) => Math.max(hi, parseInt(String(x.id).split("-").pop(), 10) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(pad, "0")}`;
};

/* ---------- Starting data ---------- */
export function seedHr() {
  const today = todayISO();
  const cur = monthOf(today);
  const prev = shiftMonth(cur, -1);
  const prev2 = shiftMonth(cur, -2);

  const emp = (n, name, dept, role, shift, basic, hra, allowance, joined, bank) => ({
    id: `EMP-${String(n).padStart(3, "0")}`, name, dept, role, shift, basic, hra, allowance, pf: true,
    joined: addDays(today, -joined), status: "Active", phone: `98480 ${10000 + n * 1371}`, bank,
  });
  const employees = [
    emp(1, "Ravi Kumar", "Printing", "Machine operator", "Shift A", 18000, 5000, 2000, 1100, "XXXX 4521"),
    emp(2, "Anil Reddy", "Printing", "Machine operator", "Shift B", 17000, 4800, 1800, 800, "XXXX 7710"),
    emp(3, "Kiran Babu", "Lamination", "Machine operator", "Shift A", 18500, 5200, 2000, 950, "XXXX 3302"),
    emp(4, "Mahesh Naik", "Slitting", "Machine operator", "Shift B", 16000, 4500, 1500, 640, "XXXX 9086"),
    emp(5, "Sunitha Devi", "Pouching", "Machine operator", "Shift A", 15000, 4200, 1500, 400, "XXXX 1259"),
    emp(6, "Suresh Goud", "Extrusion", "Machine operator", "Shift C", 19000, 5500, 2500, 1500, "XXXX 6643"),
    emp(7, "Lakshmi Rao", "QC", "QC inspector", "Shift A", 22000, 6000, 3000, 1300, "XXXX 2874"),
    emp(8, "Venkat Rao", "Stores", "Storekeeper", "Shift A", 20000, 5500, 2500, 1700, "XXXX 5531"),
    emp(9, "Imran Khan", "Maintenance", "Technician", "Shift B", 24000, 6500, 3500, 1250, "XXXX 8120"),
    emp(10, "Padma Latha", "Accounts", "Accountant", "Shift A", 28000, 8000, 4000, 2000, "XXXX 4408"),
  ];

  // A steady pattern of marks, so the grid looks like a real month
  const attendance = {};
  employees.forEach((e, i) => {
    attendance[e.id] = {};
    [prev2, prev, cur].forEach((key) => {
      monthDays(key).forEach((d) => {
        if (isSunday(d) || d > today) return;
        const h = (i * 7 + Number(d.slice(8)) * 13 + Number(key.slice(5)) * 5) % 37;
        attendance[e.id][d] = h === 0 ? "A" : h === 1 ? "LT" : h === 2 ? "H" : h === 3 ? "L" : "P";
      });
    });
  });

  const advances = [
    { id: "ADV-001", empId: "EMP-004", amount: 20000, monthly: 2500, balance: 12500, date: addDays(today, -150), purpose: "Family medical expense", approvedBy: "HR Manager" },
    { id: "ADV-002", empId: "EMP-009", amount: 30000, monthly: 5000, balance: 20000, date: addDays(today, -90), purpose: "House rent deposit", approvedBy: "GM / Plant Head" },
  ];

  const leaves = [
    { id: "LV-001", empId: "EMP-003", type: "Casual", from: addDays(today, 3), days: 2, reason: "Family function", status: "Pending" },
    { id: "LV-002", empId: "EMP-006", type: "Sick", from: addDays(today, 1), days: 1, reason: "Fever", status: "Pending" },
    { id: "LV-003", empId: "EMP-001", type: "Casual", from: addDays(today, -40), days: 3, reason: "Travel", status: "Approved" },
    { id: "LV-004", empId: "EMP-007", type: "Earned", from: addDays(today, -70), days: 5, reason: "Vacation", status: "Approved" },
  ];

  const otPrev2 = { "EMP-001": 12, "EMP-006": 8, "EMP-009": 6 };
  // The older month is already paid. Work out its lines as they were before that payment.
  const olderAdvances = advances.map((a) => ({ ...a, balance: a.balance + a.monthly }));
  const lines = computeLines(prev2, employees, attendance, otPrev2, olderAdvances);

  const payroll = {
    [prev2]: { step: 8, closed: true, otHours: otPrev2, verifiedBy: "HR Manager", approvedBy: "MD / Owner", mode: payModes[0], paidOn: addDays(`${prev}-01`, 1), lines },
    [prev]: { step: 0, closed: false, otHours: {} },
  };

  return { employees, attendance, advances, leaves, payroll };
}