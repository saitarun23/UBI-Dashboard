import { useEffect, useState } from "react";
import { seedFloor } from "../data/shopfloorData";

const KEY = "erp.shopfloor.v1";

const isValid = (s) =>
  s &&
  typeof s === "object" &&
  s.runs &&
  typeof s.runs === "object" &&
  s.down &&
  typeof s.down === "object" &&
  Array.isArray(s.history) &&
  Array.isArray(s.log);

// Returns [state, setState, reset]. The state is saved in the browser.
export default function useShopFloor() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedFloor();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedFloor());

  return [state, setState, reset];
}