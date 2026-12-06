import { useMemo, useState } from "react";
import {
  Flame,
  LayoutDashboard,
  ShieldCheck,
  ClipboardList,
  GraduationCap,
  HardHat,
  Plus,
  RotateCcw,
  Info,
  Search,
  AlertTriangle,
  CalendarClock,
  Ban,
  ClipboardCheck,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import RowActions from "../../components/common/RowActions";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useSafety from "../../hooks/useSafety";
import { addDays, todayISO, fmtShort } from "../../utils/dates";
import {
  equipmentTypes,
  conditions,
  responsibles,
  caseKinds,
  severities,
  sevBadge,
  people,
  verifiers,
  caseStages,
  stageTone,
  dueInfo,
  equipStatus,
  nextEquipId,
  nextCaseId,
  caseOpen,
  caseOverdue,
} from "../../data/safetyData";
import {
  addEquip,
  patchEquip,
  removeEquip,
  addCase,
  patchCase,
  removeCase,
  recordInspection,
  markDone,
  adjustPpe,
} from "../../data/safetyActions";
import CaseDrawer from "./CaseDrawer";
import "./Safety.css";

const NO_MODAL = {};
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);

const views = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, help: "What needs attention right now: equipment that is overdue, expired or unavailable, open safety actions and training that is due." },
  { id: "equipment", label: "Equipment register", icon: ShieldCheck, help: "Every piece of safety equipment, including fire hoods. Record an inspection to restart its timer. A bad result opens a case by itself." },
  { id: "cases", label: "Incidents and actions", icon: ClipboardList, help: "Incidents, near misses and inspection findings. Each moves through Reported, Assigned, Completed, Verified and Closed." },
  { id: "training", label: "Training and drills", icon: GraduationCap, help: "Safety training and emergency drills with their due dates. Mark one done when it has been held." },
  { id: "ppe", label: "PPE stock", icon: HardHat, help: "Protective equipment for workers. Anything below its minimum level is shown as low." },
];

/* ------------------------------------------------------------------
   Steps of a case. Each step opens a small form.
------------------------------------------------------------------- */
const STEPS = {
  assign: {
    title: "Assign corrective action",
    sub: "Who will fix it, what must they do, and by when?",
    label: "Assign",
    fields: [
      { name: "assignedTo", label: "Assigned to", type: "select", required: true, options: people },
      { name: "days", label: "Finish within (days)", type: "number", required: true },
      { name: "action", label: "What must be done?", type: "text", required: true, wide: true, placeholder: "e.g. Replace the filter and test the hood" },
    ],
    initial: (c) => ({ assignedTo: c.assignedTo, days: 7, action: c.action }),
    apply: (c, d) => ({ stage: "Assigned", assignedTo: d.assignedTo, action: d.action, dueDate: addDays(todayISO(), Number(d.days)) }),
    text: (c, d) => `Assigned to ${d.assignedTo}, due in ${d.days} days`,
    done: (c) => `${c.id} is assigned.`,
  },
  complete: {
    title: "Work completed",
    sub: "Tell us what was done.",
    label: "Save",
    fields: [{ name: "completion", label: "What was done?", type: "text", required: true, wide: true, placeholder: "e.g. Filter replaced, hood tested OK" }],
    initial: (c) => ({ completion: c.completion }),
    apply: (c, d) => ({ stage: "Completed", completion: d.completion }),
    text: (c, d) => `Work completed: ${d.completion}`,
    done: (c) => `${c.id} is waiting for verification.`,
  },
  verify: {
    title: "Verify the fix",
    sub: "Check that the problem is really solved.",
    label: "Verify",
    fields: [{ name: "verifiedBy", label: "Verified by", type: "select", required: true, wide: true, options: verifiers }],
    initial: () => ({ verifiedBy: "" }),
    apply: (c, d) => ({ stage: "Verified", verifiedBy: d.verifiedBy }),
    text: (c, d) => `Verified by ${d.verifiedBy}`,
    done: (c) => `${c.id} is verified.`,
  },
  close: {
    title: "Close the case",
    sub: "Add a closing note if you want to.",
    label: "Close case",
    fields: [{ name: "note", label: "Closing note (optional)", type: "text", wide: true }],
    initial: () => ({ note: "" }),
    apply: () => ({ stage: "Closed" }),
    text: (c, d) => (d.note ? `Closed: ${d.note}` : "Closed"),
    done: (c) => `${c.id} is closed.`,
  },
};

