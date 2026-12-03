const MIN = 60000;
const uid = () => Math.random().toString(36).slice(2, 7);
const fmt = (n) => Number(n).toLocaleString("en-IN");

// Running time of a run, not counting paused time
export const runElapsed = (run, now) =>
  run.runMs + (run.status === "Running" ? now - run.lastStart : 0);

// Downtime of a run, including the current pause
export const runDown = (run, now) =>
  run.downMs + (run.status === "Paused" ? now - run.pausedAt : 0);

function withLog(state, machine, kind, text, at) {
  const entry = { id: `${at}-${uid()}`, at, machineId: machine.id, machine: machine.name, kind, text };
  return { ...state, log: [entry, ...state.log].slice(0, 150) };
}

const setRun = (state, machineId, run) => ({ ...state, runs: { ...state.runs, [machineId]: run } });

export function nextEntryId(history) {
  const max = history.reduce((hi, h) => {
    const n = parseInt(String(h.id).split("-").pop(), 10);
    return Number.isNaN(n) ? hi : Math.max(hi, n);
  }, 0);
  return `PR-${String(max + 1).padStart(4, "0")}`;
}

export function startRun(state, machine, { job, operator, shift, setupMin }, at) {
  const run = {
    machineId: machine.id,
    jobId: job.id,
    product: job.product,
    customer: job.customer,
    process: machine.process,
    planned: Number(job.qty) || 0,
    operator,
    shift,
    setupMin: Number(setupMin) || 0,
    startedAt: at,
    status: "Running",
    lastStart: at,
    runMs: 0,
    pausedAt: 0,
    pauseReason: "",
    downMs: 0,
    output: 0,
    waste: 0,
  };
  return withLog(
    setRun(state, machine.id, run),
    machine,
    "start",
    `${operator} started ${job.id} (${job.product})`,
    at
  );
}

export function addOutput(state, machine, qty, at) {
  const run = state.runs[machine.id];
  if (!run || !(qty > 0)) return state;
  const next = { ...run, output: run.output + qty };
  return withLog(
    setRun(state, machine.id, next),
    machine,
    "output",
    `Output +${fmt(qty)} (total ${fmt(next.output)})`,
    at
  );
}

export function addWaste(state, machine, kg, at) {
  const run = state.runs[machine.id];
  if (!run || !(kg > 0)) return state;
  const next = { ...run, waste: Math.round((run.waste + kg) * 10) / 10 };
  return withLog(
    setRun(state, machine.id, next),
    machine,
    "waste",
    `Waste +${kg} kg (total ${next.waste} kg)`,
    at
  );
}

export function pauseRun(state, machine, reason, at) {
  const run = state.runs[machine.id];
  if (!run || run.status !== "Running") return state;
  const next = {
    ...run,
    status: "Paused",
    runMs: run.runMs + (at - run.lastStart),
    pausedAt: at,
    pauseReason: reason,
  };
  let s = setRun(state, machine.id, next);
  if (reason === "Machine fault") {
    s = { ...s, down: { ...s.down, [machine.id]: true } };
    return withLog(s, machine, "breakdown", "Machine fault reported. Job paused", at);
  }
  return withLog(s, machine, "pause", `Paused: ${reason}`, at);
}

export function resumeRun(state, machine, at) {
  const run = state.runs[machine.id];
  if (!run || run.status !== "Paused") return state;
  const waited = at - run.pausedAt;
  const next = {
    ...run,
    status: "Running",
    lastStart: at,
    downMs: run.downMs + waited,
    pausedAt: 0,
    pauseReason: "",
  };
  return withLog(
    setRun(state, machine.id, next),
    machine,
    "resume",
    `Resumed after ${Math.max(1, Math.round(waited / MIN))} min`,
    at
  );
}

export function markDown(state, machine, at) {
  if (state.down[machine.id]) return state;
  return withLog(
    { ...state, down: { ...state.down, [machine.id]: true } },
    machine,
    "breakdown",
    "Machine reported down",
    at
  );
}

export function markFixed(state, machine, at) {
  if (!state.down[machine.id]) return state;
  return withLog(
    { ...state, down: { ...state.down, [machine.id]: false } },
    machine,
    "fixed",
    "Machine fixed and back in service",
    at
  );
}

// Finishes the run and saves it in the production report
export function stopRun(state, machine, { qc, remarks }, at) {
  const run = state.runs[machine.id];
  if (!run) return { state, entry: null };

  const runMs = run.runMs + (run.status === "Running" ? at - run.lastStart : 0);
  const downMs = run.downMs + (run.status === "Paused" ? at - run.pausedAt : 0);

  const entry = {
    id: nextEntryId(state.history),
    jobId: run.jobId,
    product: run.product,
    customer: run.customer,
    machine: machine.name,
    machineId: machine.id,
    process: run.process,
    operator: run.operator,
    shift: run.shift,
    startedAt: run.startedAt,
    endedAt: at,
    runMin: Math.round(runMs / MIN),
    downMin: Math.round(downMs / MIN),
    output: run.output,
    waste: run.waste,
    qc,
    remarks: remarks || "",
  };

  const runs = { ...state.runs };
  delete runs[machine.id];

  const next = withLog(
    { ...state, runs, history: [entry, ...state.history] },
    machine,
    "stop",
    `Finished ${run.jobId}: ${fmt(run.output)} made, QC ${qc}`,
    at
  );
  return { state: next, entry };
}

// Production report: add, edit, delete
export const addEntry = (state, entry) => ({ ...state, history: [entry, ...state.history] });
export const updateEntry = (state, id, changes) => ({
  ...state,
  history: state.history.map((h) => (h.id === id ? { ...h, ...changes } : h)),
});
export const removeEntry = (state, id) => ({
  ...state,
  history: state.history.filter((h) => h.id !== id),
});