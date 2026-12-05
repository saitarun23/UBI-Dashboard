import { useEffect, useState } from "react";
import { seedHr } from "../data/hrData";

const KEY = "erp.hr.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.employees) &&
  Array.isArray(s.advances) &&
  Array.isArray(s.leaves) &&
  s.attendance &&
  typeof s.attendance === "object" &&
  s.payroll &&
  typeof s.payroll === "object";

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useHr() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedHr();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedHr());

  return [state, setState, reset];
}