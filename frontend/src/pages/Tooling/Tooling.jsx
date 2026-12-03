import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Layers,
  ScanLine,
  Search,
  Plus,
  Factory,
  Wrench,
  CheckCircle2,
  RotateCcw,
  Building2,
  Hash,
  Ruler,
  MapPin,
  IndianRupee,
  History,
  Info,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import RecordCard from "../../components/common/RecordCard";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useTooling from "../../hooks/useTooling";
import { getCustomerNames } from "../../utils/quotes";
import { getJobs } from "../../utils/jobs";
import { getProductList } from "../../utils/artwork";
import { formatINR } from "../../data/dashboardData";
import {
  stages,
  stageTone,
  conditions,
  issueConditions,
  returnConditions,
  owners,
  plateTypes,
  PLATE_LIFE,
  locations,
  colourNames,
  defaultColours,
  printingMachines,
  scopeOptions,
  scopeToMachines,
  machinesToScope,
  fmtWhen,
  setCost,
  setHealth,
  issueBlockers,
} from "../../data/toolingData";
import {
  cylinderId,
  nextCylinderNo,
  nextSetId,
  nextPlateId,
  createSet,
  updateSet,
  deleteSet,
  addCylinder,
  updateCylinder,
  removeCylinder,
  moveCylinder,
  issueSet,
  returnSet,
  addPlate,
  updatePlate,
  removePlate,
} from "../../data/toolingActions";
import RackCard from "./RackCard";
import CylinderDrawer from "./CylinderDrawer";
import { StageBar } from "./Lifecycle";
import "./Tooling.css";

const money = (v) => formatINR(Math.round(Number(v) || 0));
const NOT_LINKED = "Not linked";

const tabs = [
  {
    id: "sets",
    label: "Cylinder sets",
    help: "Each card is one set of printing cylinders, one cylinder per colour. Tap a cylinder to open it. Issue a set to put it on a machine and return it afterwards.",
  },
  {
    id: "plates",
    label: "Plates",
    help: "Flexographic plates used for flexo printing. The bar shows how much of a plate's life is used. Plates are replaced after about 10 runs.",
  },
  {
    id: "cost",
    label: "Usage and cost",
    help: "What the tooling is worth, who owns it, how much has been recovered from customers, and every issue, return and stage change.",
  },
];

/* ------------------------------------------------------------------
   Pop-up forms. Each returns nothing until it has something to show.
------------------------------------------------------------------- */

