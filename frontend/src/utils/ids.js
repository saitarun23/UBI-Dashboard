// Makes the next number: CUS-005 -> CUS-006, ENQ-2026-0046 -> ENQ-2026-0047
export function nextId(rows, prefix, pad) {
  const max = rows.reduce((highest, r) => {
    const n = parseInt(String(r.id).split("-").pop(), 10);
    return Number.isNaN(n) ? highest : Math.max(highest, n);
  }, 0);
  return `${prefix}${String(max + 1).padStart(pad, "0")}`;
}

export const todayShort = () =>
  new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" });