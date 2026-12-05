import { seedFloor } from "../data/shopfloorData";

const KEY = "erp.shopfloor.v1";

const valid = (s) =>
  s &&
  s.runs &&
  typeof s.runs === "object" &&
  s.down &&
  typeof s.down === "object" &&
  Array.isArray(s.history) &&
  Array.isArray(s.log);

export function readFloor() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY));
    if (valid(parsed)) return parsed;
  } catch {
    /* ignore and use the starting data */
  }
  return seedFloor();
}

export function setMachineDown(machineId, isDown) {
  const s = readFloor();
  const next = { ...s, down: { ...s.down, [machineId]: isDown } };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: ignore */
  }
}