import { computeLines, getRun, isSunday, nextId, PAY_STEP } from "./hrData";
import { addDays } from "../utils/dates";

/* Attendance */
export const setCell = (s, empId, iso, code) => ({
  ...s,
  attendance: { ...s.attendance, [empId]: { ...(s.attendance[empId] || {}), [iso]: code } },
});

export const markAllPresent = (s, iso, empIds) => {
  const next = { ...s.attendance };
  empIds.forEach((id) => {
    if (!(next[id] || {})[iso]) next[id] = { ...(next[id] || {}), [iso]: "P" };
  });
  return { ...s, attendance: next };
};

/* Employees */
export const addEmployee = (s, e) => ({ ...s, employees: [...s.employees, e] });
export const patchEmployee = (s, id, patch) => ({ ...s, employees: s.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)) });

/* Leave. Approving a leave also marks those days as Leave in the attendance grid. */
export const addLeave = (s, l) => ({ ...s, leaves: [l, ...s.leaves] });

export function decideLeave(s, id, status) {
  const l = s.leaves.find((x) => x.id === id);
  if (!l) return s;
  let attendance = s.attendance;
  if (status === "Approved") {
    const mine = { ...(attendance[l.empId] || {}) };
    for (let i = 0; i < l.days; i++) {
      const d = addDays(l.from, i);
      if (!isSunday(d)) mine[d] = "L";
    }
    attendance = { ...attendance, [l.empId]: mine };
  }
  return { ...s, attendance, leaves: s.leaves.map((x) => (x.id === id ? { ...x, status } : x)) };
}

export const addAdvance = (s, a) => ({ ...s, advances: [...s.advances, { ...a, id: nextId(s.advances, "ADV") }] });

/* Payroll run */
const putRun = (s, key, patch) => ({ ...s, payroll: { ...s.payroll, [key]: { ...getRun(s, key), ...patch } } });

export const setOt = (s, key, empId, hours) => {
  const run = getRun(s, key);
  return putRun(s, key, { otHours: { ...run.otHours, [empId]: hours } });
};

export const nextStep = (s, key, patch = {}) => putRun(s, key, { ...patch, step: getRun(s, key).step + 1 });

// Paying freezes the pay lines and takes this month's recovery off each advance
export function payRun(s, key, mode, paidOn) {
  const run = getRun(s, key);
  const lines = computeLines(key, s.employees, s.attendance, run.otHours, s.advances);
  const advances = s.advances.map((a) => (a.balance > 0 ? { ...a, balance: a.balance - Math.min(a.monthly, a.balance) } : a));
  return { ...putRun(s, key, { lines, mode, paidOn, step: PAY_STEP + 1 }), advances };
}

export const closeRun = (s, key) => putRun(s, key, { closed: true });