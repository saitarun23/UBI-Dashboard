const uid = () => Math.random().toString(36).slice(2, 7);
const pad4 = (n) => String(n).padStart(4, "0");

const lastNo = (ids) =>
  ids.reduce((hi, id) => {
    const n = parseInt(String(id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);

export const cylinderId = (no) => `CYL-${pad4(no)}`;
export const nextCylinderNo = (state) =>
  lastNo(state.sets.flatMap((s) => s.cylinders.map((c) => c.id))) + 1;
export const nextSetId = (state) => `CYL-SET-${pad4(lastNo(state.sets.map((s) => s.id)) + 1)}`;
export const nextPlateId = (state) => `PLT-${pad4(lastNo(state.plates.map((p) => p.id)) + 1)}`;

const withLog = (state, entry) => ({
  ...state,
  history: [
    { id: `H${entry.at}${uid()}`, cylinder: "", jobId: "", machine: "", by: "", note: "", ...entry },
    ...state.history,
  ].slice(0, 300),
});

const mapSet = (state, setId, fn) => ({
  ...state,
  sets: state.sets.map((s) => (s.id === setId ? fn(s) : s)),
});

/* ---------- Sets ---------- */
export const createSet = (state, set, at) =>
  withLog({ ...state, sets: [set, ...state.sets] }, {
    at,
    action: "Set created",
    setId: set.id,
    note: `${set.cylinders.length} cylinders ordered`,
  });

export const updateSet = (state, id, patch) => mapSet(state, id, (s) => ({ ...s, ...patch }));
export const deleteSet = (state, id) => ({ ...state, sets: state.sets.filter((s) => s.id !== id) });

/* ---------- Cylinders ---------- */
export const addCylinder = (state, setId, cyl, at) =>
  withLog(
    mapSet(state, setId, (s) => ({ ...s, cylinders: [...s.cylinders, cyl] })),
    { at, action: "Cylinder added", setId, cylinder: cyl.id, note: `${cyl.colour} cylinder` }
  );

export const updateCylinder = (state, setId, cylId, patch) =>
  mapSet(state, setId, (s) => ({
    ...s,
    cylinders: s.cylinders.map((c) => (c.id === cylId ? { ...c, ...patch } : c)),
  }));

export const removeCylinder = (state, setId, cylId) =>
  mapSet(state, setId, (s) => ({
    ...s,
    cylinders: s.cylinders
      .filter((c) => c.id !== cylId)
      .map((c, i) => ({ ...c, number: i + 1 })),
  }));

export function moveCylinder(state, setId, cylId, patch, at) {
  const set = state.sets.find((s) => s.id === setId);
  const before = set ? set.cylinders.find((c) => c.id === cylId) : null;
  return withLog(updateCylinder(state, setId, cylId, patch), {
    at,
    action: `Moved to ${patch.status}`,
    setId,
    cylinder: cylId,
    note: before ? `From ${before.status}` : "",
  });
}

/* ---------- Issue and return ---------- */
export function issueSet(state, setId, data, at) {
  const set = state.sets.find((s) => s.id === setId);
  if (!set) return state;

  const next = mapSet(state, setId, (s) => ({
    ...s,
    cylinders: s.cylinders.map((c) => ({ ...c, status: "Issued", condition: data.condition })),
    issue: {
      jobId: data.jobId,
      machine: data.machine,
      issuedAt: at,
      issuedBy: data.issuedBy,
      receivedBy: data.receivedBy,
      condition: data.condition,
    },
  }));

  return withLog(next, {
    at,
    action: "Issued",
    setId,
    jobId: data.jobId,
    machine: data.machine,
    by: data.issuedBy,
    note: `Received by ${data.receivedBy}. Condition ${data.condition}`,
  });
}

export function returnSet(state, setId, data, at) {
  const set = state.sets.find((s) => s.id === setId);
  if (!set) return state;

  const damaged = set.cylinders.filter(
    (c) => c.status === "Issued" && data.conditions[c.id] === "Damaged"
  ).length;

  const next = mapSet(state, setId, (s) => ({
    ...s,
    location: data.location,
    issue: null,
    cylinders: s.cylinders.map((c) => {
      if (c.status !== "Issued") return c;
      const cond = data.conditions[c.id] || "Good";
      return {
        ...c,
        condition: cond,
        status: cond === "Damaged" ? "Repair" : "Available",
        usage: Number(c.usage || 0) + 1,
      };
    }),
  }));

  return withLog(next, {
    at,
    action: "Returned",
    setId,
    jobId: set.issue ? set.issue.jobId : "",
    machine: set.issue ? set.issue.machine : "",
    by: data.returnedBy,
    note: `Cleaning: ${data.cleaning}. ${damaged} damaged`,
  });
}

/* ---------- Plates ---------- */
export const addPlate = (state, plate) => ({ ...state, plates: [plate, ...state.plates] });
export const updatePlate = (state, id, patch) => ({
  ...state,
  plates: state.plates.map((p) => (p.id === id ? { ...p, ...patch } : p)),
});
export const removePlate = (state, id) => ({
  ...state,
  plates: state.plates.filter((p) => p.id !== id),
});