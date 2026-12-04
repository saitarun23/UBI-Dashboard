import { useEffect, useState } from "react";
import { seedInventory } from "../data/inventoryData";

const KEY = "erp.inventory.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.items) &&
  Array.isArray(s.lots) &&
  Array.isArray(s.rolls) &&
  Array.isArray(s.ledger) &&
  s.seq &&
  typeof s.seq.lot === "number" &&
  typeof s.seq.grn === "number";

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useInventory() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedInventory();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedInventory());

  return [state, setState, reset];
}