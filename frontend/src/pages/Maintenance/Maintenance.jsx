import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wrench,
  HeartPulse,
  CalendarDays,
  ClipboardList,
  IndianRupee,
  Plus,
  RotateCcw,
  Info,
  AlertTriangle,
  CalendarClock,
  Search,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useMaintenance from "../../hooks/useMaintenance";
import { readFloor, setMachineDown } from "../../utils/floorLink";
import { readInventory, writeInventory } from "../../utils/inventoryStore";
import { issueStock } from "../../data/inventoryActions";
import { stockOf } from "../../data/inventoryData";
import { addDays, fmtShort, toISO, todayISO } from "../../utils/dates";
import { fmtMin } from "../../data/shopfloorData";
import { formatINR, formatCompactINR } from "../../data/dashboardData";
import {
  DAY,
  woStages,
  stageTone,
  severities,
  sevBadge,
  technicians,
  partUnits,
  OTHER_PART,
  woClosed,
  isOpenBreakdown,
  nextWoId,
  woCost,
  nextDue,
  dueInfo,
  healthTone,
  machineHealth,
  machineStatus,
  machineStats,
  blankOrder,
} from "../../data/maintenanceData";
import {
  addOrder,
  patchOrder,
  removeOrder,
  addPart,
  removePart,
  editMachine,
  setPmDone,
} from "../../data/maintenanceActions";
import { FleetStrip } from "./Fleet";
import MachineCard from "./MachineCard";
import MaintCalendar from "./MaintCalendar";
import WorkOrderDrawer from "./WorkOrderDrawer";
import MachineDrawer from "./MachineDrawer";
import "./Maintenance.css";

const money = (v) => formatINR(Math.round(Number(v) || 0));

const views = [
  { id: "board", label: "Health board", icon: HeartPulse, help: "One card per machine, worst health first. The ring is the health score. Open a machine to see its history, or report a breakdown." },
  { id: "calendar", label: "Calendar", icon: CalendarDays, help: "Red is a breakdown, blue is planned maintenance, yellow dotted is a service that is due, green is done. Click a day to see it or to schedule work." },
  { id: "orders", label: "Work orders", icon: ClipboardList, help: "Every maintenance job. Open one to move it through its steps, add spare parts and see its cost." },
  { id: "costs", label: "Cost and downtime", icon: IndianRupee, help: "What each machine cost us and how long it was stopped in the last 90 days, plus the spare parts used." },
];

