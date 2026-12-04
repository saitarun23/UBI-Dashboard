const uid = () => Math.random().toString(36).slice(2, 7);

const note = (n, text, at) => ({
  ...n,
  history: [{ id: `${at}${uid()}`, at, text }, ...(n.history || [])].slice(0, 60),
});

const noteNcr = (s, id, text, at) => ({
  ...s,
  ncrs: s.ncrs.map((n) => (n.id === id ? note(n, text, at) : n)),
});

/* ---------- Inspections ---------- */
export const addInspection = (s, rec) => ({ ...s, inspections: [rec, ...s.inspections] });
export const removeInspection = (s, id) => ({ ...s, inspections: s.inspections.filter((i) => i.id !== id) });

/* ---------- Check lists (templates) ---------- */
const mapTpl = (s, id, fn) => ({ ...s, templates: s.templates.map((t) => (t.id === id ? fn(t) : t)) });
export const addParam = (s, tplId, p) => mapTpl(s, tplId, (t) => ({ ...t, params: [...t.params, p] }));
export const editParam = (s, tplId, pid, patch) =>
  mapTpl(s, tplId, (t) => ({ ...t, params: t.params.map((p) => (p.id === pid ? { ...p, ...patch } : p)) }));
export const removeParam = (s, tplId, pid) =>
  mapTpl(s, tplId, (t) => ({ ...t, params: t.params.filter((p) => p.id !== pid) }));

/* ---------- NCR ---------- */
export const createNcr = (s, ncr, at) => ({ ...s, ncrs: [note(ncr, "NCR reported", at), ...s.ncrs] });

export const editNcr = (s, id, patch, at) => ({
  ...s,
  ncrs: s.ncrs.map((n) => (n.id === id ? note({ ...n, ...patch }, "Details edited", at) : n)),
});

export const moveNcr = (s, id, stage, patch, at, text) => ({
  ...s,
  ncrs: s.ncrs.map((n) => (n.id === id ? note({ ...n, ...patch, stage }, text, at) : n)),
});

export const removeNcr = (s, id) => ({
  ...s,
  ncrs: s.ncrs.filter((n) => n.id !== id),
  capas: s.capas.filter((c) => c.ncrId !== id),
  complaints: s.complaints.map((c) => (c.ncrId === id ? { ...c, ncrId: "" } : c)),
});

/* ---------- CAPA (corrective and preventive actions) ---------- */
export const addCapa = (s, capa, at) =>
  noteNcr({ ...s, capas: [...s.capas, capa] }, capa.ncrId, `${capa.kind} action added: ${capa.action}`, at);

export function editCapa(s, id, patch, at) {
  const old = s.capas.find((c) => c.id === id);
  const next = { ...s, capas: s.capas.map((c) => (c.id === id ? { ...c, ...patch } : c)) };
  if (!old) return next;
  if (patch.status && patch.status !== old.status) {
    return noteNcr(next, old.ncrId, `Action ${id} is now ${patch.status.toLowerCase()}`, at);
  }
  return next;
}

export function removeCapa(s, id, at) {
  const old = s.capas.find((c) => c.id === id);
  const next = { ...s, capas: s.capas.filter((c) => c.id !== id) };
  return old ? noteNcr(next, old.ncrId, `Action ${id} removed`, at) : next;
}

/* ---------- Complaints ---------- */
export const addComplaint = (s, c) => ({ ...s, complaints: [c, ...s.complaints] });
export const editComplaint = (s, id, patch) => ({
  ...s,
  complaints: s.complaints.map((c) => (c.id === id ? { ...c, ...patch } : c)),
});
export const removeComplaint = (s, id) => ({ ...s, complaints: s.complaints.filter((c) => c.id !== id) });