const pad = (n) => String(n).padStart(2, "0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISO = (s) => {
  const [y, m, d] = String(s).split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISO(new Date());

export const addDays = (iso, n) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

// Days from b to a (a minus b)
export const diffDays = (a, b) => Math.round((parseISO(a) - parseISO(b)) / 86400000);

export const fmtShort = (iso) => {
  if (!iso) return "-";
  const d = parseISO(iso);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}`;
};

export const weekday = (iso) => DAYS[parseISO(iso).getDay()];

export const isWeekend = (iso) => {
  const g = parseISO(iso).getDay();
  return g === 0 || g === 6;
};

// Turns "20 Jan" (from a sales order) into a real date
export const parseShortDate = (text) => {
  const m = String(text || "").trim().match(/^(\d{1,2})\s+([A-Za-z]{3})/);
  const fallback = addDays(todayISO(), 30);
  if (!m) return fallback;
  const idx = MONTHS.findIndex((x) => x.toLowerCase() === m[2].toLowerCase());
  if (idx < 0) return fallback;
  const year = new Date().getFullYear();
  let iso = toISO(new Date(year, idx, Number(m[1])));
  if (diffDays(iso, todayISO()) < -30) iso = toISO(new Date(year + 1, idx, Number(m[1])));
  return iso;
};