/* ------------------------------------------------------------------
   Pop-up forms
------------------------------------------------------------------- */
function EquipModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "name", label: "Equipment name", type: "text", required: true, wide: true, placeholder: "e.g. Fire hood, Printing 01" },
    { name: "type", label: "Type", type: "select", options: equipmentTypes, hint: "Confirm what 'fire hood' means in your factory" },
    { name: "location", label: "Location", type: "text", required: true, placeholder: "e.g. Printing hall" },
    { name: "maker", label: "Manufacturer", type: "text" },
    { name: "serial", label: "Serial number", type: "text" },
    { name: "responsible", label: "Responsible person", type: "select", options: responsibles },
    { name: "everyDays", label: "Inspect every (days)", type: "number", required: true },
    { name: "lastInspection", label: "Last inspected (YYYY-MM-DD)", type: "text", required: true },
    { name: "expiry", label: "Expiry (YYYY-MM-DD)", type: "text", hint: "Leave empty if it does not expire" },
  ];
  return (
    <Modal open title={form.id ? "Edit equipment" : "Add safety equipment"} subtitle={form.id || "It goes into the equipment register."} onClose={onClose}>
      <RecordForm key={form.id || "new"} fields={fields} initial={form.values} submitLabel={form.id ? "Save changes" : "Add equipment"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function InspectModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "condition", label: "Condition found", type: "select", options: conditions, hint: "Anything but Good opens a finding" },
    { name: "by", label: "Inspected by", type: "select", required: true, options: responsibles },
    { name: "notes", label: "Notes (optional)", type: "text", wide: true },
  ];
  return (
    <Modal open title="Record inspection" subtitle={form.name} onClose={onClose}>
      <RecordForm key={form.id} fields={fields} initial={{ condition: "Good", by: "", notes: "" }} submitLabel="Save inspection" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function CaseModal({ form, equipOptions, onSubmit, onClose }) {
  if (!form) return null;
  const edit = Boolean(form.id);
  const fields = [
    { name: "kind", label: "Type", type: "select", options: edit ? caseKinds : ["Incident", "Near miss"] },
    { name: "severity", label: "How serious?", type: "select", options: severities },
    { name: "title", label: "What happened?", type: "text", required: true, wide: true, placeholder: "e.g. Solvent spill near the printing machine" },
    { name: "location", label: "Where?", type: "text", required: true },
    ...(edit ? [] : [{ name: "reportedBy", label: "Reported by", type: "text", required: true, placeholder: "e.g. Ravi" }]),
    { name: "equipment", label: "Equipment involved", type: "select", wide: true, options: ["None", ...equipOptions] },
  ];
  return (
    <Modal open title={edit ? "Edit case" : "Report incident or near miss"} subtitle={edit ? form.id : "A near miss is something that could have hurt someone but did not."} onClose={onClose}>
      <RecordForm key={form.id || "new"} fields={fields} initial={form.values} submitLabel={edit ? "Save changes" : "Report"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function StepModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const cfg = STEPS[form.step];
  if (!cfg) return null;
  return (
    <Modal open title={cfg.title} subtitle={cfg.sub} onClose={onClose}>
      <RecordForm key={form.step + form.id} fields={cfg.fields} initial={form.values} submitLabel={cfg.label} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */
export default function Safety() {
  const [s, setS, resetS] = useSafety();
  const [view, setView] = useState("overview");
  const [openId, setOpenId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState("");
  const [eqFilter, setEqFilter] = useState("All");
  const [caseFilter, setCaseFilter] = useState("Open");

  const m = modal || NO_MODAL; // never null, so handlers can read m.id safely
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast({ text, kind, id: Date.now() });
  const closeModal = () => setModal(null);

  const equipById = useMemo(() => Object.fromEntries(s.equipment.map((e) => [e.id, e])), [s.equipment]);
  const equipOptions = s.equipment.map((e) => `${e.id} - ${e.name}`);
  const openCase = s.cases.find((c) => c.id === openId) || null;

  /* ----- numbers ----- */
  const eqRows = useMemo(() => s.equipment.map((e) => ({ ...e, due: dueInfo(e.lastInspection, e.everyDays), status: equipStatus(e) })), [s.equipment]);
  const inspDue = eqRows.filter((e) => e.due.days <= 7).length;
  const expired = eqRows.filter((e) => e.status.label === "Expired").length;
  const unavailable = eqRows.filter((e) => e.status.label === "Unavailable").length;
  const openCases = s.cases.filter(caseOpen);
  const overdueCases = s.cases.filter(caseOverdue);
  const since = addDays(todayISO(), -29);
  const incidents30 = s.cases.filter((c) => c.kind !== "Inspection finding" && c.date >= since).length;
  const drillRows = useMemo(() => s.drills.map((d) => ({ ...d, due: dueInfo(d.lastDone, d.everyDays) })), [s.drills]);
  const trainDue = drillRows.filter((d) => d.due.days <= 14).length;
  const lowPpe = s.ppe.filter((p) => p.stock < p.min);

  /* ----- what needs attention (overview) ----- */
  const attention = [
    ...eqRows.filter((e) => e.status.tone !== "green").map((e) => ({ key: e.id, tone: e.status.tone, tag: e.status.label, text: e.name, go: () => { setView("equipment"); setEqFilter("Needs attention"); } })),
    ...openCases.filter((c) => c.stage === "Reported").map((c) => ({ key: c.id, tone: "red", tag: "Not assigned", text: c.title, go: () => setOpenId(c.id) })),
    ...overdueCases.map((c) => ({ key: `${c.id}o`, tone: "red", tag: "Action overdue", text: c.title, go: () => setOpenId(c.id) })),
    ...drillRows.filter((d) => d.due.days <= 14).map((d) => ({ key: d.id, tone: d.due.tone === "green" ? "amber" : d.due.tone, tag: d.due.label, text: d.title, go: () => setView("training") })),
    ...lowPpe.map((p) => ({ key: p.id, tone: "amber", tag: "Low stock", text: `${p.item}: ${p.stock} left (minimum ${p.min})`, go: () => setView("ppe") })),
  ].sort((a, b) => (a.tone === b.tone ? 0 : a.tone === "red" ? -1 : 1));

  /* ----- equipment ----- */
  const openAddEquip = () =>
    setModal({ type: "equip", values: { name: "", type: equipmentTypes[0], location: "", maker: "", serial: "", responsible: responsibles[0], everyDays: 30, lastInspection: todayISO(), expiry: "" } });

  const openEditEquip = (e) =>
    setModal({ type: "equip", id: e.id, values: { name: e.name, type: e.type, location: e.location, maker: e.maker, serial: e.serial, responsible: e.responsible, everyDays: e.everyDays, lastInspection: e.lastInspection, expiry: e.expiry } });

  const saveEquip = (d) => {
    if (!(Number(d.everyDays) > 0)) return say("Inspect every must be at least 1 day.", "warn");
    if (!isDate(d.lastInspection)) return say("Write the last inspection date as YYYY-MM-DD.", "warn");
    if (d.expiry && !isDate(d.expiry)) return say("Write the expiry date as YYYY-MM-DD, or leave it empty.", "warn");
    if (m.id) {
      setS((x) => patchEquip(x, m.id, d));
      say(`${m.id} saved.`);
    } else {
      const e = { ...d, id: nextEquipId(s.equipment), condition: "Good" };
      setS((x) => addEquip(x, e));
      say(`${e.id} added to the register.`);
    }
    closeModal();
  };

  const saveInspection = (d) => {
    setS((x) => recordInspection(x, m.id, d, Date.now()));
    say(d.condition === "Good" ? `${m.id} inspected. Next inspection date restarted.` : `${m.id} inspected. A finding was opened in Incidents and actions.`, d.condition === "Good" ? "ok" : "warn");
    closeModal();
  };

  const askDeleteEquip = (e) =>
    setModal({
      type: "ask",
      title: "Delete this equipment?",
      message: `${e.name} will be removed from the register.`,
      label: "Yes, delete",
      run: () => {
        setS((x) => removeEquip(x, e.id));
        closeModal();
        say(`${e.id} deleted.`, "delete");
      },
    });

  /* ----- cases ----- */
  const openReport = () => setModal({ type: "case", values: { kind: "Incident", severity: "Medium", title: "", location: "", reportedBy: "", equipment: "None" } });

  const openEditCase = (c) => {
    setOpenId(null);
    const e = equipById[c.equipmentId];
    setModal({ type: "case", id: c.id, values: { kind: c.kind, severity: c.severity, title: c.title, location: c.location, equipment: e ? `${e.id} - ${e.name}` : "None" } });
  };

  const saveCase = (d) => {
    const equipmentId = d.equipment === "None" ? "" : d.equipment.split(" - ")[0];
    const now = Date.now();
    if (m.id) {
      setS((x) => patchCase(x, m.id, { kind: d.kind, severity: d.severity, title: d.title, location: d.location, equipmentId }, now, "Case edited"));
      say(`${m.id} saved.`);
    } else {
      const c = {
        id: nextCaseId(s.cases), kind: d.kind, title: d.title, location: d.location, severity: d.severity,
        reportedBy: d.reportedBy, equipmentId, date: todayISO(), stage: "Reported",
        assignedTo: "", action: "", dueDate: "", completion: "", verifiedBy: "", history: [],
      };
      setS((x) => addCase(x, c, now, `${d.kind} reported by ${d.reportedBy}`));
      say(`${c.id} reported.`);
      setView("cases");
      setCaseFilter("Open");
    }
    closeModal();
  };

  const openStep = (step, c) => setModal({ type: "step", step, id: c.id, values: STEPS[step].initial(c) });

  const doStep = (d) => {
    const c = s.cases.find((x) => x.id === m.id);
    const cfg = STEPS[m.step];
    if (!c || !cfg) return closeModal();
    if (m.step === "assign" && !(Number(d.days) > 0)) return say("Finish within must be at least 1 day.", "warn");
    setS((x) => patchCase(x, c.id, cfg.apply(c, d), Date.now(), cfg.text(c, d)));
    say(cfg.done(c));
    closeModal();
  };

  const askDeleteCase = (c) =>
    setModal({
      type: "ask",
      title: "Delete this case?",
      message: `${c.id} will be removed for good. A closed case is better kept as a record.`,
      label: "Yes, delete",
      run: () => {
        setS((x) => removeCase(x, c.id));
        setOpenId(null);
        closeModal();
        say(`${c.id} deleted.`, "delete");
      },
    });

  const askReset = () =>
    setModal({
      type: "ask",
      title: "Reset demo data?",
      message: "Everything you added or changed on this page will be replaced by the starting data.",
      label: "Yes, reset",
      run: () => {
        resetS();
        setOpenId(null);
        closeModal();
        say("Demo data restored.");
      },
    });

  const api = { onStep: openStep, onEdit: openEditCase, onDelete: askDeleteCase };
  const activeView = views.find((v) => v.id === view) || views[0];

  /* ----- lists ----- */
  const shownEq = eqRows
    .filter((e) => (eqFilter === "Needs attention" ? e.status.tone !== "green" : eqFilter === "Fire hoods" ? e.type === "Fire hood" : true))
    .filter((e) => !query.trim() || [e.id, e.name, e.location, e.type].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  const shownCases = s.cases
    .filter((c) => (caseFilter === "Open" ? caseOpen(c) : caseFilter === "Overdue" ? caseOverdue(c) : caseFilter === "Closed" ? !caseOpen(c) : true))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  /* ----- tables ----- */
  const eqColumns = [
    { key: "id", label: "ID", render: (v) => <b className="mono">{v}</b> },
    { key: "name", label: "Equipment", render: (v, r) => (<span className="sf-two"><strong>{v}</strong><small>{r.type} - {r.location}</small></span>) },
    { key: "lastInspection", label: "Last inspected", render: fmtShort },
    { key: "due", label: "Next inspection", render: (v) => (<span className="sf-two"><strong>{fmtShort(v.date)}</strong><small>{v.label}</small></span>) },
    { key: "expiry", label: "Expiry", render: (v) => (v ? fmtShort(v) : "-") },
    { key: "status", label: "Status", render: (v) => <span className={`badge badge-${v.tone}`}>{v.label}</span> },
    {
      key: "act",
      label: "",
      render: (_, r) => (
        <div className="sf-acts">
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ type: "inspect", id: r.id, name: r.name })}>Inspect</button>
          <RowActions onEdit={() => openEditEquip(r)} onDelete={() => askDeleteEquip(r)} />
        </div>
      ),
    },
  ];

  const trainColumns = [
    { key: "title", label: "Training or drill", render: (v) => <strong>{v}</strong> },
    { key: "kind", label: "Type", render: (v) => <span className={`badge badge-${v === "Drill" ? "purple" : "blue"}`}>{v}</span> },
    { key: "everyDays", label: "Held every", render: (v) => `${v} days` },
    { key: "lastDone", label: "Last held", render: fmtShort },
    { key: "due", label: "Next due", render: (v) => <span className={`badge badge-${v.tone}`}>{fmtShort(v.date)} ({v.label})</span> },
    { key: "act", label: "", render: (_, r) => (<button type="button" className="btn btn-ghost btn-sm" onClick={() => { setS((x) => markDone(x, r.id)); say(`${r.title} marked as held today.`); }}>Mark done today</button>) },
  ];

  const ppeColumns = [
    { key: "item", label: "Item", render: (v) => <strong>{v}</strong> },
    { key: "stock", label: "In stock" },
    { key: "min", label: "Minimum" },
    { key: "status", label: "Level", render: (_, r) => <span className={`badge badge-${r.stock < r.min ? "red" : "green"}`}>{r.stock < r.min ? "Low" : "OK"}</span> },
    {
      key: "act",
      label: "",
      render: (_, r) => (
        <div className="sf-acts">
          <button type="button" className="btn btn-ghost btn-sm" disabled={r.stock === 0} onClick={() => setS((x) => adjustPpe(x, r.id, -10))}>Issue 10</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setS((x) => adjustPpe(x, r.id, 10))}>Restock 10</button>
        </div>
      ),
    },
  ];

  return (
    <div className="sf">
      <PageHeader icon={Flame} title="Safety and Compliance" description="Keep fire hoods and safety equipment inspected, fix problems step by step, and stay ready for audits.">
        <div className="sf-actions">
          <button type="button" className="btn btn-ghost" onClick={askReset}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
          <button type="button" className="btn btn-ghost" onClick={openAddEquip}>
            <Plus size={15} />
            Add equipment
          </button>
          <button type="button" className="btn btn-primary" onClick={openReport}>
            <AlertTriangle size={16} />
            Report incident
          </button>
        </div>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={CalendarClock} tone="amber" value={inspDue} label="Inspections Due" help="Equipment whose inspection is overdue or due within 7 days." />
        <StatCard icon={Ban} tone="red" value={expired + unavailable} label="Expired or Unavailable" help={`${expired} expired and ${unavailable} unavailable (failed or out of service). Fix these first.`} />
        <StatCard icon={ClipboardCheck} tone="blue" value={openCases.length} label="Open Actions" help={`Cases not closed yet. ${overdueCases.length} are overdue. ${incidents30} incidents or near misses in the last 30 days.`} />
        <StatCard icon={GraduationCap} tone="purple" value={trainDue} label="Training Due" help="Trainings and drills overdue or due within 14 days." />
      </div>

      <div className="sf-views" role="tablist">
        {views.map((v) => {
          const Icon = v.icon;
          return (
            <button key={v.id} type="button" role="tab" aria-selected={view === v.id} className={`sf-view ${view === v.id ? "on" : ""}`} onClick={() => setView(v.id)}>
              <Icon size={16} />
              {v.label}
            </button>
          );
        })}
      </div>

      <div className="sf-hint">
        <Info size={16} />
        <p>{activeView.help}</p>
      </div>

      {/* ---------------- Overview ---------------- */}
      {view === "overview" && (
        <>
          <div className="sf-confirm">
            <b>To confirm with your boss:</b> what exactly is the "fire hood"? A fire extinguisher, an extraction hood or a suppression system? It is set up as its own equipment type so you can change it after you know.
          </div>
          <Panel title="Needs attention now" subtitle={`${attention.length} item${attention.length === 1 ? "" : "s"}, most urgent first`} help="Red items are overdue, expired or not being handled. Amber items are coming up soon.">
            {attention.length === 0 ? (
              <p className="sf-note">Everything is up to date.</p>
            ) : (
              <ul className="sf-att">
                {attention.map((a) => (
                  <li key={a.key}>
                    <span className={`badge badge-${a.tone}`}>{a.tag}</span>
                    <span>{a.text}</span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={a.go}>Open</button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      )}

      {/* ---------------- Equipment ---------------- */}
      {view === "equipment" && (
        <>
          <div className="sf-toolbar">
            <label className="sf-search">
              <Search size={16} />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search equipment, place or type..." />
            </label>
            <div className="sf-chips">
              {["All", "Needs attention", "Fire hoods"].map((f) => (
                <button key={f} type="button" className={`sf-fchip ${eqFilter === f ? "on" : ""}`} onClick={() => setEqFilter(f)}>{f}</button>
              ))}
            </div>
          </div>
          <Panel title="Safety equipment register" subtitle={`${shownEq.length} of ${eqRows.length} items`}>
            <DataTable columns={eqColumns} rows={shownEq} rowKey="id" />
          </Panel>
        </>
      )}

      {/* ---------------- Cases ---------------- */}
      {view === "cases" && (
        <>
          <div className="sf-toolbar">
            <div className="sf-chips">
              {["Open", "Overdue", "Closed", "All"].map((f) => (
                <button key={f} type="button" className={`sf-fchip ${caseFilter === f ? "on" : ""}`} onClick={() => setCaseFilter(f)}>{f}</button>
              ))}
            </div>
          </div>
          {shownCases.length === 0 ? (
            <div className="sf-empty"><p>No cases match.</p></div>
          ) : (
            <div className="sf-list">
              {shownCases.map((c) => {
                const si = caseStages.indexOf(c.stage);
                return (
                  <button type="button" key={c.id} className="sf-row" onClick={() => setOpenId(c.id)}>
                    <span className={`sf-rbar grad-${stageTone[c.stage]}`} />
                    <span className="sf-cmain">
                      <b className="mono">{c.id}</b>
                      <strong>{c.title}</strong>
                      <em>{c.kind} - {c.location} - {fmtShort(c.date)}{c.assignedTo ? ` - ${c.assignedTo}` : ""}</em>
                    </span>
                    <span className="sf-dots" aria-label={`Stage: ${c.stage}`}>
                      {caseStages.map((st, i) => (<i key={st} className={i <= si ? `grad-${stageTone[st]}` : ""} title={st} />))}
                      <b>{c.stage}</b>
                    </span>
                    <span className="sf-side">
                      <span className={`badge badge-${sevBadge[c.severity] || "blue"}`}>{c.severity}</span>
                      {caseOverdue(c) && <small className="late">Overdue</small>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ---------------- Training ---------------- */}
      {view === "training" && (
        <Panel title="Training and emergency drills" subtitle={`${trainDue} due within 14 days`}>
          <DataTable columns={trainColumns} rows={drillRows} rowKey="id" />
        </Panel>
      )}

      {/* ---------------- PPE ---------------- */}
      {view === "ppe" && (
        <Panel title="PPE stock" subtitle={`${lowPpe.length} item${lowPpe.length === 1 ? "" : "s"} below the minimum`}>
          <DataTable columns={ppeColumns} rows={s.ppe} rowKey="id" />
        </Panel>
      )}

      <CaseDrawer item={openCase} equipName={openCase && equipById[openCase.equipmentId] ? equipById[openCase.equipmentId].name : ""} api={api} onClose={() => setOpenId(null)} />

      <EquipModal form={at("equip")} onSubmit={saveEquip} onClose={closeModal} />
      <InspectModal form={at("inspect")} onSubmit={saveInspection} onClose={closeModal} />
      <CaseModal form={at("case")} equipOptions={equipOptions} onSubmit={saveCase} onClose={closeModal} />
      <StepModal form={at("step")} onSubmit={doStep} onClose={closeModal} />
      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}