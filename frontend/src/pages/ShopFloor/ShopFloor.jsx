import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Factory,
  Clock,
  Play,
  Package,
  Recycle,
  Timer,
  ShieldAlert,
  Plus,
  RotateCcw,
  ClipboardList,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import DataTable from "../../components/common/DataTable";
import RowActions from "../../components/common/RowActions";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useShopFloor from "../../hooks/useShopFloor";
import { getJobs, patchJob } from "../../utils/jobs";
import { machines, processes } from "../../data/planningData";
import {
  shiftNames,
  qcResults,
  qcTone,
  currentShift,
  fmtClock,
  fmtMin,
} from "../../data/shopfloorData";
import {
  runDown,
  startRun,
  addOutput,
  addWaste,
  pauseRun,
  resumeRun,
  markDown,
  markFixed,
  stopRun,
  nextEntryId,
  addEntry,
  updateEntry,
  removeEntry,
} from "../../data/floorActions";
import MachineTile from "./MachineTile";
import Console from "./Console";
import LogFeed from "./LogFeed";
import "./ShopFloor.css";

const num = (v) => Number(v || 0).toLocaleString("en-IN");
const DAY = 24 * 3600000;

// One clock for the whole page, ticking every second
function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/* ------------------------------------------------------------------
   Pop-up windows for the production report. Each one returns nothing
   until it has something to show.
------------------------------------------------------------------- */

