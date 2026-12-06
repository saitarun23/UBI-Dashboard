const uid = () => Math.random().toString(36).slice(2, 7);

const note = (s, text, at) =>
  text ? { ...s, history: [{ id: `${at}${uid()}`, at, text }, ...s.history].slice(0, 60) } : s;

// Finished goods that QC has released for dispatch
export const releaseGoods = (st, soId, qty, by, qcRef, at) => ({
  ...st,
  ready: { ...st.ready, [soId]: (Number(st.ready[soId]) || 0) + Number(qty) },
  releases: [{ id: `R${at}`, at, soId, qty: Number(qty), by, qcRef }, ...st.releases].slice(0, 100),
});

export const addShipment = (st, ship, at, text) => ({ ...st, shipments: [note(ship, text, at), ...st.shipments] });

export const patchShipment = (st, id, patch, at, text) => ({
  ...st,
  shipments: st.shipments.map((s) => (s.id === id ? note({ ...s, ...patch }, text, at) : s)),
});

export const removeShipment = (st, id) => ({ ...st, shipments: st.shipments.filter((s) => s.id !== id) });