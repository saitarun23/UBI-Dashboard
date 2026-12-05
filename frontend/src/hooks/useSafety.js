import { useEffect, useState } from "react";
import { seedSafety } from "../data/safetyData";

const KEY = "erp.safety.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.equipment) &&
  Array.isArray(s.cases) &&
  Array.isArray(s.drills) &&
  Array.isArray(s.ppe) &&
  s.cases.every((c) => c && Array.isArray(c.history));

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useSafety() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedSafety();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedSafety());

  return [state, setState, reset];
}