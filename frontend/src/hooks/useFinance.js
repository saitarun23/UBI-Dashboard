import { useEffect, useState } from "react";
import { seedFinance } from "../data/financeActions";

const KEY = "erp.finance.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.journal) &&
  Array.isArray(s.invoices) &&
  Array.isArray(s.bills) &&
  Array.isArray(s.receipts) &&
  Array.isArray(s.payments) &&
  s.cleared &&
  typeof s.cleared === "object" &&
  s.journal.every((j) => j && Array.isArray(j.lines));

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useFinance() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedFinance();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedFinance());

  return [state, setState, reset];
}