import { useEffect, useState } from "react";
import { seedLoans } from "../data/loanData";

const KEY = "erp.loans.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.loans) &&
  s.paid &&
  typeof s.paid === "object" &&
  s.loans.every((l) => l && typeof l.amount === "number" && Array.isArray(l.docs));

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useLoans() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedLoans();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedLoans());

  return [state, setState, reset];
}