function SetFormModal({ form, customers, products, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";

  const links = Array.from(
    new Set([NOT_LINKED, ...products.map((p) => `${p.id} - ${p.name}`), form.values.productLink])
  );

  const fields = [
    {
      name: "customer",
      label: "Customer",
      type: "select",
      required: true,
      options: Array.from(new Set([...customers, form.values.customer].filter(Boolean))),
    },
    { name: "artworkVersion", label: "Artwork version", type: "text", required: true, placeholder: "e.g. V2", hint: "The design version engraved on these cylinders" },
    { name: "product", label: "Product name", type: "text", required: true, wide: true, placeholder: "e.g. ABC Foods Snack Pouch" },
    {
      name: "productLink",
      label: "Link to product (optional)",
      type: "select",
      wide: true,
      options: links,
      hint: "Linking lets the system check the approved artwork before the set is issued",
    },
    ...(editing
      ? []
      : [
          { name: "colours", label: "Number of colours", type: "number", required: true, hint: "One cylinder is created per colour (1 to 10)" },
          { name: "costPer", label: "Cost per cylinder (₹)", type: "number" },
        ]),
    { name: "ownership", label: "Who owns the tooling?", type: "select", options: owners },
    {
      name: "location",
      label: "Storage location",
      type: "select",
      options: Array.from(new Set([...locations, form.values.location].filter(Boolean))),
    },
    { name: "scope", label: "Fits machines", type: "select", options: scopeOptions },
    { name: "toolingCharge", label: "Tooling charge to customer (₹)", type: "number", hint: "What the customer pays towards these cylinders" },
    { name: "diameter", label: "Diameter (mm)", type: "number" },
    { name: "repeat", label: "Repeat / circumference (mm)", type: "number" },
    { name: "faceWidth", label: "Face width (mm)", type: "number" },
    { name: "engravingVendor", label: "Engraving vendor", type: "text" },
    { name: "platingVendor", label: "Plating vendor", type: "text" },
  ];

  return (
    <Modal
      open
      title={editing ? "Edit cylinder set" : "New cylinder set"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : "New cylinders start at the In making stage. Fields with * are required."
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + (form.values.id || "new")}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create set"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function CylinderFormModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";

  const fields = [
    { name: "colour", label: "Colour", type: "select", options: colourNames },
    { name: "condition", label: "Condition", type: "select", options: conditions },
    { name: "engraving", label: "Engraving details", type: "text", wide: true, placeholder: "e.g. Gravure 60 l/cm" },
    { name: "cost", label: "Cost (₹)", type: "number" },
  ];

  return (
    <Modal
      open
      title={editing ? "Edit cylinder" : "Add a cylinder"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : `It is added to ${form.setId} at the In making stage.`
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + (form.values.id || "new")}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Add cylinder"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function IssueModal({ set, jobs, onSubmit, onClose }) {
  if (!set) return null;

  if (jobs.length === 0) {
    return (
      <Modal open title="Issue set" subtitle={set.id} onClose={onClose}>
        <p className="tl-empty-text">
          There is no open job that uses printing. Create or schedule a job in Production Planning first.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <Link to="/planning" className="btn btn-primary">
            Open Production Planning
          </Link>
        </div>
      </Modal>
    );
  }

  const fields = [
    { name: "job", label: "Job", type: "select", required: true, wide: true, options: jobs.map((j) => `${j.id} - ${j.product}`) },
    { name: "machine", label: "Printing machine", type: "select", required: true, options: printingMachines, hint: `This set fits: ${(set.machines || []).join(", ")}` },
    { name: "condition", label: "Condition on issue", type: "select", options: issueConditions },
    { name: "issuedBy", label: "Issued by (store)", type: "text", required: true, placeholder: "e.g. Raju" },
    { name: "receivedBy", label: "Received by (operator)", type: "text", required: true, placeholder: "e.g. Ravi" },
    {
      name: "verified",
      label: `Artwork check: this set is version ${set.artworkVersion}`,
      type: "select",
      required: true,
      wide: true,
      options: ["Yes, checked", "Not checked yet"],
      hint: "Compare the version marked on the cylinders with the approved artwork",
    },
  ];

  return (
    <Modal
      open
      title={`Issue ${set.id}`}
      subtitle={`${set.product} for ${set.customer}. Fields with * are required.`}
      onClose={onClose}
    >
      <RecordForm
        key={set.id}
        fields={fields}
        initial={{ job: "", machine: "", condition: "Good", issuedBy: "", receivedBy: "", verified: "" }}
        submitLabel="Issue set"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function ReturnModal({ set, onSubmit, onClose }) {
  if (!set) return null;

  const initial = {
    returnedBy: "",
    receivedBy: "",
    location: set.location,
    cleaning: "Cleaned",
  };
  const condFields = set.cylinders
    .filter((c) => c.status === "Issued")
    .map((c) => {
      initial[`cond_${c.id}`] = "Good";
      return {
        name: `cond_${c.id}`,
        label: `${c.colour} (${c.id})`,
        type: "select",
        options: returnConditions,
      };
    });

  const fields = [
    { name: "returnedBy", label: "Returned by (operator)", type: "text", required: true, placeholder: "e.g. Ravi" },
    { name: "receivedBy", label: "Received by (store)", type: "text", required: true, placeholder: "e.g. Raju" },
    {
      name: "location",
      label: "Put back in",
      type: "select",
      options: Array.from(new Set([...locations, set.location])),
    },
    { name: "cleaning", label: "Cleaning", type: "select", options: ["Cleaned", "Needs cleaning"] },
    ...condFields,
  ];

  return (
    <Modal
      open
      title={`Return ${set.id}`}
      subtitle="Check each cylinder. A damaged cylinder goes to Repair automatically."
      onClose={onClose}
    >
      <RecordForm
        key={set.id}
        fields={fields}
        initial={initial}
        submitLabel="Confirm return"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function PlateFormModal({ form, customers, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";

  const fields = [
    {
      name: "customer",
      label: "Customer",
      type: "select",
      required: true,
      options: Array.from(new Set([...customers, form.values.customer].filter(Boolean))),
    },
    { name: "colour", label: "Colour", type: "select", options: colourNames },
    { name: "product", label: "Product", type: "text", required: true, wide: true, placeholder: "e.g. Milk Pouch 500ml" },
    { name: "artworkVersion", label: "Artwork version", type: "text", placeholder: "e.g. V1" },
    { name: "plateType", label: "Plate type", type: "select", options: plateTypes },
    { name: "thickness", label: "Thickness (mm)", type: "number" },
    { name: "size", label: "Size", type: "text", placeholder: "e.g. 550 x 320 mm" },
    { name: "sleeve", label: "Compatible sleeve", type: "text", placeholder: "e.g. Sleeve 350 mm" },
    { name: "plateMaker", label: "Plate maker", type: "text" },
    { name: "cost", label: "Making cost (₹)", type: "number" },
    {
      name: "location",
      label: "Storage location",
      type: "select",
      options: Array.from(new Set([...locations, form.values.location].filter(Boolean))),
    },
    { name: "status", label: "Stage", type: "select", options: stages },
    { name: "condition", label: "Condition", type: "select", options: conditions },
    { name: "usageCount", label: "Times used", type: "number" },
  ];

  return (
    <Modal
      open
      title={editing ? "Edit plate" : "New plate"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : `Plate number ${form.values.id} is made for you. Fields with * are required.`
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + form.values.id}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create plate"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function DeleteModal({ target, onConfirm, onClose }) {
  if (!target) return null;
  return (
    <ConfirmDialog
      open
      title={`Delete ${target.noun}?`}
      message={`You are about to delete ${target.label}. This cannot be undone.`}
      confirmLabel="Yes, delete"
      onConfirm={onConfirm}
      onCancel={onClose}
    />
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

export default function Tooling() {
  const [t, setT, resetTooling] = useTooling();

  const [tab, setTab] = useState("sets");
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [plateFilter, setPlateFilter] = useState("All");
  const [scan, setScan] = useState("");
  const [openCyl, setOpenCyl] = useState(null); // { setId, cylId }
  const [rackForm, setRackForm] = useState(null); // { mode, values }
  const [cylForm, setCylForm] = useState(null); // { mode, setId, values }
  const [issueId, setIssueId] = useState(null);
  const [returnId, setReturnId] = useState(null);
  const [plateForm, setPlateForm] = useState(null); // { mode, values }
  const [toDelete, setToDelete] = useState(null); // { type, id, setId, noun, label }
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const ok = (text) => setToast({ kind: "ok", text });
  const warn = (text) => setToast({ kind: "warn", text });

  const customers = useMemo(() => getCustomerNames(), []);
  const products = useMemo(() => getProductList(), [rackForm]);
  const jobList = useMemo(
    () =>
      getJobs().filter((j) => j.stage !== "Completed" && (j.route || []).includes("Printing")),
    [issueId]
  );

  // ---------- Numbers ----------
  const cylinders = t.sets.flatMap((s) => s.cylinders.map((c) => ({ ...c, setId: s.id })));
  const counts = Object.fromEntries(
    stages.map((s) => [s, cylinders.filter((c) => c.status === s).length])
  );
  const readySets = t.sets.filter((s) => setHealth(s).key === "ready").length;
  const outSets = t.sets.filter((s) => s.cylinders.some((c) => c.status === "Issued")).length;
  const needRepair = counts.Repair + t.plates.filter((p) => p.status === "Repair").length;

  // ---------- Open items ----------
  const openSet = openCyl ? t.sets.find((s) => s.id === openCyl.setId) || null : null;
  const openCylinder = openSet ? openSet.cylinders.find((c) => c.id === openCyl.cylId) || null : null;
  const issueSetObj = issueId ? t.sets.find((s) => s.id === issueId) || null : null;
  const returnSetObj = returnId ? t.sets.find((s) => s.id === returnId) || null : null;

  // ---------- Scan station ----------
  const openById = (raw) => {
    const code = String(raw).trim().toUpperCase();
    if (!code) return;
    const digits = /^\d+$/.test(code) ? code.padStart(4, "0") : "";

    const cyl =
      cylinders.find((c) => c.id === code) ||
      (digits ? cylinders.find((c) => c.id === `CYL-${digits}`) : null);
    if (cyl) {
      setTab("sets");
      setOpenCyl({ setId: cyl.setId, cylId: cyl.id });
      setScan("");
      return;
    }

    const plate =
      t.plates.find((p) => p.id === code) ||
      (digits ? t.plates.find((p) => p.id === `PLT-${digits}`) : null);
    if (plate) {
      setTab("plates");
      setPlateForm({ mode: "edit", values: plate });
      setScan("");
      return;
    }

    warn(`No cylinder or plate found for "${code}". Check the ID on the label.`);
  };

  const submitScan = (e) => {
    e.preventDefault();
    openById(scan);
  };

  const sampleIds = [
    ...cylinders.slice(0, 2).map((c) => c.id),
    ...t.plates.slice(0, 1).map((p) => p.id),
  ];

  const changeTab = (id) => {
    setTab(id);
    setQuery("");
  };

  // ---------- Cylinder sets: create, edit, delete ----------
  const openNewSet = () =>
    setRackForm({
      mode: "create",
      values: {
        customer: "",
        artworkVersion: "V1",
        product: "",
        productLink: NOT_LINKED,
        colours: 6,
        costPer: 9000,
        ownership: "Company",
        location: "Rack A1",
        scope: scopeOptions[0],
        toolingCharge: 0,
        diameter: 150,
        repeat: 471,
        faceWidth: 700,
        engravingVendor: "",
        platingVendor: "",
      },
    });

  const openEditSet = (set) => {
    const link = set.productId
      ? `${set.productId} - ${(products.find((p) => p.id === set.productId) || { name: set.product }).name}`
      : NOT_LINKED;
    setRackForm({
      mode: "edit",
      values: {
        id: set.id,
        customer: set.customer,
        artworkVersion: set.artworkVersion,
        product: set.product,
        productLink: link,
        ownership: set.ownership,
        location: set.location,
        scope: machinesToScope(set.machines),
        toolingCharge: set.toolingCharge,
        diameter: set.diameter,
        repeat: set.repeat,
        faceWidth: set.faceWidth,
        engravingVendor: set.engravingVendor,
        platingVendor: set.platingVendor,
      },
    });
  };

  const saveSet = (data) => {
    if (!rackForm) return;
    const productId = data.productLink === NOT_LINKED ? "" : String(data.productLink).split(" - ")[0];
    const common = {
      customer: data.customer,
      product: data.product,
      productId,
      artworkVersion: data.artworkVersion,
      ownership: data.ownership,
      location: data.location,
      machines: scopeToMachines(data.scope),
      toolingCharge: data.toolingCharge,
      diameter: data.diameter,
      repeat: data.repeat,
      faceWidth: data.faceWidth,
      engravingVendor: data.engravingVendor,
      platingVendor: data.platingVendor,
    };

    if (rackForm.mode === "create") {
      const count = Math.round(Number(data.colours));
      if (!(count >= 1 && count <= 10)) {
        warn("Number of colours must be between 1 and 10.");
        return;
      }
      const start = nextCylinderNo(t);
      const set = {
        ...common,
        id: nextSetId(t),
        issue: null,
        cylinders: defaultColours.slice(0, count).map((colour, i) => ({
          id: cylinderId(start + i),
          number: i + 1,
          colour,
          status: "In making",
          condition: "New",
          cost: data.costPer,
          usage: 0,
          engraving: "",
        })),
      };
      setT((s) => createSet(s, set, Date.now()));
      ok(`${set.id} created with ${count} cylinders. Move them forward as they arrive.`);
    } else {
      setT((s) => updateSet(s, rackForm.values.id, common));
      ok("Cylinder set updated");
    }
    setRackForm(null);
  };

  const askDeleteSet = (set) => {
    if (set.cylinders.some((c) => c.status === "Issued")) {
      warn(`${set.id} is on a machine. Return it before deleting.`);
      return;
    }
    setToDelete({ type: "set", id: set.id, noun: "cylinder set", label: `${set.id} (${set.product})` });
  };

  // ---------- Single cylinders ----------
  const openAddCylinder = (set) => {
    const used = set.cylinders.map((c) => c.colour);
    const colour = defaultColours.find((c) => !used.includes(c)) || "Special";
    const last = set.cylinders[set.cylinders.length - 1];
    setCylForm({
      mode: "create",
      setId: set.id,
      values: {
        colour,
        condition: "New",
        engraving: last ? last.engraving : "",
        cost: last ? last.cost : 9000,
      },
    });
  };

  const saveCylinder = (data) => {
    if (!cylForm) return;
    if (cylForm.mode === "create") {
      const set = t.sets.find((s) => s.id === cylForm.setId);
      if (!set) return;
      const cyl = {
        id: cylinderId(nextCylinderNo(t)),
        number: set.cylinders.length + 1,
        colour: data.colour,
        condition: data.condition,
        engraving: data.engraving,
        cost: data.cost,
        status: "In making",
        usage: 0,
      };
      setT((s) => addCylinder(s, cylForm.setId, cyl, Date.now()));
      ok(`${cyl.id} added to ${cylForm.setId}`);
    } else {
      setT((s) =>
        updateCylinder(s, cylForm.setId, cylForm.values.id, {
          colour: data.colour,
          condition: data.condition,
          engraving: data.engraving,
          cost: data.cost,
        })
      );
      ok("Cylinder updated");
    }
    setCylForm(null);
  };

  const handleMove = (status) => {
    if (!openSet || !openCylinder) return;
    const c = openCylinder;
    if (status === "Available" && c.condition === "Damaged") {
      warn("A damaged cylinder cannot be approved. Send it to repair first.");
      return;
    }
    const patch = { status };
    if (status === "Repair") patch.condition = "Damaged";
    if (status === "Inspection" && c.status === "Repair") patch.condition = "Good";
    setT((s) => moveCylinder(s, openSet.id, c.id, patch, Date.now()));
    ok(`${c.id} moved to ${status}`);
  };

  // ---------- Issue and return ----------
  const openIssue = (set) => {
    const blockers = issueBlockers(set, "", t.sets);
    if (blockers.length > 0) {
      warn(blockers.join(" "));
      return;
    }
    setIssueId(set.id);
  };

  const saveIssue = (data) => {
    if (!issueSetObj) return;
    if (data.verified !== "Yes, checked") {
      warn("Check the artwork version on the cylinders first, then choose Yes, checked.");
      return;
    }
    const blockers = issueBlockers(issueSetObj, data.machine, t.sets);
    if (blockers.length > 0) {
      warn(blockers.join(" "));
      return;
    }
    const jobId = String(data.job).split(" - ")[0];
    setT((s) => issueSet(s, issueSetObj.id, { ...data, jobId }, Date.now()));
    setIssueId(null);
    ok(`${issueSetObj.id} issued to ${data.machine} for ${jobId}`);
  };

  const saveReturn = (data) => {
    if (!returnSetObj) return;
    const conditions = {};
    returnSetObj.cylinders.forEach((c) => {
      conditions[c.id] = data[`cond_${c.id}`] || "Good";
    });
    const damaged = Object.values(conditions).filter((v) => v === "Damaged").length;
    setT((s) =>
      returnSet(
        s,
        returnSetObj.id,
        {
          returnedBy: data.returnedBy,
          receivedBy: data.receivedBy,
          location: data.location,
          cleaning: data.cleaning,
          conditions,
        },
        Date.now()
      )
    );
    setReturnId(null);
    if (damaged > 0) {
      warn(`${returnSetObj.id} returned. ${damaged} cylinder${damaged > 1 ? "s were" : " was"} sent to repair.`);
    } else {
      ok(`${returnSetObj.id} returned and back in ${data.location}`);
    }
  };

  // ---------- Plates ----------
  const openNewPlate = () =>
    setPlateForm({
      mode: "create",
      values: {
        id: nextPlateId(t),
        customer: "",
        colour: "Cyan",
        product: "",
        artworkVersion: "V1",
        plateType: plateTypes[0],
        thickness: 1.14,
        size: "",
        sleeve: "",
        plateMaker: "",
        cost: 6800,
        location: "Plate Cabinet 1",
        status: "In making",
        condition: "New",
        usageCount: 0,
      },
    });

  const savePlate = (data) => {
    if (!plateForm) return;
    if (plateForm.mode === "create") {
      setT((s) => addPlate(s, { ...plateForm.values, ...data }));
      ok(`${plateForm.values.id} created`);
    } else {
      setT((s) => updatePlate(s, plateForm.values.id, data));
      ok("Plate updated");
    }
    setPlateForm(null);
  };

  // ---------- Delete ----------
  const confirmDelete = () => {
    if (!toDelete) return;
    if (toDelete.type === "set") {
      setT((s) => deleteSet(s, toDelete.id));
    } else if (toDelete.type === "cylinder") {
      setT((s) => removeCylinder(s, toDelete.setId, toDelete.id));
      setOpenCyl(null);
    } else {
      setT((s) => removePlate(s, toDelete.id));
    }
    setToast({ kind: "delete", text: `${toDelete.noun[0].toUpperCase()}${toDelete.noun.slice(1)} deleted` });
    setToDelete(null);
  };

  const resetAll = () => {
    resetTooling();
    setOpenCyl(null);
    setStageFilter("");
    ok("Demo data restored");
  };

  // ---------- Filtered lists ----------
  const q = query.trim().toLowerCase();

  const visibleSets = t.sets.filter((s) => {
    if (stageFilter && !s.cylinders.some((c) => c.status === stageFilter)) return false;
    if (!q) return true;
    const text = `${s.id} ${s.customer} ${s.product} ${s.cylinders.map((c) => c.id).join(" ")}`.toLowerCase();
    return text.includes(q);
  });

  const visiblePlates = t.plates.filter((p) => {
    if (plateFilter !== "All" && p.status !== plateFilter) return false;
    if (!q) return true;
    return `${p.id} ${p.customer} ${p.product} ${p.colour}`.toLowerCase().includes(q);
  });

  // ---------- Cost tab ----------
  const cylValue = t.sets.reduce((s, x) => s + setCost(x), 0);
  const plateValue = t.plates.reduce((s, p) => s + Number(p.cost || 0), 0);
  const customerOwned = t.sets
    .filter((s) => s.ownership === "Customer")
    .reduce((s, x) => s + setCost(x), 0);
  const companySets = t.sets.filter((s) => s.ownership === "Company");
  const companyCost = companySets.reduce((s, x) => s + setCost(x), 0);
  const recovered = companySets.reduce((s, x) => s + Number(x.toolingCharge || 0), 0);

  const costRows = t.sets.map((s) => ({
    id: s.id,
    customer: s.customer,
    product: s.product,
    count: s.cylinders.length,
    ownership: s.ownership,
    cost: setCost(s),
    charge: s.toolingCharge,
    recovered:
      s.ownership === "Customer"
        ? "Customer owns it"
        : setCost(s) > 0
        ? `${Math.min(100, Math.round((Number(s.toolingCharge || 0) / setCost(s)) * 100))}%`
        : "-",
  }));

  const costColumns = [
    { key: "id", label: "Set", className: "mono" },
    { key: "customer", label: "Customer" },
    { key: "product", label: "Product", className: "muted" },
    { key: "count", label: "Cylinders" },
    {
      key: "ownership",
      label: "Owner",
      render: (v) => <span className={`badge badge-${v === "Customer" ? "blue" : "purple"}`}>{v}</span>,
    },
    { key: "cost", label: "Tooling cost", render: money },
    { key: "charge", label: "Charged to customer", render: money },
    { key: "recovered", label: "Recovered" },
  ];

  const actionTone = (a) =>
    a === "Issued" ? "amber" : a === "Returned" ? "green" : a === "Set created" ? "blue" : "purple";

  const historyColumns = [
    { key: "at", label: "When", render: (v) => fmtWhen(v) },
    {
      key: "action",
      label: "What happened",
      render: (v) => <span className={`badge badge-${actionTone(v)}`}>{v}</span>,
    },
    { key: "setId", label: "Set", className: "mono" },
    { key: "cylinder", label: "Cylinder", className: "mono", render: (v) => v || "-" },
    { key: "jobId", label: "Job", className: "mono", render: (v) => v || "-" },
    { key: "machine", label: "Machine", render: (v) => v || "-" },
    { key: "by", label: "By", render: (v) => v || "-" },
    { key: "note", label: "Note", className: "muted" },
  ];

  const activeTab = tabs.find((x) => x.id === tab) || tabs[0];

  return (
    <div className="tl">
      <PageHeader
        icon={Layers}
        title="Cylinders and Plates"
        description="See where every printing cylinder and plate is, who has it, and what condition it is in."
      >
        <div className="tl-actions">
          <button type="button" className="btn btn-ghost" onClick={resetAll}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
          <button type="button" className="btn btn-primary" onClick={openNewSet}>
            <Plus size={16} />
            New cylinder set
          </button>
        </div>
      </PageHeader>

      <section className="scan">
        <span className="scan-ico">
          <ScanLine size={30} />
        </span>
        <div className="scan-main">
          <h3>Scan station</h3>
          <p>Scan or type the ID from a cylinder or plate label to open it straight away.</p>
          <form className="scan-form" onSubmit={submitScan}>
            <input
              type="text"
              value={scan}
              onChange={(e) => setScan(e.target.value)}
              placeholder="e.g. CYL-0821 or just 821"
              aria-label="Cylinder or plate ID"
            />
            <button type="submit" className="btn btn-primary">
              <Search size={16} />
              Find
            </button>
          </form>
          <div className="scan-try">
            <span>Try:</span>
            {sampleIds.map((id) => (
              <button key={id} type="button" onClick={() => openById(id)}>
                {id}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard icon={Layers} tone="purple" value={t.sets.length} label="Cylinder Sets"
          help="Total sets of printing cylinders. One set has one cylinder for each colour." />
        <StatCard icon={CheckCircle2} tone="green" value={readySets} label="Sets Ready To Use"
          help="Sets where every cylinder is Available. These can be issued to a machine now." />
        <StatCard icon={Factory} tone="amber" value={outSets} label="Sets On Machines"
          help="Sets that are fitted on a printing machine right now." />
        <StatCard icon={Wrench} tone="red" value={needRepair} label="Need Repair"
          help="Cylinders and plates that are damaged and waiting for repair." />
      </div>

      <StageBar counts={counts} active={stageFilter} onSelect={(s) => { setStageFilter(s); setTab("sets"); }} />

      <div className="tl-tabs" role="tablist">
        {tabs.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={tab === x.id}
            className={`tl-tab ${tab === x.id ? "active" : ""}`}
            onClick={() => changeTab(x.id)}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="tl-hint">
        <Info size={16} />
        <p>{activeTab.help}</p>
      </div>

      {tab === "sets" && (
        <>
          <div className="tl-toolbar">
            <label className="tl-search">
              <Search size={16} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by set, customer, product or cylinder..."
              />
            </label>
            <div className="tl-right">
              {stageFilter && (
                <button type="button" className="tl-clear" onClick={() => setStageFilter("")}>
                  Showing sets with {stageFilter} cylinders. Clear
                </button>
              )}
              <span className="tl-count">
                {visibleSets.length} of {t.sets.length} sets
              </span>
            </div>
          </div>

          {visibleSets.length === 0 ? (
            <div className="tl-empty">
              <p>No cylinder sets match.</p>
              <button type="button" className="btn btn-primary" onClick={openNewSet}>
                <Plus size={16} />
                New cylinder set
              </button>
            </div>
          ) : (
            <div className="rack-grid">
              {visibleSets.map((s) => (
                <RackCard
                  key={s.id}
                  set={s}
                  onOpenCylinder={(cylId) => setOpenCyl({ setId: s.id, cylId })}
                  onAddCylinder={() => openAddCylinder(s)}
                  onIssue={() => openIssue(s)}
                  onReturn={() => setReturnId(s.id)}
                  onEdit={() => openEditSet(s)}
                  onDelete={() => askDeleteSet(s)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "plates" && (
        <>
          <div className="tl-toolbar">
            <label className="tl-search">
              <Search size={16} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search plates..."
              />
            </label>
            <div className="tl-right">
              <span className="tl-count">
                {visiblePlates.length} of {t.plates.length} plates
              </span>
              <button type="button" className="btn btn-primary" onClick={openNewPlate}>
                <Plus size={16} />
                New plate
              </button>
            </div>
          </div>

          <div className="tl-chips">
            {["All", ...stages].map((s) => (
              <button
                key={s}
                type="button"
                className={`tl-chip ${plateFilter === s ? "active" : ""}`}
                onClick={() => setPlateFilter(s)}
              >
                {s}
                <b>
                  {s === "All" ? t.plates.length : t.plates.filter((p) => p.status === s).length}
                </b>
              </button>
            ))}
          </div>

          {visiblePlates.length === 0 ? (
            <div className="tl-empty">
              <p>No plates match.</p>
              <button type="button" className="btn btn-primary" onClick={openNewPlate}>
                <Plus size={16} />
                New plate
              </button>
            </div>
          ) : (
            <div className="rc-grid">
              {visiblePlates.map((p) => (
                <RecordCard
                  key={p.id}
                  color={stageTone[p.status] || "indigo"}
                  icon={Layers}
                  title={`${p.colour} plate`}
                  subtitle={`${p.id} - ${p.product}`}
                  pill={p.status}
                  fields={[
                    { icon: Building2, label: "Customer", value: p.customer },
                    { icon: Hash, label: "Artwork", value: p.artworkVersion || "-" },
                    { icon: Layers, label: "Plate type", value: `${p.plateType}, ${p.thickness} mm` },
                    { icon: Ruler, label: "Size", value: p.size || "-" },
                    { icon: MapPin, label: "Location", value: p.location },
                    { icon: IndianRupee, label: "Making cost", value: money(p.cost) },
                  ]}
                  progress={{
                    value: Math.min(100, Math.round((Number(p.usageCount || 0) / PLATE_LIFE) * 100)),
                    label: `Plate life used (${p.usageCount} of ${PLATE_LIFE} runs)`,
                  }}
                  onEdit={() => setPlateForm({ mode: "edit", values: p })}
                  onDelete={() =>
                    setToDelete({ type: "plate", id: p.id, noun: "plate", label: `${p.id} (${p.colour}, ${p.product})` })
                  }
                />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "cost" && (
        <>
          <div className="cost-grid">
            <div className="cost-tile grad-indigo">
              <small>Total tooling value</small>
              <strong>{money(cylValue + plateValue)}</strong>
              <span>
                Cylinders {money(cylValue)}, plates {money(plateValue)}
              </span>
            </div>
            <div className="cost-tile grad-violet">
              <small>Company-owned cylinders</small>
              <strong>{money(companyCost)}</strong>
              <span>Paid for by the company</span>
            </div>
            <div className="cost-tile grad-blue">
              <small>Customer-owned cylinders</small>
              <strong>{money(customerOwned)}</strong>
              <span>Kept here for the customer</span>
            </div>
            <div className="cost-tile grad-green">
              <small>Recovered from customers</small>
              <strong>{money(recovered)}</strong>
              <span>
                {companyCost > 0 ? Math.min(100, Math.round((recovered / companyCost) * 100)) : 0}% of
                company-owned cost
              </span>
            </div>
          </div>

          <Panel
            title="Tooling cost by set"
            subtitle="Cost against what the customer has paid"
            help="Company-owned sets are paid for by us, and we recover the money through the tooling charge or repeat orders. Customer-owned sets belong to the customer."
          >
            <DataTable columns={costColumns} rows={costRows} rowKey="id" />
          </Panel>

          <Panel
            title="Usage history"
            subtitle="Newest first"
            help="Every set creation, issue to a machine, return and stage change is saved here, so you can trace a cylinder back to the job and the person."
          >
            {t.history.length === 0 ? (
              <div className="tl-empty">
                <History size={26} />
                <p>Nothing recorded yet.</p>
              </div>
            ) : (
              <DataTable columns={historyColumns} rows={t.history.slice(0, 60)} rowKey="id" />
            )}
          </Panel>
        </>
      )}

      <CylinderDrawer
        set={openSet}
        cyl={openCylinder}
        onClose={() => setOpenCyl(null)}
        onMove={handleMove}
        onEdit={() =>
          openSet && openCylinder && setCylForm({ mode: "edit", setId: openSet.id, values: openCylinder })
        }
        onDelete={() =>
          openCylinder &&
          setToDelete({
            type: "cylinder",
            id: openCylinder.id,
            setId: openSet.id,
            noun: "cylinder",
            label: `${openCylinder.id} (${openCylinder.colour})`,
          })
        }
      />

      <SetFormModal
        form={rackForm}
        customers={customers}
        products={products}
        onSubmit={saveSet}
        onClose={() => setRackForm(null)}
      />
      <CylinderFormModal form={cylForm} onSubmit={saveCylinder} onClose={() => setCylForm(null)} />
      <IssueModal set={issueSetObj} jobs={jobList} onSubmit={saveIssue} onClose={() => setIssueId(null)} />
      <ReturnModal set={returnSetObj} onSubmit={saveReturn} onClose={() => setReturnId(null)} />
      <PlateFormModal form={plateForm} customers={customers} onSubmit={savePlate} onClose={() => setPlateForm(null)} />
      <DeleteModal target={toDelete} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}