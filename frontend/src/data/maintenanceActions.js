const uid = () => Math.random().toString(36).slice(2, 7);
const inr = (v) => `₹${Number(v).toLocaleString("en-IN")}`;

const note = (o, text, at) =>
  text ? { ...o, history: [{ id: `${at}${uid()}`, at, text }, ...o.history].slice(0, 60) } : o;

export const addOrder = (s, order, at, text) => ({ ...s, orders: [note(order, text, at), ...s.orders] });

export const patchOrder = (s, id, patch, at, text) => ({
  ...s,
  orders: s.orders.map((o) => (o.id === id ? note({ ...o, ...patch }, text, at) : o)),
});

export const removeOrder = (s, id) => ({ ...s, orders: s.orders.filter((o) => o.id !== id) });

export const addPart = (s, id, part, at) => ({
  ...s,
  orders: s.orders.map((o) =>
    o.id === id ? note({ ...o, parts: [...o.parts, part] }, `${part.name} added (${inr(part.cost)})`, at) : o
  ),
});

export const removePart = (s, id, partId, at) => ({
  ...s,
  orders: s.orders.map((o) =>
    o.id === id ? note({ ...o, parts: o.parts.filter((p) => p.id !== partId) }, "A part was removed from the list", at) : o
  ),
});

export const editMachine = (s, id, patch) => ({
  ...s,
  machines: s.machines.map((m) => (m.id === id ? { ...m, ...patch } : m)),
});

// Finishing a preventive job restarts the service timer
export const setPmDone = (s, machineId, date) => ({
  ...s,
  machines: s.machines.map((m) => (m.id === machineId ? { ...m, pm: { ...m.pm, lastDone: date } } : m)),
});