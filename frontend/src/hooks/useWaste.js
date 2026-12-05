import { useEffect, useState } from "react";
import { seedWaste } from "../data/wasteData";

const KEY = "erp.waste.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.records) &&
  Array.isArray(s.sales) &&
  s.records.every((r) => r && Array.isArray(r.history) && typeof r.qty === "number");

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useWaste() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedWaste();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedWaste());

  return [state, setState, reset];
}