/* ------------------------------------------------------------------
   The steps of a work order. Each step opens a small form.
------------------------------------------------------------------- */
const STEPS = {
  inspect: {
    title: "Start inspection",
    sub: "Who will inspect the machine?",
    label: "Start inspection",
    fields: [
      { name: "assignedTo", label: "Technician", type: "select", required: true, wide: true, options: technicians },
      { name: "vendor", label: "External vendor (optional)", type: "text", wide: true, placeholder: "Only if an outside company is called" },
    ],
    initial: (o) => ({ assignedTo: o.assignedTo, vendor: o.vendor }),
    apply: (o, d) => ({ stage: "Inspection", assignedTo: d.assignedTo, vendor: d.vendor }),
    text: (o, d) => `Inspection started by ${d.assignedTo}`,
    done: (o) => `${o.id} is in inspection.`,
  },
  repair: {
    title: "Record the cause and start repair",
    sub: "What went wrong, and what will be repaired?",
    label: "Start repair",
    fields: [
      { name: "cause", label: "Root cause", type: "text", required: true, wide: true, placeholder: "e.g. Heating element burnt out" },
      { name: "plan", label: "What will be repaired?", type: "text", required: true, wide: true, placeholder: "e.g. Replace the heating element" },
    ],
    initial: (o) => ({ cause: o.cause, plan: o.plan }),
    apply: (o, d) => ({ stage: "Repair", cause: d.cause, plan: d.plan }),
    text: (o, d) => `Root cause recorded: ${d.cause}`,
    done: (o) => `${o.id} is in repair. Add the spare parts you use.`,
  },
  test: {
    title: "Repair finished",
    sub: "Tell us what was done. The machine goes to testing.",
    label: "Send for testing",
    fields: [
      { name: "action", label: "Work done", type: "text", required: true, wide: true, placeholder: "e.g. Replaced the heating element and recalibrated" },
      { name: "labourHours", label: "Labour (hours)", type: "number" },
      { name: "labourCost", label: "Labour cost (₹)", type: "number" },
      { name: "vendorCost", label: "Outside vendor cost (₹)", type: "number" },
    ],
    initial: (o) => ({ action: o.action, labourHours: o.labourHours, labourCost: o.labourCost, vendorCost: o.vendorCost }),
    apply: (o, d) => ({
      stage: "Testing",
      action: d.action,
      labourHours: Number(d.labourHours) || 0,
      labourCost: Number(d.labourCost) || 0,
      vendorCost: Number(d.vendorCost) || 0,
      testResult: "",
    }),
    text: (o, d) => `Repair finished: ${d.action}`,
    done: (o) => `${o.id} is ready for testing.`,
  },
  result: {
    title: "Test result",
    sub: "Did the machine work properly when tested?",
    label: "Save result",
    fields: [
      { name: "result", label: "Result", type: "select", options: ["Passed", "Failed"] },
      { name: "notes", label: "Notes (optional)", type: "text", wide: true },
    ],
    initial: () => ({ result: "Passed", notes: "" }),
    apply: (o, d) =>
      d.result === "Passed" ? { stage: "Approval", testResult: "Passed" } : { stage: "Repair", testResult: "Failed" },
    text: (o, d) => `Test ${d.result.toLowerCase()}${d.notes ? `: ${d.notes}` : ""}`,
    done: (o) => `${o.id} passed the test. It needs approval.`,
  },
  approve: {
    title: "Approve and return to service",
    sub: "The machine is released only after approval.",
    label: "Approve",
    fields: [{ name: "approvedBy", label: "Approved by", type: "text", required: true, wide: true, placeholder: "e.g. Production Manager" }],
    initial: () => ({ approvedBy: "" }),
    apply: (o, d, at) => ({ stage: "Back in service", approvedBy: d.approvedBy, restoredAt: at }),
    text: (o, d) => `${d.approvedBy} approved. Machine back in service`,
    done: (o) => `${o.id} closed. The machine is back in service and free in Shop Floor.`,
  },
  startPm: {
    title: "Start maintenance",
    sub: "Who is doing the work?",
    label: "Start work",
    fields: [{ name: "assignedTo", label: "Technician", type: "select", required: true, wide: true, options: technicians }],
    initial: (o) => ({ assignedTo: o.assignedTo }),
    apply: (o, d) => ({ stage: "In progress", assignedTo: d.assignedTo }),
    text: (o, d) => `Work started by ${d.assignedTo}`,
    done: (o) => `${o.id} is in progress.`,
  },
  finishPm: {
    title: "Finish maintenance",
    sub: "The machine's next service date restarts from today.",
    label: "Finish",
    fields: [
      { name: "findings", label: "What was found and done?", type: "text", required: true, wide: true, placeholder: "e.g. Blades checked, one replaced" },
      { name: "labourHours", label: "Labour (hours)", type: "number" },
      { name: "labourCost", label: "Labour cost (₹)", type: "number" },
    ],
    initial: (o) => ({ findings: o.action, labourHours: o.labourHours, labourCost: o.labourCost }),
    apply: (o, d, at) => ({
      stage: "Done",
      action: d.findings,
      labourHours: Number(d.labourHours) || 0,
      labourCost: Number(d.labourCost) || 0,
      doneOn: todayISO(),
      doneAt: at,
    }),
    text: (o, d) => `Finished: ${d.findings}`,
    done: (o) => `${o.id} is done. The next service date has been reset.`,
  },
};

/* ------------------------------------------------------------------
   Pop-up forms. Each returns nothing until it has something to show.
------------------------------------------------------------------- */