function EntryFormModal({ form, jobs, onSubmit, onClose }) {
  if (!form) return null;

  const jobIds = Array.from(new Set([...jobs.map((j) => j.id), form.values.jobId].filter(Boolean)));

  const fields = [
    { name: "machine", label: "Machine", type: "select", required: true, options: machines.map((m) => m.name) },
    { name: "jobId", label: "Job number", type: "select", required: true, options: jobIds },
    { name: "operator", label: "Operator", type: "text", required: true, placeholder: "e.g. Ravi" },
    { name: "shift", label: "Shift", type: "select", options: shiftNames },
    { name: "output", label: "Output (units)", type: "number" },
    { name: "waste", label: "Waste (kg)", type: "number" },
    { name: "runMin", label: "Running time (minutes)", type: "number" },
    { name: "downMin", label: "Downtime (minutes)", type: "number" },
    { name: "qc", label: "QC result", type: "select", options: qcResults },
    { name: "remarks", label: "Remarks", type: "text", wide: true, placeholder: "Optional" },
  ];

  const editing = form.mode === "edit";

  return (
    <Modal
      open
      title={editing ? "Edit production entry" : "Add a production entry"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : "Use this for work that was not recorded on the console. Fields with * are required."
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + (form.values.id || "new")}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Add entry"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function DeleteModal({ entry, onConfirm, onClose }) {
  if (!entry) return null;
  return (
    <ConfirmDialog
      open
      title="Delete this entry?"
      message={`Delete production entry ${entry.id} (${entry.jobId} on ${entry.machine})? This cannot be undone.`}
      confirmLabel="Yes, delete"
      onConfirm={onConfirm}
      onCancel={onClose}
    />
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

export default function ShopFloor() {
  const [floor, setFloor, resetFloor] = useShopFloor();
  const now = useNow();
  const shift = currentShift(new Date(now));

  const [openId, setOpenId] = useState(null);
  const [entryForm, setEntryForm] = useState(null); // { mode, values }
  const [toDelete, setToDelete] = useState(null); // an entry
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);
  const closeConsole = useCallback(() => setOpenId(null), []);

  const ok = (text) => setToast({ kind: "ok", text });
  const warn = (text) => setToast({ kind: "warn", text });

  const openMachine = machines.find((m) => m.id === openId) || null;

  // Job cards from Production Planning (read again when the console or a form opens)
  const allJobs = useMemo(() => getJobs(), [openId, entryForm]);

  // Jobs that can start on the open machine
  const availableJobs = useMemo(() => {
    if (!openMachine) return [];
    const taken = Object.values(floor.runs).map((r) => `${r.jobId}|${r.process}`);
    return allJobs
      .filter((j) => j.stage === "Running" && (j.route || []).includes(openMachine.process))
      .filter((j) => !taken.includes(`${j.id}|${openMachine.process}`))
      .filter((j) => !(j.floor && j.floor[openMachine.process] && j.floor[openMachine.process].done))
      .map((j) => ({
        id: j.id,
        product: j.product,
        customer: j.customer,
        qty: j.qty,
        booked: (j.slots || []).some((s) => s.machine === openMachine.name),
      }))
      .sort((a, b) => Number(b.booked) - Number(a.booked));
  }, [openMachine, allJobs, floor.runs]);

  // ---------- Console actions ----------
  const act = (fn, message) => {
    if (!openMachine) return;
    const at = Date.now();
    setFloor((s) => fn(s, openMachine, at));
    if (message) ok(message);
  };

  const handleStart = (data) => {
    if (!openMachine) return;
    if (floor.down[openMachine.id]) {
      warn(`${openMachine.name} is down. Mark it fixed first.`);
      return;
    }
    act((s, m, at) => startRun(s, m, data, at), `${data.job.id} started on ${openMachine.name}`);
  };

  const handleOutput = (qty) => act((s, m, at) => addOutput(s, m, qty, at));
  const handleWaste = (kg) => act((s, m, at) => addWaste(s, m, kg, at));

  const handlePause = (reason) =>
    act(
      (s, m, at) => pauseRun(s, m, reason, at),
      reason === "Machine fault" ? "Machine fault reported. The job is paused." : `Paused: ${reason}`
    );

  const handleResume = () => {
    if (!openMachine) return;
    if (floor.down[openMachine.id]) {
      warn("The machine is down. Mark it fixed before resuming.");
      return;
    }
    act((s, m, at) => resumeRun(s, m, at), "Job resumed");
  };

  const handleFix = () => act((s, m, at) => markFixed(s, m, at), "Machine marked as fixed");
  const handleMarkDown = () => act((s, m, at) => markDown(s, m, at), "Machine reported down");

  // Finish the job: save the entry and update the job card in Production Planning
  const handleFinish = ({ qc, remarks }) => {
    if (!openMachine || !floor.runs[openMachine.id]) return;
    const result = stopRun(floor, openMachine, { qc, remarks }, Date.now());
    if (!result.entry) return;
    setFloor(result.state);

    const entry = result.entry;
    let message = `${entry.jobId} finished on ${openMachine.name}`;
    const job = getJobs().find((j) => j.id === entry.jobId);

    if (job) {
      const stepData = { ...(job.floor || {}) };
      const prev = stepData[entry.process] || { output: 0, waste: 0, done: false };
      stepData[entry.process] = {
        output: prev.output + entry.output,
        waste: Math.round((prev.waste + entry.waste) * 10) / 10,
        done: entry.qc === "Passed" ? true : prev.done,
      };
      const route = job.route || [];
      const allDone = route.length > 0 && route.every((p) => stepData[p] && stepData[p].done);
      patchJob(job.id, { floor: stepData, stage: allDone ? "Completed" : job.stage });
      if (allDone) message = `${entry.jobId} is complete. Every step passed QC.`;
    }

    if (qc !== "Passed") message += `. QC: ${qc}.`;
    setOpenId(null);
    ok(message);
  };

  // ---------- Production report: add, edit, delete ----------
  const openNewEntry = () =>
    setEntryForm({
      mode: "create",
      values: {
        machine: machines[0].name,
        jobId: "",
        operator: "",
        shift: currentShift(),
        output: 0,
        waste: 0,
        runMin: 0,
        downMin: 0,
        qc: "Passed",
        remarks: "",
      },
    });

  const openEditEntry = (row) => setEntryForm({ mode: "edit", values: row });

  const saveEntry = (data) => {
    if (!entryForm) return;
    const machine = machines.find((m) => m.name === data.machine);
    const job = allJobs.find((j) => j.id === data.jobId);
    const fields = {
      ...data,
      machineId: machine ? machine.id : "",
      process: machine ? machine.process : "",
      product: job ? job.product : "",
      customer: job ? job.customer : "",
    };

    if (entryForm.mode === "create") {
      const at = Date.now();
      const entry = {
        id: nextEntryId(floor.history),
        startedAt: at - (data.runMin + data.downMin) * 60000,
        endedAt: at,
        ...fields,
      };
      setFloor((s) => addEntry(s, entry));
      ok("Production entry added");
    } else {
      setFloor((s) => updateEntry(s, entryForm.values.id, fields));
      ok("Entry updated");
    }
    setEntryForm(null);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    setFloor((s) => removeEntry(s, toDelete.id));
    setToDelete(null);
    setToast({ kind: "delete", text: "Entry deleted" });
  };

  const resetAll = () => {
    resetFloor();
    setOpenId(null);
    ok("Demo data restored");
  };

  // ---------- Numbers for the pulse bar ----------
  const runs = Object.values(floor.runs);
  const recent = floor.history.filter((h) => now - h.endedAt < DAY);

  const running = runs.filter((r) => r.status === "Running" && !floor.down[r.machineId]).length;
  const pausedCount = runs.filter((r) => r.status === "Paused" || floor.down[r.machineId]).length;
  const downCount = machines.filter((m) => floor.down[m.id]).length;

  const output = recent.reduce((s, h) => s + Number(h.output), 0) + runs.reduce((s, r) => s + r.output, 0);
  const waste =
    Math.round(
      (recent.reduce((s, h) => s + Number(h.waste), 0) + runs.reduce((s, r) => s + r.waste, 0)) * 10
    ) / 10;
  const downMin =
    recent.reduce((s, h) => s + Number(h.downMin), 0) +
    runs.reduce((s, r) => s + Math.round(runDown(r, now) / 60000), 0);
  const holds = floor.history.filter((h) => h.qc !== "Passed").length;

  const pulse = [
    { icon: Play, color: "green", label: "Machines running", value: `${running} / ${machines.length}`, sub: `${pausedCount} paused, ${downCount} down` },
    { icon: Package, color: "blue", label: "Output, last 24 h", value: num(output), sub: "units made" },
    { icon: Recycle, color: "orange", label: "Waste, last 24 h", value: `${num(waste)} kg`, sub: "trim and rejects" },
    { icon: Timer, color: "yellow", label: "Downtime, last 24 h", value: fmtMin(downMin), sub: "all machines" },
    { icon: ShieldAlert, color: "rose", label: "QC holds or fails", value: holds, sub: "need a decision" },
  ];

  const reportColumns = [
    { key: "id", label: "Entry", className: "mono" },
    { key: "endedAt", label: "Finished", render: (v) => fmtClock(v) },
    { key: "machine", label: "Machine" },
    { key: "jobId", label: "Job", className: "mono" },
    { key: "operator", label: "Operator" },
    { key: "output", label: "Output", render: num },
    { key: "waste", label: "Waste (kg)", render: num },
    { key: "downMin", label: "Downtime", render: (v) => fmtMin(v) },
    {
      key: "qc",
      label: "QC",
      render: (v) => <span className={`badge badge-${qcTone[v] || "blue"}`}>{v}</span>,
    },
    {
      key: "_actions",
      label: "Actions",
      render: (_, row) => (
        <RowActions onEdit={() => openEditEntry(row)} onDelete={() => setToDelete(row)} />
      ),
    },
  ];

  return (
    <div className="sf">
      <PageHeader
        icon={Factory}
        title="Shop Floor"
        description="Tap a machine to start a job and record what it makes."
      >
        <div className="sf-head-right">
          <span className="sf-chip">
            <Clock size={15} />
            {new Date(now).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}
          </span>
          <span className="sf-chip strong">{shift}</span>
          <button type="button" className="btn btn-ghost" onClick={resetAll}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
        </div>
      </PageHeader>

      <div className="pulse">
        {pulse.map(({ icon: Icon, color, label, value, sub }) => (
          <div className="pulse-cell" key={label}>
            <span className={`pulse-ico grad-${color}`}>
              <Icon size={22} />
            </span>
            <div>
              <small>{label}</small>
              <strong>{value}</strong>
              <em>{sub}</em>
            </div>
          </div>
        ))}
      </div>

      <div className="sf-main">
        <div className="sf-floor">
          {processes.map((p) => {
            const list = machines.filter((m) => m.process === p.name);
            if (list.length === 0) return null;
            const active = list.filter((m) => floor.runs[m.id] && !floor.down[m.id]).length;
            return (
              <section className="zone" key={p.name}>
                <header className={`zone-head grad-${p.color}`}>
                  <span>{p.name}</span>
                  <small>
                    {active} of {list.length} busy
                  </small>
                </header>
                <div className="zone-grid">
                  {list.map((m) => (
                    <MachineTile
                      key={m.id}
                      machine={m}
                      run={floor.runs[m.id] || null}
                      isDown={Boolean(floor.down[m.id])}
                      now={now}
                      onOpen={() => setOpenId(m.id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <Panel
          title="Live log"
          subtitle="Newest first"
          help="Every start, output entry, pause, breakdown and finish is recorded here with the time, so the next shift knows what happened."
          className="sf-log"
        >
          <LogFeed items={floor.log.slice(0, 30)} />
        </Panel>
      </div>

      <Panel
        title="Production report"
        subtitle={`${floor.history.length} finished runs`}
        help="Each time an operator finishes a job step, one line is saved here. Add a line by hand if something was not recorded on the console, and edit or delete a wrong one."
        action={
          <button type="button" className="btn btn-primary btn-sm" onClick={openNewEntry}>
            <Plus size={14} />
            Add entry
          </button>
        }
      >
        {floor.history.length === 0 ? (
          <div className="sf-empty">
            <ClipboardList size={28} />
            <p>No finished runs yet. They appear here when an operator presses Finish job.</p>
          </div>
        ) : (
          <DataTable columns={reportColumns} rows={floor.history} rowKey="id" />
        )}
      </Panel>

      {openMachine && (
        <Console
          machine={openMachine}
          run={floor.runs[openMachine.id] || null}
          isDown={Boolean(floor.down[openMachine.id])}
          jobs={availableJobs}
          log={floor.log.filter((l) => l.machineId === openMachine.id).slice(0, 20)}
          now={now}
          shift={shift}
          onClose={closeConsole}
          onStart={handleStart}
          onOutput={handleOutput}
          onWaste={handleWaste}
          onPause={handlePause}
          onResume={handleResume}
          onFinish={handleFinish}
          onFix={handleFix}
          onMarkDown={handleMarkDown}
        />
      )}

      <EntryFormModal form={entryForm} jobs={allJobs} onSubmit={saveEntry} onClose={() => setEntryForm(null)} />
      <DeleteModal entry={toDelete} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}