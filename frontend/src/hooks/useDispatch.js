import { useEffect, useState } from "react";
import { seedDispatch } from "../data/dispatchData";

const KEY = "erp.dispatch.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.orders) &&
  Array.isArray(s.shipments) &&
  s.shipments.every((x) => x && Array.isArray(x.timeline));

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useDispatch() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedDispatch();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedDispatch());

  return [state, setState, reset];
}