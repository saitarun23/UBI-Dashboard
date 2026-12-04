import { useCallback, useMemo, useState } from "react";
import {
  ShieldCheck,
  ClipboardCheck,
  LayoutGrid,
  AlertTriangle,
  MessageSquareText,
  SlidersHorizontal,
  RotateCcw,
  Info,
  Plus,
  Pencil,
  Trash2,
  Eye,
  GitBranch,
  Clock,
  ShieldAlert,
  Camera,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import DataTable from "../../components/common/DataTable";
import RowActions from "../../components/common/RowActions";
import InfoTip from "../../components/common/InfoTip";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useQuality from "../../hooks/useQuality";
import { readInventory, writeInventory } from "../../utils/inventoryStore";
import { updateRoll, holdRolls } from "../../data/inventoryActions";
import { getJobs } from "../../utils/jobs";
import { getCustomerNames } from "../../utils/quotes";
import { fmtShort, todayISO } from "../../utils/dates";
import { fmtWhen } from "../../data/toolingData";
import { formatINR } from "../../data/dashboardData";
import {
  nextNo,
  processes,
  processColor,
  defectTypes,
  kindLabels,
  dispositions,
  ncrStages,
  complaintStages,
  complaintTone,
  resolutions,
  capaStatuses,
  capaTone,
  makeReadings,
  specText,
  describeReading,
} from "../../data/qualityData";
import {
  addInspection,
  removeInspection,
  addParam,
  editParam,
  removeParam,
  createNcr,
  editNcr,
  moveNcr,
  removeNcr,
  addCapa,
  editCapa,
  removeCapa,
  addComplaint,
  editComplaint,
  removeComplaint,
} from "../../data/qualityActions";
import Gauge from "./Gauge";
import DefectGrid from "./DefectGrid";
import InspectionSheet from "./InspectionSheet";
import { NcrBoard, NcrDrawer } from "./NcrBoard";
import Tracer from "./Tracer";
import "./Quality.css";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const HOLD_YES = "Yes, put the stock on hold";
const resultTone = { Passed: "green", "On hold": "amber", Failed: "red" };
const nextCapaStatus = { Open: "In progress", "In progress": "Done", Done: "Open" };

const views = [
  { id: "inspect", label: "Inspections", icon: ClipboardCheck, help: "Pick a check list, fill in your readings, and the sheet tells you straight away what passes and what fails. Every saved sheet is kept as a record." },
  { id: "defects", label: "Defect map", icon: LayoutGrid, help: "Each cell counts failed checks for one process and one type of defect. The redder the cell, the more often it fails. Click a cell to see the failures." },
  { id: "ncr", label: "NCR and actions", icon: AlertTriangle, help: "An NCR (non-conformance report) follows one problem from the moment it is found until it is fixed and closed. Actions say who fixes it and who stops it happening again." },
  { id: "complaints", label: "Complaints", icon: MessageSquareText, help: "Customer complaints. Press Trace to follow a complaint back through the batch, job, rolls and raw material to the supplier." },
  { id: "templates", label: "Check lists", icon: SlidersHorizontal, help: "The checks that appear on each inspection sheet, with their allowed limits. The limits here are examples. Your factory and customer must set the real ones." },
];

/* ------------------------------------------------------------------
   Pop-up forms. Each returns nothing until it has something to show.
------------------------------------------------------------------- */

function NcrFormModal({ form, rolls, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";
  const base = ["None", ...rolls.map((r) => `${r.id} - ${r.description}`)];
  const options = base.includes(form.values.roll) ? base : [...base, form.values.roll];

  const fields = [
    { name: "title", label: "What is the problem?", type: "text", required: true, wide: true, placeholder: "e.g. Registration error on printed roll" },
    { name: "process", label: "Process", type: "select", options: processes },
    { name: "defectType", label: "Type of defect", type: "select", options: defectTypes },
    { name: "jobId", label: "Job number", type: "text", placeholder: "e.g. JOB-2026-0142" },
    { name: "roll", label: "Roll or reel affected", type: "select", options, hint: "Choose the roll so it can be traced and held" },
    { name: "qtyAffected", label: "Quantity affected", type: "number" },
    { name: "uom", label: "Unit", type: "select", options: ["units", "kg", "m"] },
    { name: "reportedBy", label: "Reported by", type: "text", required: true, placeholder: "e.g. Anitha" },
    { name: "description", label: "What did you see?", type: "text", wide: true },
    ...(editing
      ? []
      : [{ name: "hold", label: "Stock", type: "select", wide: true, options: [HOLD_YES, "No"], hint: "Held stock cannot be issued until QC releases it" }]),
  ];

  return (
    <Modal
      open
      title={editing ? "Edit NCR" : "New NCR"}
      subtitle={editing ? `Change the details and press Save changes. (${form.values.id})` : `NCR number ${form.values.id} is made for you. Fields with * are required.`}
      onClose={onClose}
    >
      <RecordForm key={form.mode + form.values.id} fields={fields} initial={form.values} submitLabel={editing ? "Save changes" : "Create NCR"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function CauseModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  return (
    <Modal open title="Root cause" subtitle="Why did this happen? Write it in simple words." onClose={onClose}>
      <RecordForm
        fields={[{ name: "rootCause", label: "Root cause", type: "text", required: true, wide: true, placeholder: "e.g. Seal temperature drifted after a material change" }]}
        initial={{ rootCause: form.rootCause || "" }}
        submitLabel="Save and move to Decision"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function DecideModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "disposition", label: "What happens to the affected stock?", type: "select", wide: true, options: dispositions, hint: "Use as is releases the roll in Inventory. Reject marks it Failed." },
    { name: "approvedBy", label: "Approved by", type: "text", required: true, wide: true, placeholder: "e.g. QC Manager" },
  ];
  return (
    <Modal open title="Decide and close" subtitle="Every corrective action must be done before an NCR can be closed." onClose={onClose}>
      <RecordForm fields={fields} initial={{ disposition: dispositions[0], approvedBy: "" }} submitLabel="Close NCR" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function CapaFormModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";
  const fields = [
    { name: "kind", label: "Type of action", type: "select", options: ["Corrective", "Preventive"], hint: "Corrective fixes it. Preventive stops it happening again." },
    { name: "status", label: "Status", type: "select", options: capaStatuses },
    { name: "action", label: "What must be done?", type: "text", required: true, wide: true, placeholder: "e.g. Re-run the affected rolls" },
    { name: "owner", label: "Who will do it?", type: "text", required: true, placeholder: "e.g. Production Manager" },
    { name: "due", label: "Due date", type: "date", required: true },
  ];
  return (
    <Modal open title={editing ? "Edit action" : "Add an action"} subtitle={`For ${form.ncrId}. Fields with * are required.`} onClose={onClose}>
      <RecordForm key={form.mode + (form.values.id || "new")} fields={fields} initial={form.values} submitLabel={editing ? "Save changes" : "Add action"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function ComplaintFormModal({ form, customers, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";
  const fields = [
    { name: "customer", label: "Customer", type: "select", required: true, options: Array.from(new Set([...customers, form.values.customer].filter(Boolean))) },
    { name: "invoice", label: "Invoice number", type: "text", placeholder: "e.g. INV-101" },
    { name: "product", label: "Product", type: "text", required: true, wide: true, placeholder: "e.g. Snack Pouch 180x250" },
    { name: "batch", label: "Batch or roll ID", type: "text", hint: "From the label or delivery note, e.g. FG-00501. Needed for tracing." },
    { name: "qty", label: "Quantity affected", type: "number" },
    { name: "defect", label: "What is wrong?", type: "text", required: true, wide: true, placeholder: "e.g. Poor sealing on some pouches" },
    { name: "date", label: "Date received", type: "date", required: true },
    { name: "photos", label: "Photos received", type: "number" },
  ];
  return (
    <Modal open title={editing ? "Edit complaint" : "New complaint"} subtitle={editing ? `(${form.values.id})` : `Complaint number ${form.values.id} is made for you. Fields with * are required.`} onClose={onClose}>
      <RecordForm key={form.mode + form.values.id} fields={fields} initial={form.values} submitLabel={editing ? "Save changes" : "Create complaint"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function ComplaintUpdateModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const fields = [
    { name: "investigation", label: "What did the investigation find?", type: "text", required: true, wide: true, placeholder: "e.g. Seal temperature was too low" },
    { name: "corrective", label: "Corrective action", type: "text", required: true, wide: true, placeholder: "e.g. Reset the seal temperature and check every 2 hours" },
    { name: "resolution", label: "What do we give the customer?", type: "select", options: resolutions },
    { name: "cost", label: "Cost of the complaint (₹)", type: "number" },
  ];
  return (
    <Modal open title="Findings and action" subtitle={`${form.id}. This moves the complaint to Action.`} onClose={onClose}>
      <RecordForm fields={fields} initial={form.values} submitLabel="Save and move to Action" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function ParamFormModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";
  const fields = [
    { name: "name", label: "What is checked?", type: "text", required: true, wide: true, placeholder: "e.g. Seal strength" },
    { name: "kind", label: "How is it checked?", type: "select", options: Object.values(kindLabels) },
    { name: "defect", label: "If it fails, the defect type is", type: "select", options: defectTypes },
    { name: "unit", label: "Unit (measured number only)", type: "text", placeholder: "e.g. mm" },
    { name: "target", label: "Target value", type: "number" },
    { name: "min", label: "Lowest allowed", type: "number", hint: "Measured number only. Negative values are not accepted in this form." },
    { name: "max", label: "Highest allowed", type: "number" },
  ];
  return (
    <Modal open title={editing ? "Edit check" : "Add a check"} subtitle={`${form.tplName}. Changes apply to new sheets only. Saved sheets keep their old limits.`} onClose={onClose}>
      <RecordForm key={form.mode + (form.values.id || "new")} fields={fields} initial={form.values} submitLabel={editing ? "Save changes" : "Add check"} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

function ViewInspectionModal({ ins, onClose }) {
  if (!ins) return null;
  const columns = [
    { key: "name", label: "Check" },
    { key: "spec", label: "Allowed", render: (_, r) => specText(r) },
    { key: "value", label: "Reading", render: (v, r) => (r.kind === "check" ? v : `${v} ${r.unit}`) },
    { key: "ok", label: "Result", render: (v) => <span className={`badge badge-${v ? "green" : "red"}`}>{v ? "In range" : "Out of range"}</span> },
  ];
  return (
    <Modal open title={`${ins.id} - ${ins.title}`} subtitle={`${ins.refLabel}${ins.rollId ? ` - roll ${ins.rollId}` : ""} - ${ins.inspector} - ${fmtWhen(ins.at)}`} onClose={onClose}>
      <p className="qa-view-result">
        Result: <span className={`badge badge-${resultTone[ins.result]}`}>{ins.result}</span>
        {ins.ncrId ? <span> - NCR {ins.ncrId} raised</span> : null}
      </p>
      {ins.note && <p className="qa-sec-note">Note: {ins.note}</p>}
      <DataTable columns={columns} rows={ins.readings} rowKey="paramId" />
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}

function AskModal({ ask, onClose }) {
  if (!ask) return null;
  return <ConfirmDialog open title={ask.title} message={ask.message} confirmLabel={ask.label} onConfirm={ask.run} onCancel={onClose} />;
}

/* ------------------------------------------------------------------
   Complaint card
------------------------------------------------------------------- */

function ComplaintCard({ c, onTrace, onNext, onReopen, onEdit, onDelete }) {
  const nextLabel = { New: "Start investigation", Investigating: "Record findings and action", Action: "Close complaint" }[c.stage];
  return (
    <article className="qa-cmp">
      <header className={`qa-cmp-head grad-${complaintTone[c.stage]}`}>
        <div>
          <b className="mono">{c.id}</b>
          <h4>{c.customer}</h4>
          <p>{c.product}</p>
        </div>
        <span className="qa-pill">{c.stage}</span>
      </header>
      <div className="qa-cmp-body">
        <p className="qa-cmp-defect">{c.defect}</p>
        <dl className="qa-kv">
          <div><dt>Invoice</dt><dd>{c.invoice || "-"}</dd></div>
          <div><dt>Batch or roll</dt><dd className="mono">{c.batch || "-"}</dd></div>
          <div><dt>Quantity affected</dt><dd>{num(c.qty)}</dd></div>
          <div><dt>Received</dt><dd>{fmtShort(c.date)}</dd></div>
          <div><dt>Photos</dt><dd><Camera size={12} /> {c.photos}</dd></div>
          <div><dt>Linked NCR</dt><dd className="mono">{c.ncrId || "-"}</dd></div>
        </dl>
        {c.investigation && (
          <p className="qa-cmp-note">
            <b>Found:</b> {c.investigation}
            <br />
            <b>Action:</b> {c.corrective}
            <br />
            <b>Customer gets:</b> {c.resolution}. Cost {money(c.cost)}.
          </p>
        )}
        <div className="qa-cmp-btns">
          <button type="button" className="btn btn-primary btn-sm" onClick={onTrace}>
            <GitBranch size={14} />
            Trace to source
          </button>
          {nextLabel && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onNext}>
              {nextLabel}
            </button>
          )}
          {c.stage === "Closed" && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onReopen}>
              Reopen
            </button>
          )}
          <button type="button" className="icon-action" onClick={onEdit} aria-label="Edit complaint" title="Edit complaint">
            <Pencil size={15} />
          </button>
          <button type="button" className="icon-action danger" onClick={onDelete} aria-label="Delete complaint" title="Delete complaint">
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

export default function Quality() {
  const [q, setQ, resetQ] = useQuality();
  const [inv, setInv] = useState(readInventory);

  const [view, setView] = useState("inspect");
  const [sheetId, setSheetId] = useState(null);
  const [cell, setCell] = useState(null);
  const [openNcrId, setOpenNcrId] = useState(null);
  const [traceId, setTraceId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const ok = (text) => setToast({ kind: "ok", text });
  const warn = (text) => setToast({ kind: "warn", text });
  const now = () => Date.now();
  const closeModal = () => setModal(null);
  const modalOf = (type) => (modal && modal.type === type ? modal : null);

  const allJobs = useMemo(() => getJobs(), []);
  const openJobs = useMemo(() => allJobs.filter((j) => j.stage !== "Completed"), [allJobs]);
  const customers = useMemo(() => getCustomerNames(), []);

  const sheetTpl = sheetId ? q.templates.find((t) => t.id === sheetId) || null : null;
  const openNcr = openNcrId ? q.ncrs.find((n) => n.id === openNcrId) || null : null;
  const traceComplaint = traceId ? q.complaints.find((c) => c.id === traceId) || null : null;
  const today = todayISO();

  const rollLabel = (id) => {
    const r = inv.rolls.find((x) => x.id === id);
    return r ? `${r.id} - ${r.description}` : "None";
  };

  // Put a roll's QC status into Inventory
  const setRollQc = (rollId, status) => {
    if (!rollId || !inv.rolls.some((r) => r.id === rollId)) return;
    const next = updateRoll(inv, rollId, { qc: status });
    setInv(next);
    writeInventory(next);
  };

  // ---------- Numbers ----------
  const total = q.inspections.length;
  const passed = q.inspections.filter((i) => i.result === "Passed").length;
  const fpy = total ? Math.round((passed / total) * 100) : 0;
  const openNcrs = q.ncrs.filter((n) => n.stage !== "Closed").length;
  const openComplaints = q.complaints.filter((c) => c.stage !== "Closed").length;
  const overdue = q.capas.filter((c) => c.status !== "Done" && c.due < today).length;
  const rollsHeld = inv.rolls.filter((r) => r.qc !== "Passed").length;

  const events = useMemo(() => {
    const list = [];
    q.inspections.forEach((i) =>
      i.readings
        .filter((r) => !r.ok)
        .forEach((r) =>
          list.push({ key: `${i.id}-${r.paramId}`, id: i.id, process: i.process, defect: r.defect, text: describeReading(r), ref: i.ref, at: i.at })
        )
    );
    q.ncrs
      .filter((n) => !n.inspectionId)
      .forEach((n) =>
        list.push({ key: n.id, id: n.id, process: n.process, defect: n.defectType, text: n.title, ref: n.jobId || n.rollId || n.id, at: n.reportedAt })
      );
    return list.sort((a, b) => b.at - a.at);
  }, [q.inspections, q.ncrs]);

  const shownEvents = (cell ? events.filter((e) => e.process === cell.process && e.defect === cell.defect) : events).slice(0, 12);

  const counts = { inspect: total, defects: events.length, ncr: openNcrs, complaints: openComplaints, templates: q.templates.length };

  // ---------- Inspections ----------
  const saveInspection = (data) => {
    if (!sheetTpl) return;
    const tpl = sheetTpl;
    const readings = makeReadings(tpl, tpl.params.map((p) => (p.kind === "check" ? data.values[p.id] : Number(data.values[p.id]))));
    const failed = readings.filter((r) => !r.ok);
    const result = failed.length === 0 ? "Passed" : data.decision;
    const id = nextNo("INS", q.inspections);
    const at = now();

    let ncr = null;
    if (failed.length > 0 && data.raise) {
      const job = tpl.type === "Incoming" ? null : allJobs.find((j) => j.id === data.ref);
      const roll = data.rollId ? inv.rolls.find((r) => r.id === data.rollId) : null;
      const more = failed.length > 1 ? ` and ${failed.length - 1} more` : "";
      ncr = {
        id: nextNo("NCR", q.ncrs),
        title: `${failed[0].name} ${failed[0].kind === "check" ? "failed" : "out of range"}${more}`,
        process: tpl.process,
        defectType: failed[0].defect,
        jobId: tpl.type === "Incoming" ? "" : data.ref,
        product: job ? job.product : "",
        material: tpl.type === "Incoming" ? String(data.refLabel).split(" - ")[1] || "" : "",
        rollId: data.rollId,
        qtyAffected: roll ? roll.kg : 0,
        uom: roll ? "kg" : "units",
        description: failed.map(describeReading).join("; "),
        reportedBy: data.inspector,
        reportedAt: at,
        stage: "Reported",
        holdPlaced: Boolean(roll),
        rootCause: "",
        disposition: "",
        approvedBy: "",
        inspectionId: id,
        history: [],
      };
    }

    const rec = {
      id,
      templateId: tpl.id,
      type: tpl.type,
      process: tpl.process,
      title: tpl.name,
      ref: data.ref,
      refLabel: data.refLabel,
      rollId: data.rollId,
      inspector: data.inspector,
      at,
      readings,
      result,
      note: data.note,
      ncrId: ncr ? ncr.id : "",
    };

    setQ((s) => {
      const withIns = addInspection(s, rec);
      return ncr ? createNcr(withIns, ncr, at) : withIns;
    });
    setRollQc(data.rollId, result);
    setSheetId(null);

    if (result === "Passed") ok(`${id} saved. Every check is in range.`);
    else
      warn(
        `${id} saved as ${result}.${ncr ? ` ${ncr.id} raised.` : ""}${data.rollId ? ` Roll ${data.rollId} is now ${result} in Inventory.` : ""}`
      );
  };

  const askDeleteInspection = (i) =>
    setModal({
      type: "ask",
      title: "Delete this inspection?",
      message: `You are about to delete ${i.id} (${i.title}). This cannot be undone.`,
      label: "Yes, delete",
      run: () => {
        setQ((s) => removeInspection(s, i.id));
        closeModal();
        setToast({ kind: "delete", text: "Inspection deleted" });
      },
    });

  // ---------- NCR ----------
  const blankNcrValues = (extra = {}) => ({
    id: nextNo("NCR", q.ncrs),
    title: "",
    process: "Printing",
    defectType: defectTypes[0],
    jobId: "",
    roll: "None",
    qtyAffected: 0,
    uom: "units",
    reportedBy: "",
    description: "",
    hold: HOLD_YES,
    product: "",
    material: "",
    ...extra,
  });

  const openNewNcr = () => setModal({ type: "ncr", mode: "create", values: blankNcrValues() });

  const openEditNcr = () => {
    if (!openNcr) return;
    setModal({ type: "ncr", mode: "edit", values: { ...openNcr, roll: openNcr.rollId ? rollLabel(openNcr.rollId) : "None" } });
  };

  const saveNcr = (data) => {
    if (!modal) return;
    const rollId = String(data.roll).split(" - ")[0] === "None" ? "" : String(data.roll).split(" - ")[0];
    const roll = rollId ? inv.rolls.find((r) => r.id === rollId) : null;
    const fields = {
      title: data.title,
      process: data.process,
      defectType: data.defectType,
      jobId: data.jobId,
      rollId,
      qtyAffected: Number(data.qtyAffected) || 0,
      uom: data.uom,
      description: data.description,
      reportedBy: data.reportedBy,
    };

    if (modal.mode === "create") {
      const wantHold = String(data.hold).startsWith("Yes") && Boolean(roll);
      const ncr = {
        id: modal.values.id,
        ...fields,
        product: modal.values.product || "",
        material: modal.values.material || "",
        reportedAt: now(),
        stage: "Reported",
        holdPlaced: wantHold,
        rootCause: "",
        disposition: "",
        approvedBy: "",
        inspectionId: "",
        history: [],
      };
      setQ((s) => {
        let next = createNcr(s, ncr, now());
        if (modal.fromComplaint) {
          next = editComplaint(next, modal.fromComplaint, { ncrId: ncr.id });
          const c = next.complaints.find((x) => x.id === modal.fromComplaint);
          if (c && c.stage === "New") next = editComplaint(next, c.id, { stage: "Investigating" });
        }
        return next;
      });
      if (wantHold && roll && roll.qc === "Passed") setRollQc(rollId, "On hold");
      setOpenNcrId(ncr.id);
      setTraceId(null);
      setView("ncr");
      ok(`${ncr.id} created. Start the investigation.`);
    } else {
      setQ((s) => editNcr(s, modal.values.id, fields, now()));
      ok("NCR updated");
    }
    closeModal();
  };

  const startNcr = () => {
    if (!openNcr) return;
    setQ((s) => moveNcr(s, openNcr.id, "Investigating", {}, now(), "Investigation started"));
    ok("Investigation started. Find the root cause.");
  };

  const saveCause = (data) => {
    if (!openNcr) return;
    setQ((s) => moveNcr(s, openNcr.id, "Decision", { rootCause: data.rootCause }, now(), `Root cause recorded: ${data.rootCause}`));
    closeModal();
    ok("Root cause saved. Now decide what happens to the stock.");
  };

  const saveDecision = (data) => {
    if (!openNcr) return;
    const mine = q.capas.filter((c) => c.ncrId === openNcr.id);
    if (mine.length === 0) return warn("Add at least one corrective action before closing this NCR.");
    const notDone = mine.filter((c) => c.status !== "Done");
    if (notDone.length > 0) return warn(`${notDone.length} action${notDone.length > 1 ? "s are" : " is"} not done yet. Finish them first.`);

    setQ((s) =>
      moveNcr(s, openNcr.id, "Closed", { disposition: data.disposition, approvedBy: data.approvedBy, closedAt: now() }, now(), `Closed: ${data.disposition}. Approved by ${data.approvedBy}`)
    );
    const map = { "Use as is (approved deviation)": "Passed", "Reject or scrap": "Failed" };
    if (openNcr.rollId && map[data.disposition]) setRollQc(openNcr.rollId, map[data.disposition]);
    closeModal();
    ok(
      openNcr.rollId && map[data.disposition]
        ? `${openNcr.id} closed. Roll ${openNcr.rollId} is now ${map[data.disposition]} in Inventory.`
        : `${openNcr.id} closed.`
    );
  };

  const backToInvestigating = () => {
    if (!openNcr) return;
    setQ((s) => moveNcr(s, openNcr.id, "Investigating", {}, now(), "Moved back to investigating"));
  };

  const reopenNcr = () => {
    if (!openNcr) return;
    setQ((s) => moveNcr(s, openNcr.id, "Investigating", { closedAt: 0 }, now(), "NCR reopened"));
    warn(`${openNcr.id} reopened.`);
  };

  const askDeleteNcr = () => {
    if (!openNcr) return;
    setModal({
      type: "ask",
      title: "Delete this NCR?",
      message: `You are about to delete ${openNcr.id} and all its actions. This cannot be undone.`,
      label: "Yes, delete",
      run: () => {
        setQ((s) => removeNcr(s, openNcr.id));
        setOpenNcrId(null);
        closeModal();
        setToast({ kind: "delete", text: "NCR deleted" });
      },
    });
  };

  // ---------- Actions (CAPA) ----------
  const openCapaAdd = (ncrId) =>
    setModal({
      type: "capa",
      mode: "create",
      ncrId,
      values: { kind: "Corrective", status: "Open", action: "", owner: "", due: todayISO() },
    });

  const openCapaEdit = (id) => {
    const c = q.capas.find((x) => x.id === id);
    if (c) setModal({ type: "capa", mode: "edit", ncrId: c.ncrId, values: c });
  };

  const saveCapa = (data) => {
    if (!modal) return;
    if (modal.mode === "create") {
      const capa = { id: nextNo("CAPA", q.capas), ncrId: modal.ncrId, ...data, doneOn: data.status === "Done" ? todayISO() : "" };
      setQ((s) => addCapa(s, capa, now()));
      ok(`${capa.id} added`);
    } else {
      setQ((s) => editCapa(s, modal.values.id, { ...data, doneOn: data.status === "Done" ? modal.values.doneOn || todayISO() : "" }, now()));
      ok("Action updated");
    }
    closeModal();
  };

  const cycleCapa = (id) => {
    const c = q.capas.find((x) => x.id === id);
    if (!c) return;
    const status = nextCapaStatus[c.status];
    setQ((s) => editCapa(s, id, { status, doneOn: status === "Done" ? todayISO() : "" }, now()));
  };

  const askDeleteCapa = (id) =>
    setModal({
      type: "ask",
      title: "Remove this action?",
      message: `Remove action ${id}?`,
      label: "Yes, remove",
      run: () => {
        setQ((s) => removeCapa(s, id, now()));
        closeModal();
        setToast({ kind: "delete", text: "Action removed" });
      },
    });

  // ---------- Complaints ----------
  const openNewComplaint = () =>
    setModal({
      type: "complaint",
      mode: "create",
      values: { id: nextNo("CMP", q.complaints), customer: customers[0] || "", invoice: "", product: "", batch: "", qty: 0, defect: "", date: todayISO(), photos: 0 },
    });

  const saveComplaint = (data) => {
    if (!modal) return;
    const batch = String(data.batch).trim().toUpperCase();
    if (modal.mode === "create") {
      const rec = { id: modal.values.id, ...data, batch, stage: "New", investigation: "", corrective: "", resolution: "Not decided", cost: 0, ncrId: "", closedOn: "" };
      setQ((s) => addComplaint(s, rec));
      ok(`${rec.id} created. Press Trace to follow it to the source.`);
    } else {
      setQ((s) => editComplaint(s, modal.values.id, { ...data, batch }));
      ok("Complaint updated");
    }
    closeModal();
  };

  const nextComplaint = (c) => {
    if (c.stage === "New") {
      setQ((s) => editComplaint(s, c.id, { stage: "Investigating" }));
      ok("Investigation started. Trace the batch to find the source.");
    } else if (c.stage === "Investigating") {
      setModal({
        type: "cupdate",
        id: c.id,
        values: { investigation: c.investigation, corrective: c.corrective, resolution: resolutions.includes(c.resolution) ? c.resolution : resolutions[0], cost: c.cost },
      });
    } else if (c.stage === "Action") {
      setModal({
        type: "ask",
        title: "Close this complaint?",
        message: `Has ${c.customer} confirmed that ${c.resolution.toLowerCase()} fixed the problem?`,
        label: "Yes, close it",
        run: () => {
          setQ((s) => editComplaint(s, c.id, { stage: "Closed", closedOn: todayISO() }));
          closeModal();
          ok(`${c.id} closed.`);
        },
      });
    }
  };

  const saveComplaintUpdate = (data) => {
    if (!modal) return;
    setQ((s) => editComplaint(s, modal.id, { ...data, stage: "Action" }));
    closeModal();
    ok("Findings saved. The complaint is now at Action.");
  };

  const askDeleteComplaint = (c) =>
    setModal({
      type: "ask",
      title: "Delete this complaint?",
      message: `You are about to delete ${c.id} (${c.customer}). This cannot be undone.`,
      label: "Yes, delete",
      run: () => {
        setQ((s) => removeComplaint(s, c.id));
        closeModal();
        setToast({ kind: "delete", text: "Complaint deleted" });
      },
    });

  // ---------- Tracer ----------
  const holdAffected = (ids) => {
    const next = holdRolls(inv, ids);
    setInv(next);
    writeInventory(next);
    warn(`${ids.length} roll${ids.length > 1 ? "s" : ""} put on hold. See Inventory, Rolls and tracing.`);
  };

  const raiseFromComplaint = () => {
    if (!traceComplaint) return;
    const c = traceComplaint;
    const roll = inv.rolls.find((r) => r.id === c.batch);
    setModal({
      type: "ncr",
      mode: "create",
      fromComplaint: c.id,
      values: blankNcrValues({
        title: `Complaint ${c.id}: ${c.defect}`,
        process: "Final",
        jobId: roll ? roll.job : "",
        roll: roll ? rollLabel(roll.id) : "None",
        qtyAffected: c.qty,
        description: `${c.customer} reported: ${c.defect}`,
        product: c.product,
      }),
    });
  };

  // ---------- Check lists ----------
  const openParamAdd = (tpl) =>
    setModal({
      type: "param",
      mode: "create",
      tplId: tpl.id,
      tplName: tpl.name,
      values: { name: "", kind: kindLabels.range, defect: defectTypes[0], unit: "", target: 0, min: 0, max: 0 },
    });

  const openParamEdit = (tpl, p) =>
    setModal({
      type: "param",
      mode: "edit",
      tplId: tpl.id,
      tplName: tpl.name,
      values: { ...p, kind: kindLabels[p.kind], target: p.target === "" ? 0 : p.target, min: p.min === "" ? 0 : p.min, max: p.max === "" ? 0 : p.max },
    });

  const saveParam = (data) => {
    if (!modal) return;
    const isRange = data.kind === kindLabels.range;
    if (isRange && !(Number(data.max) > Number(data.min))) return warn("The highest allowed value must be above the lowest allowed value.");
    const fields = {
      name: data.name,
      kind: isRange ? "range" : "check",
      defect: data.defect,
      unit: isRange ? data.unit : "",
      target: isRange ? data.target : "",
      min: isRange ? data.min : "",
      max: isRange ? data.max : "",
    };
    if (modal.mode === "create") {
      setQ((s) => addParam(s, modal.tplId, { id: `P${Date.now()}`, ...fields }));
      ok("Check added to the list");
    } else {
      setQ((s) => editParam(s, modal.tplId, modal.values.id, fields));
      ok("Check updated");
    }
    closeModal();
  };

  const askDeleteParam = (tpl, p) =>
    setModal({
      type: "ask",
      title: "Remove this check?",
      message: `Remove "${p.name}" from ${tpl.name}? Saved sheets keep their readings.`,
      label: "Yes, remove",
      run: () => {
        setQ((s) => removeParam(s, tpl.id, p.id));
        closeModal();
        setToast({ kind: "delete", text: "Check removed" });
      },
    });

  const resetAll = () => {
    resetQ();
    setSheetId(null);
    setOpenNcrId(null);
    setTraceId(null);
    setCell(null);
    ok("Demo data restored");
  };

  // ---------- Tables ----------
  const recent = q.inspections.slice().sort((a, b) => b.at - a.at).slice(0, 15);

  const capaColumns = [
    { key: "id", label: "Action", className: "mono" },
    { key: "ncrId", label: "NCR", className: "mono" },
    { key: "kind", label: "Type", render: (v) => <span className={`badge badge-${v === "Corrective" ? "purple" : "blue"}`}>{v}</span> },
    { key: "action", label: "What must be done" },
    { key: "owner", label: "Owner" },
    {
      key: "due",
      label: "Due",
      render: (v, r) => (
        <>
          {fmtShort(v)} {r.status !== "Done" && v < today && <span className="badge badge-red">Overdue</span>}
        </>
      ),
    },
    { key: "status", label: "Status", render: (v) => <span className={`badge badge-${capaTone[v]}`}>{v}</span> },
    { key: "_actions", label: "Actions", render: (_, r) => <RowActions onEdit={() => openCapaEdit(r.id)} onDelete={() => askDeleteCapa(r.id)} /> },
  ];

  const chips = [
    { icon: AlertTriangle, color: "rose", value: openNcrs, label: "Open NCRs", help: "Problems that have been reported and are not closed yet." },
    { icon: MessageSquareText, color: "orange", value: openComplaints, label: "Open complaints", help: "Customer complaints that are not closed yet." },
    { icon: Clock, color: "yellow", value: overdue, label: "Actions overdue", help: "Corrective or preventive actions past their due date and not done." },
    { icon: ShieldAlert, color: "violet", value: rollsHeld, label: "Rolls on hold or failed", help: "Rolls and batches in Inventory whose QC status is not Passed." },
  ];

  const activeView = views.find((v) => v.id === view) || views[0];

  const ncrApi = {
    onStart: startNcr,
    onCause: () => openNcr && setModal({ type: "cause", rootCause: openNcr.rootCause }),
    onDecide: () => setModal({ type: "decide" }),
    onBack: backToInvestigating,
    onReopen: reopenNcr,
    onEdit: openEditNcr,
    onDelete: askDeleteNcr,
    onAddCapa: () => openNcr && openCapaAdd(openNcr.id),
    onEditCapa: openCapaEdit,
    onDeleteCapa: askDeleteCapa,
    onCycleCapa: cycleCapa,
  };

  const groups = [
    { title: "When material arrives", list: q.templates.filter((t) => t.type === "Incoming") },
    { title: "During production", list: q.templates.filter((t) => t.type === "In-process") },
    { title: "Before dispatch", list: q.templates.filter((t) => t.type === "Final") },
  ];

  return (
    <div className="qa">
      <PageHeader icon={ShieldCheck} title="Quality Management" description="Check every batch, record what fails, fix it, and trace problems back to their source.">
        <button type="button" className="btn btn-ghost" onClick={resetAll}>
          <RotateCcw size={15} />
          Reset demo data
        </button>
      </PageHeader>

      <section className="qa-score">
        <div className="qa-score-gauge">
          <div className="qa-score-title">
            First-pass yield
            <InfoTip title="First-pass yield" text="The share of inspection sheets that passed the first time. Green is 95% or more, yellow 85% or more, red below that." />
          </div>
          <Gauge value={fpy} label={`${passed} of ${total} inspections passed`} />
        </div>
        <div className="qa-score-chips">
          {chips.map(({ icon: Icon, color, value, label, help }) => (
            <div key={label} className={`qa-chip grad-${color}`}>
              <span className="qa-chip-ico">
                <Icon size={20} />
              </span>
              <div>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
              <InfoTip title={label} text={help} align="end" />
            </div>
          ))}
        </div>
      </section>

      <div className="qa-body">
        <nav className="qa-rail" aria-label="Quality sections">
          {views.map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                type="button"
                className={`qa-rail-btn ${view === v.id ? "on" : ""}`}
                onClick={() => {
                  setView(v.id);
                  setSheetId(null);
                }}
              >
                <Icon size={18} />
                {v.label}
                <span className="qa-rail-count">{counts[v.id]}</span>
              </button>
            );
          })}
        </nav>

        <div className="qa-main">
          {!sheetTpl && (
            <div className="qa-hint">
              <Info size={16} />
              <p>{activeView.help}</p>
            </div>
          )}

          {/* ---------------- Inspections ---------------- */}
          {view === "inspect" && sheetTpl && (
            <InspectionSheet key={sheetTpl.id} tpl={sheetTpl} jobs={openJobs} items={inv.items} rolls={inv.rolls} onSave={saveInspection} onCancel={() => setSheetId(null)} />
          )}

          {view === "inspect" && !sheetTpl && (
            <>
              {groups.map((g) => (
                <section key={g.title}>
                  <h3 className="qa-group">{g.title}</h3>
                  <div className="qa-tpl-grid">
                    {g.list.map((t) => (
                      <button key={t.id} type="button" className="qa-tpl" onClick={() => setSheetId(t.id)}>
                        <span className={`qa-tpl-ico grad-${processColor[t.process]}`}>
                          <ClipboardCheck size={22} />
                        </span>
                        <strong>{t.name}</strong>
                        <small>{t.type === "In-process" ? t.process : t.type}</small>
                        <em>{t.params.length} checks. Start a sheet</em>
                      </button>
                    ))}
                  </div>
                </section>
              ))}

              <Panel title="Recent inspections" subtitle={`${total} saved sheets`} help="Each saved sheet is a permanent record. Press the eye to see every reading.">
                {recent.length === 0 ? (
                  <p className="qa-sec-note">No inspections yet. Start a sheet above.</p>
                ) : (
                  <ul className="qa-ins-list">
                    {recent.map((i) => {
                      const bad = i.readings.filter((r) => !r.ok);
                      return (
                        <li key={i.id} className="qa-ins">
                          <span className={`badge badge-${resultTone[i.result]}`}>{i.result}</span>
                          <div className="qa-ins-main">
                            <strong>{i.title}</strong>
                            <small>
                              <b className="mono">{i.id}</b> - {i.refLabel}
                              {i.rollId ? ` - roll ${i.rollId}` : ""}
                            </small>
                            <small className={bad.length ? "bad" : ""}>
                              {bad.length ? `Out of range: ${bad.map((r) => r.name).join(", ")}` : `All ${i.readings.length} checks in range`}
                            </small>
                          </div>
                          <small className="qa-ins-when">
                            {i.inspector}
                            <br />
                            {fmtWhen(i.at)}
                          </small>
                          <span className="qa-ins-btns">
                            <button type="button" className="icon-action" onClick={() => setModal({ type: "view", id: i.id })} aria-label="View readings" title="View readings">
                              <Eye size={15} />
                            </button>
                            <button type="button" className="icon-action danger" onClick={() => askDeleteInspection(i)} aria-label="Delete inspection" title="Delete inspection">
                              <Trash2 size={15} />
                            </button>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>
            </>
          )}

          {/* ---------------- Defect map ---------------- */}
          {view === "defects" && (
            <>
              <Panel title="Where do checks fail?" subtitle="Process against type of defect" help="Counts failed checks from inspection sheets, plus NCRs that were raised by hand.">
                <DefectGrid events={events} selected={cell} onSelect={setCell} />
              </Panel>
              <Panel title={cell ? `${cell.process}: ${cell.defect}` : "Latest failures"} subtitle={cell ? "Click the cell again to clear" : "Click a red cell to filter"}>
                {shownEvents.length === 0 ? (
                  <p className="qa-sec-note">Nothing to show.</p>
                ) : (
                  <ul className="qa-ev-list">
                    {shownEvents.map((e) => (
                      <li key={e.key}>
                        <span className="badge badge-red">{e.process}</span>
                        <div>
                          <strong>{e.text}</strong>
                          <small>
                            <b className="mono">{e.id}</b> - {e.ref} - {fmtWhen(e.at)}
                          </small>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </>
          )}

          {/* ---------------- NCR ---------------- */}
          {view === "ncr" && (
            <>
              <div className="qa-toolbar">
                <span className="qa-count">{q.ncrs.length} NCRs, {openNcrs} open</span>
                <button type="button" className="btn btn-primary" onClick={openNewNcr}>
                  <Plus size={16} />
                  New NCR
                </button>
              </div>
              <NcrBoard ncrs={q.ncrs} capas={q.capas} onOpen={setOpenNcrId} />
              <Panel title="All corrective and preventive actions" subtitle={`${q.capas.length} actions, ${overdue} overdue`} help="Every action from every NCR in one list. Open an NCR to add new actions.">
                {q.capas.length === 0 ? <p className="qa-sec-note">No actions yet.</p> : <DataTable columns={capaColumns} rows={q.capas} rowKey="id" />}
              </Panel>
            </>
          )}

          {/* ---------------- Complaints ---------------- */}
          {view === "complaints" && (
            <>
              <div className="qa-toolbar">
                <span className="qa-count">{q.complaints.length} complaints, {openComplaints} open</span>
                <button type="button" className="btn btn-primary" onClick={openNewComplaint}>
                  <Plus size={16} />
                  New complaint
                </button>
              </div>
              {q.complaints.length === 0 ? (
                <div className="qa-empty">
                  <p>No complaints. Good news.</p>
                </div>
              ) : (
                <div className="qa-cmp-grid">
                  {q.complaints.map((c) => (
                    <ComplaintCard
                      key={c.id}
                      c={c}
                      onTrace={() => setTraceId(c.id)}
                      onNext={() => nextComplaint(c)}
                      onReopen={() => {
                        setQ((s) => editComplaint(s, c.id, { stage: "Action", closedOn: "" }));
                        warn(`${c.id} reopened.`);
                      }}
                      onEdit={() => setModal({ type: "complaint", mode: "edit", values: c })}
                      onDelete={() => askDeleteComplaint(c)}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ---------------- Check lists ---------------- */}
          {view === "templates" && (
            <div className="qa-tpl-lists">
              {q.templates.map((t) => (
                <article key={t.id} className="qa-tl-card">
                  <header className={`qa-tl-head grad-${processColor[t.process]}`}>
                    <div>
                      <small>{t.type === "In-process" ? `In-process - ${t.process}` : t.type}</small>
                      <h4>{t.name}</h4>
                    </div>
                    <button type="button" className="qa-tl-add" onClick={() => openParamAdd(t)}>
                      <Plus size={14} />
                      Add check
                    </button>
                  </header>
                  {t.params.length === 0 ? (
                    <p className="qa-sec-note qa-pad">No checks yet.</p>
                  ) : (
                    <ul className="qa-prm-list">
                      {t.params.map((p) => (
                        <li key={p.id}>
                          <div>
                            <strong>{p.name}</strong>
                            <small>
                              {specText(p)} - {p.defect}
                            </small>
                          </div>
                          <span className="qa-prm-btns">
                            <button type="button" className="icon-action" onClick={() => openParamEdit(t, p)} aria-label="Edit check" title="Edit check">
                              <Pencil size={14} />
                            </button>
                            <button type="button" className="icon-action danger" onClick={() => askDeleteParam(t, p)} aria-label="Remove check" title="Remove check">
                              <Trash2 size={14} />
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <NcrDrawer ncr={openNcr} capas={q.capas} api={ncrApi} onExit={() => setOpenNcrId(null)} />
      <Tracer
        complaint={traceComplaint}
        rolls={inv.rolls}
        lots={inv.lots}
        inspections={q.inspections}
        jobs={allJobs}
        onClose={() => setTraceId(null)}
        onHold={holdAffected}
        onRaise={raiseFromComplaint}
      />

      <NcrFormModal form={modalOf("ncr")} rolls={inv.rolls} onSubmit={saveNcr} onClose={closeModal} />
      <CauseModal form={modalOf("cause")} onSubmit={saveCause} onClose={closeModal} />
      <DecideModal form={modalOf("decide")} onSubmit={saveDecision} onClose={closeModal} />
      <CapaFormModal form={modalOf("capa")} onSubmit={saveCapa} onClose={closeModal} />
      <ComplaintFormModal form={modalOf("complaint")} customers={customers} onSubmit={saveComplaint} onClose={closeModal} />
      <ComplaintUpdateModal form={modalOf("cupdate")} onSubmit={saveComplaintUpdate} onClose={closeModal} />
      <ParamFormModal form={modalOf("param")} onSubmit={saveParam} onClose={closeModal} />
      <ViewInspectionModal ins={modalOf("view") ? q.inspections.find((i) => i.id === modal.id) || null : null} onClose={closeModal} />
      <AskModal ask={modalOf("ask")} onClose={closeModal} />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}