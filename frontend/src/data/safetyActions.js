import { todayISO } from "../utils/dates";
import { nextCaseId } from "./safetyData";

const uid = () => Math.random().toString(36).slice(2, 7);
const note = (c, text, at) =>
  text ? { ...c, history: [{ id: `${at}${uid()}`, at, text }, ...c.history].slice(0, 60) } : c;

/* Equipment */
export const addEquip = (s, e) => ({ ...s, equipment: [e, ...s.equipment] });
export const patchEquip = (s, id, patch) => ({ ...s, equipment: s.equipment.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
export const removeEquip = (s, id) => ({ ...s, equipment: s.equipment.filter((e) => e.id !== id) });

/* Cases (incidents, near misses, findings) */
export const addCase = (s, c, at, text) => ({ ...s, cases: [note(c, text, at), ...s.cases] });
export const patchCase = (s, id, patch, at, text) => ({
  ...s,
  cases: s.cases.map((c) => (c.id === id ? note({ ...c, ...patch }, text, at) : c)),
});
export const removeCase = (s, id) => ({ ...s, cases: s.cases.filter((c) => c.id !== id) });

// An inspection restarts the timer. A bad result opens a finding on its own.
export function recordInspection(s, id, { condition, notes, by }, at) {
  const e = s.equipment.find((x) => x.id === id);
  if (!e) return s;
  let next = patchEquip(s, id, { lastInspection: todayISO(), condition });
  if (condition !== "Good") {
    const finding = {
      id: nextCaseId(s.cases),
      kind: "Inspection finding",
      title: `${e.name}: ${condition.toLowerCase()}${notes ? `. ${notes}` : ""}`,
      location: e.location,
      severity: condition === "Needs repair" ? "Medium" : "High",
      reportedBy: by,
      equipmentId: id,
      date: todayISO(),
      stage: "Reported",
      assignedTo: "", action: "", dueDate: "", completion: "", verifiedBy: "",
      history: [],
    };
    next = addCase(next, finding, at, `Opened from inspection of ${e.name} by ${by}`);
  }
  return next;
}

/* Training and drills */
export const markDone = (s, id) => ({ ...s, drills: s.drills.map((d) => (d.id === id ? { ...d, lastDone: todayISO() } : d)) });
export const addDrill = (s, d) => ({ ...s, drills: [...s.drills, d] });

/* PPE stock */
export const adjustPpe = (s, id, delta) => ({
  ...s,
  ppe: s.ppe.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)),
});