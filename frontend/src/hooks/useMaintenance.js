import { useEffect, useState } from "react";
import { seedMaintenance } from "../data/maintenanceData";

const KEY = "erp.maintenance.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.machines) &&
  Array.isArray(s.orders) &&
  s.machines.every((m) => m && m.pm && typeof m.pm.lastDone === "string") &&
  s.orders.every((o) => o && Array.isArray(o.parts) && Array.isArray(o.history));

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useMaintenance() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedMaintenance();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedMaintenance());

  return [state, setState, reset];
}