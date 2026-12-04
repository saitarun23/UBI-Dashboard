import { useEffect, useState } from "react";
import { seedPurchase } from "../data/purchaseData";

const KEY = "erp.purchase.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.suppliers) &&
  Array.isArray(s.requests) &&
  s.seq &&
  typeof s.seq.po === "number" &&
  s.requests.every(
    (r) =>
      r &&
      Array.isArray(r.quotes) &&
      Array.isArray(r.receipts) &&
      Array.isArray(r.approval) &&
      Array.isArray(r.history)
  );

// Returns [state, setState, reset]. The data is saved in the browser.
export default function usePurchase() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedPurchase();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedPurchase());

  return [state, setState, reset];
}