function ReportModal({ form, machineNames, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "machine", label: "Machine", type: "select", required: true, wide: true, options: machineNames },
    { name: "title", label: "What happened?", type: "text", required: true, wide: true, placeholder: "e.g. Heater fault: temperature does not reach the set value" },
    { name: "severity", label: "How serious is it?", type: "select", options: severities, hint: "Critical means the plant cannot run" },
    { name: "reportedBy", label: "Reported by", type: "text", required: true, placeholder: "e.g. Kiran" },
  ];
  return (
    <Modal open title="Report a breakdown" subtitle="The machine is marked down in Shop Floor straight away." onClose={onClose}>
      <RecordForm fields={fields} initial={form.values} submitLabel="Report breakdown" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function PmModal({ form, machineNames, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "machine", label: "Machine", type: "select", required: true, wide: true, options: machineNames },
    { name: "title", label: "What is the work?", type: "text", required: true, wide: true, placeholder: "e.g. Blade inspection" },
    { name: "date", label: "Planned date", type: "date", required: true },
    { name: "assignedTo", label: "Technician", type: "select", options: technicians },
  ];
  return (
    <Modal open title="Schedule maintenance" subtitle="Planned work before a breakdown happens." onClose={onClose}>
      <RecordForm key={form.values.machine + form.values.date} fields={fields} initial={form.values} submitLabel="Schedule" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function StepModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const cfg = STEPS[form.step];
  if (!cfg) return null;
  return (
    <Modal open title={cfg.title} subtitle={cfg.sub} onClose={onClose}>
      <RecordForm key={form.step + form.woId} fields={cfg.fields} initial={form.values} submitLabel={cfg.label} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function EditOrderModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const breakdown = form.kind === "Breakdown";
  const fields = breakdown
    ? [
        { name: "title", label: "What happened?", type: "text", required: true, wide: true },
        { name: "severity", label: "How serious is it?", type: "select", options: severities },
        { name: "vendor", label: "External vendor", type: "text" },
      ]
    : [
        { name: "title", label: "What is the work?", type: "text", required: true, wide: true },
        { name: "scheduledFor", label: "Planned date", type: "date", required: true },
        { name: "assignedTo", label: "Technician", type: "select", options: technicians },
      ];
  return (
    <Modal open title="Edit work order" subtitle={form.id} onClose={onClose}>
      <RecordForm key={form.id} fields={fields} initial={form.values} submitLabel="Save changes" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function PartModal({ form, spares, onSubmit, onClose }) {
  if (!form) return null;
  const options = [
    ...spares.filter((s) => s.avail > 0).map((s) => `${s.item.id} - ${s.item.name} (${s.avail} ${s.item.uom} in stock)`),
    OTHER_PART,
  ];
  const fields = [
    { name: "part", label: "Part", type: "select", wide: true, options, hint: "Stock parts are issued from the warehouse. Choose Other for a part bought outside." },
    { name: "qty", label: "Quantity", type: "number", required: true },
    { name: "name", label: "Part name (Other only)", type: "text", placeholder: "e.g. Thermocouple" },
    { name: "uom", label: "Unit (Other only)", type: "select", options: partUnits },
    { name: "unitCost", label: "Price of one (Other only, ₹)", type: "number" },
  ];
  return (
    <Modal open title="Add a spare part" subtitle={`For ${form.woId}`} onClose={onClose}>
      <RecordForm
        key={form.woId}
        fields={fields}
        initial={{ part: options[0], qty: 1, name: "", uom: "nos", unitCost: 0 }}
        submitLabel="Add part"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function MachineModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "make", label: "Make", type: "text", required: true },
    { name: "model", label: "Model", type: "text" },
    { name: "serial", label: "Serial number", type: "text" },
    { name: "installed", label: "Installed on", type: "date" },
    { name: "hours", label: "Running hours", type: "number" },
    { name: "owner", label: "Machine owner", type: "text" },
    { name: "warrantyTill", label: "Warranty until", type: "date" },
    { name: "pmTask", label: "Service work", type: "text", required: true, hint: "e.g. Blade inspection" },
    { name: "pmEvery", label: "Service every (days)", type: "number", required: true },
    { name: "lastDone", label: "Last serviced on", type: "date", required: true },
  ];
  return (
    <Modal open title={`Edit ${form.name}`} subtitle="The machine master. Changing the service plan changes the next service date." onClose={onClose}>
      <RecordForm key={form.id} fields={fields} initial={form.values} submitLabel="Save changes" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function AskModal({ ask, onClose }) {
  if (!ask) return null;
  return <ConfirmDialog open title={ask.title} message={ask.message} confirmLabel={ask.label} onConfirm={ask.run} onCancel={onClose} />;
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

function useTicker(ms) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return now;
}

export default function Maintenance() {
  const [m, setM, resetM] = useMaintenance();
  const [inv, setInv] = useState(readInventory);
  const [floor, setFloor] = useState(readFloor);
  const now = useTicker(30000);

  const [view, setView] = useState("board");
  const [openWoId, setOpenWoId] = useState(null);
  const [openMachineId, setOpenMachineId] = useState(null);
  const [cal, setCal] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [day, setDay] = useState(todayISO());
  const [woFilter, setWoFilter] = useState("Open");
  const [woQuery, setWoQuery] = useState("");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const ok = (text) => setToast({ kind: "ok", text });
  const warn = (text) => setToast({ kind: "warn", text });
  const closeModal = () => setModal(null);
  const at = (type) => (modal && modal.type === type ? modal : null);
  const refreshFloor = () => setFloor(readFloor());

  const orders = m.orders;
  const byId = useMemo(() => Object.fromEntries(m.machines.map((x) => [x.id, x])), [m.machines]);
  const byName = useMemo(() => Object.fromEntries(m.machines.map((x) => [x.name, x])), [m.machines]);
  const machineNames = m.machines.map((x) => x.name);

  const spares = useMemo(
    () =>
      inv.items
        .filter((i) => i.category === "Spare parts")
        .map((i) => ({ item: i, avail: stockOf(i, inv.lots).available })),
    [inv]
  );

  // ---------- Health of every machine ----------
  const rows = useMemo(
    () =>
      m.machines.map((mc) => {
        const health = machineHealth(mc, orders, now);
        return {
          m: mc,
          health,
          tone: healthTone(health.score),
          status: machineStatus(mc, orders, floor),
          due: dueInfo(mc),
          openCount: orders.filter((o) => o.machineId === mc.id && !woClosed(o)).length,
          stats: machineStats(mc, orders, now),
        };
      }),
    [m.machines, orders, floor, now]
  );

  const boardRows = rows.slice().sort((a, b) => a.health.score - b.health.score);
  const avgHealth = rows.length ? Math.round(rows.reduce((s, r) => s + r.health.score, 0) / rows.length) : 0;
  const downCount = rows.filter((r) => r.status === "Breakdown").length;
  const dueSoon = rows.filter((r) => r.due.days <= 3).length;
  const openCount = orders.filter((o) => !woClosed(o)).length;
  const cost90 = orders.filter((o) => now - o.createdAt <= 90 * DAY).reduce((s, o) => s + woCost(o), 0);

  const openWo = orders.find((o) => o.id === openWoId) || null;
  const openRow = rows.find((r) => r.m.id === openMachineId) || null;

  // ---------- Calendar items ----------
  const calItems = useMemo(() => {
    const map = {};
    const put = (iso, item) => {
      if (!iso) return;
      if (!map[iso]) map[iso] = [];
      map[iso].push(item);
    };
    orders.forEach((o) => {
      const mc = byId[o.machineId];
      const name = mc ? mc.name : o.machineId;
      if (o.kind === "Breakdown") put(toISO(new Date(o.reportedAt)), { key: o.id, tone: "red", label: `Breakdown: ${name}`, woId: o.id });
      else if (o.stage === "Done") put(o.doneOn, { key: o.id, tone: "green", label: `Done: ${name}`, woId: o.id });
      else put(o.scheduledFor, { key: o.id, tone: "blue", label: `Planned: ${name}`, woId: o.id });
    });
    m.machines.forEach((mc) => {
      const planned = orders.some((o) => o.machineId === mc.id && o.kind === "Preventive" && !woClosed(o));
      if (!planned) put(nextDue(mc), { key: `due-${mc.id}`, tone: "amber", label: `Due: ${mc.name}`, machineId: mc.id });
    });
    return map;
  }, [orders, m.machines, byId]);

  const dayItems = calItems[day] || [];

  // ---------- Report a breakdown ----------
  const openReport = (machineId) =>
    setModal({
      type: "report",
      values: { machine: machineId && byId[machineId] ? byId[machineId].name : "", title: "", severity: "Medium", reportedBy: "" },
    });

  const saveReport = (d) => {
    const mc = byName[d.machine];
    if (!mc) return warn("Choose the machine.");
    const clash = orders.find((o) => o.machineId === mc.id && isOpenBreakdown(o));
    if (clash) return warn(`${mc.name} already has an open breakdown (${clash.id}). Open that one instead.`);

    const time = Date.now();
    const wo = {
      ...blankOrder(),
      id: nextWoId(orders),
      machineId: mc.id,
      kind: "Breakdown",
      title: d.title,
      severity: d.severity,
      reportedBy: d.reportedBy,
      createdAt: time,
      reportedAt: time,
      stage: "Reported",
    };
    setM((s) => addOrder(s, wo, time, `Breakdown reported by ${d.reportedBy}`));
    setMachineDown(mc.id, true);
    refreshFloor();
    closeModal();
    setOpenMachineId(null);
    setOpenWoId(wo.id);
    warn(`${wo.id} created. ${mc.name} is marked down in Shop Floor. If a job is running on it, pause it there.`);
  };

  // ---------- Schedule preventive maintenance ----------
  const openPm = (machineId, date) => {
    const mc = machineId && byId[machineId] ? byId[machineId] : m.machines[0];
    setModal({
      type: "pm",
      values: { machine: mc.name, title: mc.pm.task, date: date || todayISO(), assignedTo: technicians[0] },
    });
  };

  const savePm = (d) => {
    const mc = byName[d.machine];
    if (!mc) return warn("Choose the machine.");
    if (d.date < todayISO()) return warn("Choose today or a later date.");
    const time = Date.now();
    const wo = {
      ...blankOrder(),
      id: nextWoId(orders),
      machineId: mc.id,
      kind: "Preventive",
      title: d.title,
      assignedTo: d.assignedTo,
      createdAt: time,
      scheduledFor: d.date,
      stage: "Scheduled",
    };
    setM((s) => addOrder(s, wo, time, `Maintenance scheduled for ${fmtShort(d.date)}`));
    closeModal();
    setView("calendar");
    setDay(d.date);
    setCal({ y: Number(d.date.slice(0, 4)), m: Number(d.date.slice(5, 7)) - 1 });
    ok(`${wo.id} scheduled for ${mc.name} on ${fmtShort(d.date)}.`);
  };

  const autoSchedule = () => {
    const time = Date.now();
    const today = todayISO();
    const created = [];
    m.machines.forEach((mc, i) => {
      const planned = orders.some((o) => o.machineId === mc.id && o.kind === "Preventive" && !woClosed(o));
      const d = dueInfo(mc);
      if (planned || d.days > 7) return;
      created.push({
        ...blankOrder(),
        id: nextWoId([...orders, ...created]),
        machineId: mc.id,
        kind: "Preventive",
        title: mc.pm.task,
        assignedTo: technicians[i % 3],
        createdAt: time,
        scheduledFor: d.days < 0 ? today : nextDue(mc),
        stage: "Scheduled",
      });
    });
    if (created.length === 0) return warn("Nothing to schedule. Every machine due within 7 days already has a planned job.");
    setM((s) => created.reduce((acc, w) => addOrder(acc, w, time, `Maintenance scheduled for ${fmtShort(w.scheduledFor)}`), s));
    setView("calendar");
    ok(`${created.length} maintenance job${created.length > 1 ? "s" : ""} scheduled for the machines that are due.`);
  };

  // ---------- Moving a work order forward ----------
  const openStep = (key) => {
    if (!openWo || !STEPS[key]) return;
    if (key === "approve" && openWo.testResult !== "Passed") return warn("The machine must pass its test before it can be approved.");
    setModal({ type: "step", step: key, woId: openWo.id, values: STEPS[key].initial(openWo) });
  };

  const doStep = (data) => {
    if (!modal || modal.type !== "step") return;
    const cfg = STEPS[modal.step];
    const wo = orders.find((o) => o.id === modal.woId);
    if (!cfg || !wo) return;
    const time = Date.now();
    const patch = cfg.apply(wo, data, time);
    setM((s) => patchOrder(s, wo.id, patch, time, cfg.text(wo, data)));
    if (modal.step === "approve") {
      setMachineDown(wo.machineId, false);
      refreshFloor();
    }
    if (modal.step === "finishPm") setM((s) => setPmDone(s, wo.machineId, todayISO()));
    const failed = modal.step === "result" && data.result === "Failed";
    closeModal();
    if (failed) warn(`${wo.id} failed the test and is back in repair.`);
    else ok(cfg.done(wo, data));
  };

  // ---------- Spare parts ----------
  const openPart = () => openWo && setModal({ type: "part", woId: openWo.id });

  const savePart = (d) => {
    if (!modal) return;
    const wo = orders.find((o) => o.id === modal.woId);
    if (!wo) return;
    const qty = Number(d.qty);
    if (!(qty > 0)) return warn("Quantity must be above 0.");
    const time = Date.now();

    if (d.part === OTHER_PART) {
      if (!String(d.name).trim()) return warn("Enter the part name.");
      const part = {
        id: `P${time}`,
        name: String(d.name).trim(),
        qty,
        uom: d.uom,
        cost: Math.round(qty * Number(d.unitCost || 0)),
        source: "Outside",
        itemId: "",
        lotId: "",
      };
      setM((s) => addPart(s, wo.id, part, time));
      closeModal();
      ok(`${part.name} added to ${wo.id}.`);
      return;
    }

    const itemId = String(d.part).split(" - ")[0];
    const item = inv.items.find((i) => i.id === itemId);
    if (!item) return warn("That part is not in the stock list any more.");
    const lot = inv.lots.find((l) => l.itemId === itemId && l.status === "Available" && Number(l.qty) >= qty);
    if (!lot) return warn(`No single lot of ${item.name} has ${qty} ${item.uom} available. Check Inventory.`);

    const nextInv = issueStock(inv, lot.id, qty, { ref: wo.id, by: "Maintenance" }, time);
    setInv(nextInv);
    writeInventory(nextInv);
    const part = {
      id: `P${time}`,
      name: item.name,
      qty,
      uom: item.uom,
      cost: Math.round(qty * Number(item.rate)),
      source: "Stock",
      itemId,
      lotId: lot.id,
    };
    setM((s) => addPart(s, wo.id, part, time));
    closeModal();
    ok(`${qty} ${item.uom} of ${item.name} issued from the warehouse to ${wo.id}.`);
  };

  const removeOutsidePart = (partId) => {
    if (!openWo) return;
    setM((s) => removePart(s, openWo.id, partId, Date.now()));
  };

  // ---------- Edit and delete a work order ----------
  const openEditOrder = () => {
    if (!openWo) return;
    const o = openWo;
    setModal({
      type: "edit",
      id: o.id,
      kind: o.kind,
      values:
        o.kind === "Breakdown"
          ? { title: o.title, severity: o.severity || severities[1], vendor: o.vendor }
          : { title: o.title, scheduledFor: o.scheduledFor, assignedTo: technicians.includes(o.assignedTo) ? o.assignedTo : technicians[0] },
    });
  };

  const saveEditOrder = (d) => {
    if (!modal) return;
    setM((s) => patchOrder(s, modal.id, d, Date.now(), "Details edited"));
    closeModal();
    ok("Work order updated");
  };

  const askDeleteOrder = () => {
    if (!openWo) return;
    const o = openWo;
    setModal({
      type: "ask",
      title: "Delete this work order?",
      message: `You are about to delete ${o.id} (${o.title}). Parts already issued from the warehouse are not returned to stock. This cannot be undone.`,
      label: "Yes, delete",
      run: () => {
        setM((s) => removeOrder(s, o.id));
        const other = orders.some((x) => x.id !== o.id && x.machineId === o.machineId && isOpenBreakdown(x));
        if (isOpenBreakdown(o) && !other) {
          setMachineDown(o.machineId, false);
          refreshFloor();
        }
        setOpenWoId(null);
        closeModal();
        setToast({ kind: "delete", text: "Work order deleted" });
      },
    });
  };

  // ---------- Edit a machine ----------
  const openEditMachine = () => {
    if (!openRow) return;
    const mc = openRow.m;
    setModal({
      type: "machine",
      id: mc.id,
      name: mc.name,
      values: {
        make: mc.make, model: mc.model, serial: mc.serial, installed: mc.installed, hours: mc.hours,
        owner: mc.owner, warrantyTill: mc.warrantyTill,
        pmTask: mc.pm.task, pmEvery: mc.pm.everyDays, lastDone: mc.pm.lastDone,
      },
    });
  };

  const saveMachine = (d) => {
    if (!modal) return;
    if (!(Number(d.pmEvery) > 0)) return warn("Service every (days) must be above 0.");
    setM((s) =>
      editMachine(s, modal.id, {
        make: d.make, model: d.model, serial: d.serial, installed: d.installed, hours: d.hours,
        owner: d.owner, warrantyTill: d.warrantyTill,
        pm: { task: d.pmTask, everyDays: d.pmEvery, lastDone: d.lastDone },
      })
    );
    closeModal();
    ok("Machine updated");
  };

  const resetAll = () => {
    resetM();
    setOpenWoId(null);
    setOpenMachineId(null);
    ok("Demo data restored");
  };

  // ---------- Calendar controls ----------
  const shiftMonth = (n) =>
    setCal((c) => {
      const d = new Date(c.y, c.m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  const goToday = () => {
    const d = new Date();
    setCal({ y: d.getFullYear(), m: d.getMonth() });
    setDay(todayISO());
  };

  // ---------- Work order list ----------
  const q = woQuery.trim().toLowerCase();
  const shownOrders = orders
    .filter((o) => {
      if (woFilter === "Open" && woClosed(o)) return false;
      if (woFilter === "Breakdowns" && o.kind !== "Breakdown") return false;
      if (woFilter === "Preventive" && o.kind !== "Preventive") return false;
      if (woFilter === "Closed" && !woClosed(o)) return false;
      const name = byId[o.machineId] ? byId[o.machineId].name : "";
      return !q || `${o.id} ${o.title} ${name} ${o.assignedTo}`.toLowerCase().includes(q);
    })
    .sort((a, b) => b.createdAt - a.createdAt);

  // ---------- Cost tables ----------
  const costRows = rows.map((r) => ({
    id: r.m.id,
    name: r.m.name,
    breakdowns: r.stats.breakdowns,
    downMin: r.stats.downMin,
    cost: r.stats.cost,
    pmDone: r.stats.pmDone,
  }));
  const maxDown = Math.max(1, ...costRows.map((r) => r.downMin));
  const maxCost = Math.max(1, ...costRows.map((r) => r.cost));

  const costColumns = [
    { key: "name", label: "Machine" },
    { key: "breakdowns", label: "Breakdowns" },
    {
      key: "downMin",
      label: "Downtime",
      render: (v) => (
        <span className="mn-barcell">
          <span className="mn-bar"><i className="b-rose" style={{ width: `${(v / maxDown) * 100}%` }} /></span>
          <small>{fmtMin(v)}</small>
        </span>
      ),
    },
    {
      key: "cost",
      label: "Repair and service cost",
      render: (v) => (
        <span className="mn-barcell">
          <span className="mn-bar"><i className="b-violet" style={{ width: `${(v / maxCost) * 100}%` }} /></span>
          <small>{money(v)}</small>
        </span>
      ),
    },
    { key: "pmDone", label: "Preventive jobs done" },
  ];

  const partRows = useMemo(() => {
    const map = {};
    orders.forEach((o) =>
      o.parts.forEach((p) => {
        if (!map[p.name]) map[p.name] = { id: p.name, name: p.name, uom: p.uom, qty: 0, cost: 0, source: p.source };
        map[p.name].qty += Number(p.qty);
        map[p.name].cost += Number(p.cost);
      })
    );
    return Object.values(map).sort((a, b) => b.cost - a.cost);
  }, [orders]);

  const partColumns = [
    { key: "name", label: "Part" },
    { key: "qty", label: "Quantity used", render: (v, r) => `${v} ${r.uom}` },
    { key: "source", label: "Source", render: (v) => <span className={`badge badge-${v === "Stock" ? "green" : "purple"}`}>{v === "Stock" ? "Warehouse stock" : "Bought outside"}</span> },
    { key: "cost", label: "Total cost", render: money },
  ];

  const activeView = views.find((v) => v.id === view) || views[0];

  const woApi = {
    onStep: openStep,
    onEdit: openEditOrder,
    onDelete: askDeleteOrder,
    onAddPart: openPart,
    onRemovePart: removeOutsidePart,
  };

  const machineApi = {
    onReport: () => openRow && openReport(openRow.m.id),
    onSchedule: () => openRow && openPm(openRow.m.id),
    onEdit: openEditMachine,
    onOpenWo: (id) => {
      setOpenMachineId(null);
      setOpenWoId(id);
    },
  };

  return (
    <div className="mn">
      <PageHeader icon={Wrench} title="Maintenance and Machinery" description="Keep every machine healthy, plan its service, and fix breakdowns step by step.">
        <div className="mn-actions">
          <button type="button" className="btn btn-ghost" onClick={resetAll}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
          <button type="button" className="btn btn-ghost" onClick={autoSchedule}>
            <CalendarClock size={15} />
            Schedule what is due
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openReport("")}>
            <AlertTriangle size={16} />
            Report breakdown
          </button>
        </div>
      </PageHeader>

      <section className="mn-fleet-box">
        <div className="mn-fleet-info">
          <small>Fleet health</small>
          <strong className={`mn-avg t-${healthTone(avgHealth)}`}>{avgHealth}</strong>
          <span>average of {rows.length} machines</span>
          <p>Each bar is one machine. Tall and green is healthy. Click a bar to open the machine.</p>
        </div>
        <FleetStrip rows={rows} onOpen={setOpenMachineId} />
      </section>

      <div className="stats-grid">
        <StatCard icon={AlertTriangle} tone="red" value={downCount} label="Machines Down"
          help="Machines stopped by an open breakdown, or marked down in Shop Floor." />
        <StatCard icon={CalendarClock} tone="amber" value={dueSoon} label="Service Due Soon"
          help="Machines whose preventive service is overdue or due within 3 days." />
        <StatCard icon={ClipboardList} tone="blue" value={openCount} label="Open Work Orders"
          help="Maintenance jobs that are not finished yet." />
        <StatCard icon={IndianRupee} tone="purple" value={formatCompactINR(cost90)} label="Cost, Last 90 Days"
          help="Spare parts, labour and outside vendors for all work orders in the last 90 days." />
      </div>

      <div className="mn-views" role="tablist">
        {views.map((v) => {
          const Icon = v.icon;
          return (
            <button key={v.id} type="button" role="tab" aria-selected={view === v.id} className={`mn-view ${view === v.id ? "on" : ""}`} onClick={() => setView(v.id)}>
              <Icon size={16} />
              {v.label}
            </button>
          );
        })}
      </div>

      <div className="mn-hint">
        <Info size={16} />
        <p>{activeView.help}</p>
      </div>

      {/* ---------------- Health board ---------------- */}
      {view === "board" && (
        <div className="mn-grid">
          {boardRows.map((r) => (
            <MachineCard key={r.m.id} row={r} onOpen={() => setOpenMachineId(r.m.id)} onReport={() => openReport(r.m.id)} />
          ))}
        </div>
      )}

      {/* ---------------- Calendar ---------------- */}
      {view === "calendar" && (
        <div className="mn-cal-layout">
          <Panel title="Maintenance calendar" subtitle="Planned work, due dates and breakdowns" help="Services come due from each machine's service plan. Schedule a job so it appears as planned work.">
            <MaintCalendar
              year={cal.y}
              month={cal.m}
              items={calItems}
              selected={day}
              onSelect={setDay}
              onPrev={() => shiftMonth(-1)}
              onNext={() => shiftMonth(1)}
              onToday={goToday}
            />
          </Panel>

          <Panel
            title={fmtShort(day)}
            subtitle={dayItems.length === 0 ? "Nothing on this day" : `${dayItems.length} item${dayItems.length > 1 ? "s" : ""}`}
            action={
              <button type="button" className="mn-link" onClick={() => openPm("", day)}>
                <Plus size={14} /> Schedule
              </button>
            }
          >
            {dayItems.length === 0 ? (
              <p className="mn-note">No maintenance on this day. Press Schedule to plan some.</p>
            ) : (
              <ul className="mn-day-list">
                {dayItems.map((it) => (
                  <li key={it.key}>
                    <span className={`mn-chip c-${it.tone}`}>{it.label}</span>
                    {it.woId ? (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpenWoId(it.woId)}>
                        Open
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => openPm(it.machineId, day < todayISO() ? todayISO() : day)}>
                        Schedule
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}

      {/* ---------------- Work orders ---------------- */}
      {view === "orders" && (
        <>
          <div className="mn-toolbar">
            <label className="mn-search">
              <Search size={16} />
              <input type="text" value={woQuery} onChange={(e) => setWoQuery(e.target.value)} placeholder="Search work orders, machines or technicians..." />
            </label>
            <div className="mn-chips">
              {["Open", "All", "Breakdowns", "Preventive", "Closed"].map((f) => (
                <button key={f} type="button" className={`mn-fchip ${woFilter === f ? "on" : ""}`} onClick={() => setWoFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {shownOrders.length === 0 ? (
            <div className="mn-empty">
              <p>No work orders match.</p>
            </div>
          ) : (
            <div className="mn-wo-list">
              {shownOrders.map((o) => {
                const list = woStages[o.kind];
                const si = list.indexOf(o.stage);
                const mc = byId[o.machineId];
                return (
                  <button type="button" key={o.id} className="mn-wo" onClick={() => setOpenWoId(o.id)}>
                    <span className={`mn-wo-bar grad-${stageTone[o.stage]}`} />
                    <span className="mn-wo-main">
                      <b className="mono">{o.id}</b>
                      <strong>{o.title}</strong>
                      <em>
                        {mc ? mc.name : o.machineId} - {o.kind === "Breakdown" ? "Breakdown" : "Preventive"}
                        {o.assignedTo ? ` - ${o.assignedTo}` : ""}
                      </em>
                    </span>
                    <span className="mn-dots" aria-label={`Stage: ${o.stage}`}>
                      {list.map((s, i) => (
                        <i key={s} className={i <= si ? `grad-${stageTone[s]}` : ""} title={s} />
                      ))}
                      <b>{o.stage}</b>
                    </span>
                    <span className="mn-wo-side">
                      <b>{money(woCost(o))}</b>
                      {o.kind === "Breakdown" && <span className={`badge badge-${sevBadge[o.severity] || "blue"}`}>{o.severity}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ---------------- Costs ---------------- */}
      {view === "costs" && (
        <>
          <Panel title="By machine, last 90 days" subtitle="Longer bars mean more downtime or more cost" help="Downtime counts the time from reporting a breakdown until the machine is back in service. Cost is spare parts, labour and outside vendors.">
            <DataTable columns={costColumns} rows={costRows} rowKey="id" />
          </Panel>
          <Panel title="Spare parts used" subtitle="From warehouse stock and bought outside" help="Parts from the warehouse reduce the stock in Inventory. Outside parts only add to the cost.">
            {partRows.length === 0 ? <p className="mn-note">No parts used yet.</p> : <DataTable columns={partColumns} rows={partRows} rowKey="id" />}
          </Panel>
        </>
      )}

      <WorkOrderDrawer order={openWo} machine={openWo ? byId[openWo.machineId] : null} now={now} api={woApi} onClose={() => setOpenWoId(null)} />
      <MachineDrawer row={openRow} orders={orders} api={machineApi} onClose={() => setOpenMachineId(null)} />

      <ReportModal form={at("report")} machineNames={machineNames} onSubmit={saveReport} onClose={closeModal} />
      <PmModal form={at("pm")} machineNames={machineNames} onSubmit={savePm} onClose={closeModal} />
      <StepModal form={at("step")} onSubmit={doStep} onClose={closeModal} />
      <EditOrderModal form={at("edit")} onSubmit={saveEditOrder} onClose={closeModal} />
      <PartModal form={at("part")} spares={spares} onSubmit={savePart} onClose={closeModal} />
      <MachineModal form={at("machine")} onSubmit={saveMachine} onClose={closeModal} />
      <AskModal ask={at("ask")} onClose={closeModal} />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}