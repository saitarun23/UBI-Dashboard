import { seedFloor } from "../data/shopfloorData";
import { seedTooling } from "../data/toolingData";

export function readShopHistory() {
  try {
    const s = JSON.parse(localStorage.getItem("erp.shopfloor.v1"));
    if (s && Array.isArray(s.history)) return s.history;
  } catch {
    /* ignore and use the starting data */
  }
  return seedFloor().history;
}

export function readTooling() {
  try {
    const s = JSON.parse(localStorage.getItem("erp.tooling.v1"));
    if (s && Array.isArray(s.sets) && Array.isArray(s.history)) return s;
  } catch {
    /* ignore and use the starting data */
  }
  return seedTooling();
}