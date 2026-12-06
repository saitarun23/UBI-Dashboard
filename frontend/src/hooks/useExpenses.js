import { useEffect, useState } from "react";
import { seedExpenses } from "../data/expenseData";

const KEY = "erp.expenses.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.expenses) &&
  Array.isArray(s.readings) &&
  Array.isArray(s.gas) &&
  Array.isArray(s.agreements);

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useExpenses() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedExpenses();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedExpenses());

  return [state, setState, reset];
}