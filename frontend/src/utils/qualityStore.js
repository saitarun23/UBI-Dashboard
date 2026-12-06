import { seedQuality } from "../data/qualityData";

const KEY = "erp.quality.v1";

export function readQuality() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.ncrs) && Array.isArray(s.inspections)) return s;
  } catch {
    /* ignore and use the starting data */
  }
  return seedQuality();
}

// Open NCRs that have this job's stock on hold
export const qcHoldsFor = (quality, jobId) =>
  jobId ? quality.ncrs.filter((n) => n.jobId === jobId && n.stage !== "Closed" && n.holdPlaced) : [];