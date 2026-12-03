import { jobs as seedJobs } from "../data/planningData";

const KEY = "erp.jobs";

function read() {
  try {
    const saved = localStorage.getItem(KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : seedJobs;
  } catch {
    return seedJobs;
  }
}

export const getJobs = () => read();

// Changes some fields of one job card (used when a step finishes)
export function patchJob(jobId, patch) {
  const list = read().map((j) => (j.id === jobId ? { ...j, ...patch } : j));
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage blocked: ignore */
  }
}