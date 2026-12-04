import { useEffect, useState } from "react";
import { seedQuality } from "../data/qualityData";

const KEY = "erp.quality.v1";

const isValid = (s) =>
  s &&
  Array.isArray(s.templates) &&
  Array.isArray(s.inspections) &&
  Array.isArray(s.ncrs) &&
  Array.isArray(s.capas) &&
  Array.isArray(s.complaints) &&
  s.templates.every((t) => t && Array.isArray(t.params)) &&
  s.inspections.every((i) => i && Array.isArray(i.readings));

// Returns [state, setState, reset]. The data is saved in the browser.
export default function useQuality() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (isValid(parsed)) return parsed;
    } catch {
      /* ignore and use the starting data */
    }
    return seedQuality();
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: ignore */
    }
  }, [state]);

  const reset = () => setState(seedQuality());

  return [state, setState, reset];
}