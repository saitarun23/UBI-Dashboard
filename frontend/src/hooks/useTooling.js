import { useEffect, useState } from "react";
import { seedTooling } from "../data/toolingData";

const KEY = "erp.tooling.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.sets) &&
  Array.isArray(s.plates) &&
  Array.isArray(s.history) &&
  s.sets.every((x) => x && Array.isArray(x.cylinders));

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useTooling() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedTooling();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedTooling());

  return [state, setState, reset];
}