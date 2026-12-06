import { orders as seedOrders } from "../data/salesData";

const KEY = "erp.sales.orders";

function read() {
  try {
    const saved = localStorage.getItem(KEY);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : seedOrders;
  } catch {
    return seedOrders;
  }
}

export const getSalesOrders = () => read();

// Writes the job number back onto the sales order
export function setOrderJob(soId, jobId) {
  const list = read().map((o) => (o.id === soId ? { ...o, job: jobId } : o));
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage blocked: ignore */
  }
}
// Changes the status of one sales order (Confirmed, In Production, Ready to Dispatch, Dispatched)
export function setOrderStatus(soId, status) {
  const list = read().map((o) => (o.id === soId ? { ...o, status } : o));
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked: ignore */
  }
}