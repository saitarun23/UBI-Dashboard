import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Warehouse,
  PackagePlus,
  Boxes,
  GitBranch,
  History,
  LayoutGrid,
  Search,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Info,
  ShieldAlert,
  IndianRupee,
  ScanLine,
  ShoppingCart,
  Percent,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import DataTable from "../../components/common/DataTable";
import RowActions from "../../components/common/RowActions";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useInventory from "../../hooks/useInventory";
import { getJobs } from "../../utils/jobs";
import { formatINR, formatCompactINR } from "../../data/dashboardData";
import { fmtWhen } from "../../data/toolingData";
import {
  categories,
  uoms,
  adjustReasons,
  movementTypes,
  movementTone,
  zones,
  zoneById,
  bins,
  binById,
  itemsById,
  lotSpaceOf,
  usageMap,
  stockOf,
  levelStatus,
  freeIn,
  homeZone,
  binOptions,
  binLabel,
  rollTypes,
  rollType,
  rollQc,
  rollQcTone,
  descendantIds,
} from "../../data/inventoryData";
import {
  nextItemId,
  nextRollId,
  createItem,
  updateItem,
  deleteItem,
  receiveGoods,
  issueStock,
  transferLot,
  adjustLot,
  setLotStatus,
  createRoll,
  updateRoll,
  deleteRoll,
  holdRolls,
} from "../../data/inventoryActions";
import WarehouseMap from "./WarehouseMap";
import BinDrawer from "./BinDrawer";
import GrnWizard from "./GrnWizard";
import Genealogy from "./Genealogy";
import "./Inventory.css";

const ME = "Admin";
const money = (v) => formatINR(Math.round(Number(v) || 0));
const num = (v) => Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const tabs = [
  {
    id: "map",
    label: "Warehouse map",
    icon: LayoutGrid,
    help: "Pick an area, then tap a bin. The colour shows how full it is. Type a material name to make the bins that hold it glow.",
  },
  {
    id: "items",
    label: "Stock items",
    icon: Boxes,
    help: "Every material we keep. The bar shows stock against its maximum, and the thin line marks the reorder level. Stock on hold does not count as available.",
  },
  {
    id: "rolls",
    label: "Rolls and tracing",
    icon: GitBranch,
    help: "Each reel, roll and finished batch has its own ID. Pick one to see what it was made from and what was made from it.",
  },
  {
    id: "ledger",
    label: "Movements",
    icon: History,
    help: "Every receipt, issue, transfer and count correction, newest first. This is an audit trail, so entries cannot be edited or deleted.",
  },
];

/* ------------------------------------------------------------------
   Pop-up forms. Each returns nothing until it has something to show.
------------------------------------------------------------------- */

function ItemFormModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";

  const fields = [
    { name: "name", label: "Material name", type: "text", required: true, wide: true, placeholder: "e.g. PET film 12 micron" },
    { name: "category", label: "Category", type: "select", options: categories },
    { name: "uom", label: "Unit", type: "select", options: uoms },
    { name: "rate", label: "Rate (₹ per unit)", type: "number" },
    { name: "perPos", label: "Quantity per bin position", type: "number", required: true, hint: "How much fills one pallet space. Used for the bin fill colours." },
    { name: "reorder", label: "Reorder level", type: "number", hint: "Order again when available stock falls to this" },
    { name: "max", label: "Maximum stock", type: "number" },
  ];

  return (
    <Modal
      open
      title={editing ? "Edit material" : "New material"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : `Code ${form.values.id} is made for you. Fields with * are required.`
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + form.values.id}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create material"}
        onSubmit={onSubmit}
        onClose={onClose}
        onCancel={onClose}
      />
    </Modal>
  );
}

function IssueModal({ lot, item, jobs, onSubmit, onClose }) {
  if (!lot || !item) return null;

  const fields = [
    { name: "qty", label: `Quantity to issue (${item.uom})`, type: "number", required: true, hint: `Up to ${num(lot.qty)} ${item.uom} in this lot` },
    { name: "ref", label: "Issue to", type: "select", wide: true, options: ["General use", ...jobs.map((j) => `${j.id} - ${j.product}`)], hint: "Choose the job that will use this material" },
  ];

  return (
    <Modal open title={`Issue ${item.name}`} subtitle={`${lot.id} in ${lot.binId}`} onClose={onClose}>
      <RecordForm
        key={lot.id}
        fields={fields}
        initial={{ qty: "", ref: "General use" }}
        submitLabel="Issue material"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function TransferModal({ lot, item, usage, onSubmit, onClose }) {
  if (!lot || !item) return null;

  const opts = binOptions(item, usage, 0.01, lot.binId);

  if (opts.length === 0) {
    return (
      <Modal open title={`Move ${item.name}`} subtitle={`${lot.id} in ${lot.binId}`} onClose={onClose}>
        <p className="inv-note">
          No other bin in {zoneById[homeZone(item)].name} has free space. Free up a bin first.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </Modal>
    );
  }

  const fields = [
    { name: "toBin", label: "Move to bin", type: "select", required: true, wide: true, options: opts.map((o) => binLabel(o.bin, o.free)), hint: `Bins in ${zoneById[homeZone(item)].name}, emptiest first` },
    { name: "qty", label: `Quantity to move (${item.uom})`, type: "number", required: true, hint: `Up to ${num(lot.qty)}. A smaller amount splits the lot.` },
  ];

  return (
    <Modal open title={`Move ${item.name}`} subtitle={`${lot.id} in ${lot.binId}`} onClose={onClose}>
      <RecordForm
        key={lot.id}
        fields={fields}
        initial={{ toBin: "", qty: lot.qty }}
        submitLabel="Move stock"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function AdjustModal({ lot, item, onSubmit, onClose }) {
  if (!lot || !item) return null;

  const fields = [
    { name: "counted", label: `Counted quantity (${item.uom})`, type: "number", required: true, hint: `The system says ${num(lot.qty)}. Enter what you really counted.` },
    { name: "reason", label: "Reason", type: "select", wide: true, options: adjustReasons },
  ];

  return (
    <Modal open title="Correct the stock count" subtitle={`${item.name} - ${lot.id} in ${lot.binId}`} onClose={onClose}>
      <RecordForm
        key={lot.id}
        fields={fields}
        initial={{ counted: lot.qty, reason: adjustReasons[0] }}
        submitLabel="Save count"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function RollFormModal({ form, rolls, onSubmit, onClose }) {
  if (!form) return null;
  const editing = form.mode === "edit";

  // A roll cannot be made from itself or from something made from it
  const blocked = editing
    ? new Set([form.values.id, ...descendantIds(rolls, form.values.id)])
    : new Set();
  const parentOptions = ["None", ...rolls.filter((r) => !blocked.has(r.id)).map((r) => r.id)];

  const fields = [
    ...(editing
      ? []
      : [{ name: "type", label: "Roll type", type: "select", options: rollTypes.map((t) => t.name) }]),
    { name: "description", label: "Description", type: "text", required: true, wide: true, placeholder: "e.g. PET film 12 micron reel" },
    { name: "kg", label: "Weight (kg)", type: "number" },
    { name: "qc", label: "QC status", type: "select", options: rollQc },
    { name: "parent", label: "Made from (first roll)", type: "select", options: parentOptions, hint: "Choose None for a new reel from a supplier" },
    { name: "parent2", label: "Made from (second roll)", type: "select", options: parentOptions, hint: "Optional. Lamination uses two rolls." },
    { name: "job", label: "Job number", type: "text", placeholder: "e.g. JOB-2026-0142" },
    { name: "machine", label: "Machine", type: "text", placeholder: "e.g. Printing 01" },
    { name: "supplierBatch", label: "Supplier batch", type: "text", hint: "For raw material reels" },
    { name: "location", label: "Location", type: "text", placeholder: "e.g. MW-A1-01" },
  ];

  return (
    <Modal
      open
      title={editing ? "Edit roll" : "New roll"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : "The roll number is made for you from its type. Fields with * are required."
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + (form.values.id || "new")}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create roll"}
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

export default function Inventory() {
  const [inv, setInv, resetInv] = useInventory();

  const [tab, setTab] = useState("map");
  const [zoneKey, setZoneKey] = useState("MW");
  const [binOpen, setBinOpen] = useState(null);
  const [mapQuery, setMapQuery] = useState("");
  const [itemQuery, setItemQuery] = useState("");
  const [itemFilter, setItemFilter] = useState("All");
  const [rollSel, setRollSel] = useState("FG-00501");
  const [rollFilter, setRollFilter] = useState("All");
  const [rollQuery, setRollQuery] = useState("");
  const [trace, setTrace] = useState("");
  const [ledgerFilter, setLedgerFilter] = useState("All");
  const [ledgerQuery, setLedgerQuery] = useState("");

  const [grn, setGrn] = useState(null); // { bin, item }
  const [itemForm, setItemForm] = useState(null);
  const [lotAction, setLotAction] = useState(null); // { kind, lotId }
  const [rollForm, setRollForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const ok = (text) => setToast({ kind: "ok", text });
  const warn = (text) => setToast({ kind: "warn", text });

  const byId = useMemo(() => itemsById(inv.items), [inv.items]);
  const usage = useMemo(() => usageMap(inv.items, inv.lots), [inv.items, inv.lots]);
  const jobList = useMemo(() => getJobs().filter((j) => j.stage !== "Completed"), [lotAction]);

  // ---------- Map search: which bins hold the item you typed ----------
  const mapQ = mapQuery.trim().toLowerCase();
  const hitBins = useMemo(() => {
    if (!mapQ) return null;
    const ids = new Set(
      inv.items
        .filter((i) => `${i.id} ${i.name} ${i.category}`.toLowerCase().includes(mapQ))
        .map((i) => i.id)
    );
    const set = new Set();
    inv.lots.forEach((l) => {
      if (ids.has(l.itemId)) set.add(l.binId);
    });
    return set;
  }, [mapQ, inv.items, inv.lots]);

  const zoneStats = zones.map((z) => {
    const zb = bins.filter((b) => b.zone === z.id);
    const cap = zb.length * z.capacity;
    const used = zb.reduce((s, b) => s + (usage[b.id] ? usage[b.id].used : 0), 0);
    return {
      ...z,
      pct: cap ? Math.round((used / cap) * 100) : 0,
      hits: hitBins ? zb.filter((b) => hitBins.has(b.id)).length : 0,
    };
  });

  // ---------- Numbers ----------
  const totalValue = inv.lots.reduce(
    (s, l) => s + Number(l.qty) * (byId[l.itemId] ? Number(byId[l.itemId].rate) : 0),
    0
  );
  const lowItems = inv.items
    .map((i) => ({ item: i, st: stockOf(i, inv.lots) }))
    .filter((x) => levelStatus(x.item, x.st.available) !== "OK");
  const totalCap = bins.reduce((s, b) => s + b.capacity, 0);
  const totalUsed = Object.values(usage).reduce((s, u) => s + u.used, 0);
  const heldLots = inv.lots.filter((l) => l.status !== "Available").length;

  // ---------- Open items ----------
  const openBin = binOpen ? binById[binOpen] || null : null;
  const actionLot = lotAction ? inv.lots.find((l) => l.id === lotAction.lotId) || null : null;
  const actionItem = actionLot ? byId[actionLot.itemId] || null : null;
  const selRoll = inv.rolls.find((r) => r.id === rollSel) || null;

  // ---------- GRN ----------
  const openGrn = (bin, itemId) => setGrn({ bin: bin || "", item: itemId || "" });

  const doReceive = (data) => {
    const res = receiveGoods(inv, data, Date.now());
    setInv(res.state);
    setGrn(null);

    const item = byId[data.itemId];
    const accepted = data.qc === "Rejected" ? 0 : data.received - data.rejected;

    if (accepted > 0 && binById[data.binId]) {
      setTab("map");
      setZoneKey(binById[data.binId].zone);
      setBinOpen(data.binId);
      ok(
        `${res.grnId} saved. ${num(accepted)} ${item ? item.uom : ""} ${
          data.qc === "On hold" ? "in quarantine" : "in stock"
        } at ${data.binId}.`
      );
    } else {
      warn(`${res.grnId} saved as rejected. Nothing was added to stock.`);
    }
  };

  // ---------- Lot actions (from the bin panel) ----------
  const doIssue = (data) => {
    if (!actionLot || !actionItem) return;
    const qty = Number(data.qty);
    if (!(qty > 0)) return warn("Enter a quantity above 0.");
    if (qty > actionLot.qty) return warn(`Only ${num(actionLot.qty)} ${actionItem.uom} is in this lot.`);
    const ref = String(data.ref).split(" - ")[0];
    setInv((s) => issueStock(s, actionLot.id, qty, { ref, by: ME }, Date.now()));
    setLotAction(null);
    ok(`${num(qty)} ${actionItem.uom} of ${actionItem.name} issued for ${ref}`);
  };

  const doTransfer = (data) => {
    if (!actionLot || !actionItem) return;
    const qty = Number(data.qty);
    if (!(qty > 0) || qty > actionLot.qty) {
      return warn(`Enter a quantity between 0 and ${num(actionLot.qty)}.`);
    }
    const toBin = String(data.toBin).split(" - ")[0];
    const bin = binById[toBin];
    if (!bin) return warn("Choose a bin.");
    const need = lotSpaceOf(actionItem, qty);
    const free = freeIn(bin, usage);
    if (need > free + 1e-9) {
      return warn(
        `${toBin} has only ${free.toFixed(1)} positions free, but this needs ${need.toFixed(1)}. Move a smaller quantity.`
      );
    }
    setInv((s) => transferLot(s, actionLot.id, qty, toBin, ME, Date.now()));
    setLotAction(null);
    ok(`${num(qty)} ${actionItem.uom} moved to ${toBin}`);
  };

  const doAdjust = (data) => {
    if (!actionLot || !actionItem) return;
    const counted = Number(data.counted);
    if (counted < 0) return warn("The count cannot be negative.");
    if (counted === actionLot.qty) return warn("That is the same as the quantity already recorded.");
    const extra = lotSpaceOf(actionItem, counted - actionLot.qty);
    const bin = binById[actionLot.binId];
    if (extra > 0 && bin && extra > freeIn(bin, usage) + 1e-9) {
      return warn("That count would overfill the bin. Move some stock to another bin first.");
    }
    setInv((s) => adjustLot(s, actionLot.id, counted, data.reason, ME, Date.now()));
    setLotAction(null);
    ok("Stock count corrected");
  };

  const toggleHold = (lotId) => {
    const lot = inv.lots.find((l) => l.id === lotId);
    if (!lot) return;
    const status = lot.status === "Available" ? "Quarantine" : "Available";
    setInv((s) => setLotStatus(s, lotId, status, ME, Date.now()));
    if (status === "Quarantine") warn(`${lot.id} is now in quarantine and cannot be issued.`);
    else ok(`${lot.id} released. It can be issued again.`);
  };

  // ---------- Items ----------
  const openNewItem = () =>
    setItemForm({
      mode: "create",
      values: { id: nextItemId(inv.items), name: "", category: "Film", uom: "kg", rate: 0, perPos: 1000, reorder: 0, max: 0 },
    });
  const openEditItem = (id) => {
    const item = byId[id];
    if (item) setItemForm({ mode: "edit", values: item });
  };

  const saveItem = (data) => {
    if (!itemForm) return;
    if (!(Number(data.perPos) > 0)) return warn("Quantity per bin position must be above 0.");
    if (itemForm.mode === "create") {
      setInv((s) => createItem(s, { id: itemForm.values.id, ...data }));
      ok(`${itemForm.values.id} created`);
    } else {
      setInv((s) => updateItem(s, itemForm.values.id, data));
      ok("Material updated");
    }
    setItemForm(null);
  };

  const askDeleteItem = (id) => {
    const item = byId[id];
    if (!item) return;
    if (inv.lots.some((l) => l.itemId === id)) {
      return warn(`${item.name} still has stock. Issue it or correct the count to 0 first.`);
    }
    setToDelete({ type: "item", id, noun: "material", label: `${id} (${item.name})` });
  };

  // ---------- Rolls ----------
  const openNewRoll = () =>
    setRollForm({
      mode: "create",
      values: {
        type: rollTypes[0].name, description: "", kg: 0, qc: "Passed",
        parent: "None", parent2: "None", job: "", machine: "", supplierBatch: "", location: "",
      },
    });
  const openEditRoll = (roll) =>
    setRollForm({
      mode: "edit",
      values: {
        id: roll.id,
        description: roll.description,
        kg: roll.kg,
        qc: roll.qc,
        parent: (roll.parents || [])[0] || "None",
        parent2: (roll.parents || [])[1] || "None",
        job: roll.job,
        machine: roll.machine,
        supplierBatch: roll.supplierBatch,
        location: roll.location,
      },
    });

  const saveRoll = (data) => {
    if (!rollForm) return;
    const parents = Array.from(new Set([data.parent, data.parent2].filter((p) => p && p !== "None")));
    const common = {
      description: data.description, kg: data.kg, qc: data.qc, parents,
      job: data.job, machine: data.machine, supplierBatch: data.supplierBatch, location: data.location,
    };
    if (rollForm.mode === "create") {
      const prefix = (rollType[data.type] || rollTypes[0]).prefix;
      const id = nextRollId(inv.rolls, prefix);
      setInv((s) => createRoll(s, { id, type: data.type, ...common }));
      setRollSel(id);
      setRollFilter("All");
      ok(`${id} created`);
    } else {
      setInv((s) => updateRoll(s, rollForm.values.id, common));
      ok("Roll updated");
    }
    setRollForm(null);
  };

  const askDeleteRoll = (roll) => {
    if (inv.rolls.some((r) => (r.parents || []).includes(roll.id))) {
      return warn(`Other rolls were made from ${roll.id}. Delete or re-link those first.`);
    }
    setToDelete({ type: "roll", id: roll.id, noun: "roll", label: `${roll.id} (${roll.description})` });
  };

  const holdChain = () => {
    if (!selRoll) return;
    const ids = [selRoll.id, ...descendantIds(inv.rolls, selRoll.id)];
    setInv((s) => holdRolls(s, ids));
    warn(`${ids.length} roll${ids.length > 1 ? "s" : ""} put on hold. QC must check them before use.`);
  };

  const findRoll = (e) => {
    e.preventDefault();
    const code = trace.trim().toUpperCase();
    if (!code) return;
    const roll = inv.rolls.find((r) => r.id === code);
    if (!roll) return warn(`No roll found for "${code}". Check the ID on the label.`);
    setRollSel(roll.id);
    setRollFilter("All");
    setRollQuery("");
    setTrace("");
  };

  // ---------- Delete ----------
  const confirmDelete = () => {
    if (!toDelete) return;
    if (toDelete.type === "item") setInv((s) => deleteItem(s, toDelete.id));
    else setInv((s) => deleteRoll(s, toDelete.id));
    setToast({ kind: "delete", text: `${toDelete.noun[0].toUpperCase()}${toDelete.noun.slice(1)} deleted` });
    setToDelete(null);
  };

  const resetAll = () => {
    resetInv();
    setBinOpen(null);
    setLotAction(null);
    ok("Demo data restored");
  };

  // ---------- Stock items table ----------
  const itemRows = inv.items
    .map((i) => {
      const st = stockOf(i, inv.lots);
      return {
        ...i,
        available: st.available,
        held: st.held,
        status: levelStatus(i, st.available),
        value: st.total * Number(i.rate),
      };
    })
    .filter((r) => {
      if (itemFilter !== "All" && r.status !== itemFilter) return false;
      const q = itemQuery.trim().toLowerCase();
      return !q || `${r.id} ${r.name} ${r.category}`.toLowerCase().includes(q);
    });

  const levelTone = { OK: "green", Low: "amber", "Out of stock": "red" };

  const itemColumns = [
    { key: "id", label: "Code", className: "mono" },
    { key: "name", label: "Material" },
    { key: "category", label: "Category", className: "muted" },
    {
      key: "available",
      label: "Available stock",
      render: (v, row) => {
        const pct = row.max > 0 ? Math.min(100, (v / row.max) * 100) : 0;
        const mark = row.max > 0 ? Math.min(100, (row.reorder / row.max) * 100) : 0;
        return (
          <div className="lvl">
            <b>
              {num(v)} {row.uom}
            </b>
            <span className="lvl-bar">
              <i className={`lvl-${levelTone[row.status]}`} style={{ width: `${pct}%` }} />
              {row.reorder > 0 && <u style={{ left: `${mark}%` }} title="Reorder level" />}
            </span>
            <small>{row.held > 0 ? `${num(row.held)} on hold` : `Max ${num(row.max)}`}</small>
          </div>
        );
      },
    },
    { key: "reorder", label: "Reorder at", render: (v) => num(v) },
    {
      key: "status",
      label: "Status",
      render: (v) => <span className={`badge badge-${levelTone[v]}`}>{v}</span>,
    },
    { key: "value", label: "Stock value", render: money },
    {
      key: "_actions",
      label: "Actions",
      render: (_, row) => (
        <RowActions onEdit={() => openEditItem(row.id)} onDelete={() => askDeleteItem(row.id)} />
      ),
    },
  ];

  // ---------- Rolls list ----------
  const visibleRolls = inv.rolls.filter((r) => {
    if (rollFilter !== "All" && r.type !== rollFilter) return false;
    const q = rollQuery.trim().toLowerCase();
    return !q || `${r.id} ${r.description} ${r.job} ${r.supplierBatch}`.toLowerCase().includes(q);
  });

  // ---------- Ledger ----------
  const ledgerRows = inv.ledger
    .filter((e) => {
      if (ledgerFilter !== "All" && e.type !== ledgerFilter) return false;
      const q = ledgerQuery.trim().toLowerCase();
      return !q || `${e.itemName} ${e.lotId} ${e.ref} ${e.note} ${e.fromBin} ${e.toBin}`.toLowerCase().includes(q);
    })
    .slice(0, 100);

  const ledgerColumns = [
    { key: "at", label: "When", render: (v) => fmtWhen(v) },
    {
      key: "type",
      label: "Type",
      render: (v) => <span className={`badge badge-${movementTone[v] || "blue"}`}>{v}</span>,
    },
    { key: "itemName", label: "Material" },
    {
      key: "qty",
      label: "Quantity",
      render: (v, row) => {
        if (!v) return "-";
        const sign = row.type === "Transfer" ? "" : v > 0 ? "+" : "";
        return <span className={v < 0 ? "qty-neg" : ""}>{`${sign}${num(v)} ${row.uom}`}</span>;
      },
    },
    { key: "lotId", label: "Lot", className: "mono", render: (v) => v || "-" },
    { key: "move", label: "Bins", render: (_, row) => `${row.fromBin || "-"} to ${row.toBin || "-"}` },
    { key: "ref", label: "Reference", className: "mono", render: (v) => v || "-" },
    { key: "by", label: "By", render: (v) => v || "-" },
    { key: "note", label: "Note", className: "muted" },
  ];

  const activeTab = tabs.find((x) => x.id === tab) || tabs[0];

  return (
    <div className="inv">
      <PageHeader
        icon={Warehouse}
        title="Inventory and Warehouse"
        description="See what is in stock, where it is kept, and what happened to it."
      >
        <div className="inv-actions">
          <button type="button" className="btn btn-ghost" onClick={resetAll}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openGrn("", "")}>
            <PackagePlus size={16} />
            Receive material (GRN)
          </button>
        </div>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={IndianRupee} tone="purple" value={formatCompactINR(totalValue)} label="Stock Value"
          help="Value of everything in the warehouse at standard rates, including stock on hold." />
        <StatCard icon={ShoppingCart} tone="red" value={lowItems.length} label="Items To Reorder"
          help="Materials whose available stock is at or below the reorder level. Ask Purchase to order them." />
        <StatCard icon={Percent} tone="blue" value={`${totalCap ? Math.round((totalUsed / totalCap) * 100) : 0}%`} label="Warehouse Space Used"
          help="Bin positions in use across all areas, out of all positions available." />
        <StatCard icon={ShieldAlert} tone="amber" value={heldLots} label="Lots On Hold"
          help="Stock lots in quarantine. They cannot be issued until QC releases them." />
      </div>

      <div className="inv-tabs" role="tablist">
        {tabs.map((x) => {
          const Icon = x.icon;
          return (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              className={`inv-tab ${tab === x.id ? "active" : ""}`}
              onClick={() => setTab(x.id)}
            >
              <Icon size={16} />
              {x.label}
            </button>
          );
        })}
      </div>

      <div className="inv-hint">
        <Info size={16} />
        <p>{activeTab.help}</p>
      </div>

      {/* ---------------- Warehouse map ---------------- */}
      {tab === "map" && (
        <div className="inv-main">
          <div className="inv-left">
            <div className="zones">
              {zoneStats.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  className={`zc ${zoneKey === z.id ? `on grad-${z.color}` : ""}`}
                  onClick={() => setZoneKey(z.id)}
                >
                  <strong>{z.name}</strong>
                  <small>{z.pct}% full</small>
                  {hitBins && z.hits > 0 && <span className="zc-hit">{z.hits}</span>}
                </button>
              ))}
            </div>

            <label className="inv-search">
              <Search size={16} />
              <input
                type="text"
                value={mapQuery}
                onChange={(e) => setMapQuery(e.target.value)}
                placeholder="Find a material on the map, e.g. PET or ink..."
              />
            </label>
            {hitBins && hitBins.size === 0 && (
              <p className="inv-note">No bin holds a material matching "{mapQuery}".</p>
            )}

            <WarehouseMap zoneKey={zoneKey} usage={usage} highlight={hitBins} onOpenBin={setBinOpen} />
          </div>

          <div className="inv-right">
            <Panel
              title="Reorder list"
              subtitle={lowItems.length === 0 ? "Nothing to order" : `${lowItems.length} items are low`}
              help="Materials at or below their reorder level. Click Receive when the delivery arrives, or open Purchase to order more."
              action={
                <Link to="/purchase">
                  Open Purchase
                </Link>
              }
            >
              {lowItems.length === 0 ? (
                <p className="inv-note">Every material is above its reorder level.</p>
              ) : (
                <ul className="low">
                  {lowItems.map(({ item, st }) => {
                    const status = levelStatus(item, st.available);
                    return (
                      <li key={item.id}>
                        <div>
                          <strong>{item.name}</strong>
                          <small>
                            {num(st.available)} {item.uom} left, reorder at {num(item.reorder)}
                          </small>
                        </div>
                        <div className="low-side">
                          <span className={`badge badge-${levelTone[status]}`}>{status}</span>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => openGrn("", item.id)}>
                            Receive
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>

            <Panel
              title="On hold"
              subtitle={heldLots === 0 ? "Nothing in quarantine" : `${heldLots} lot${heldLots > 1 ? "s" : ""} in quarantine`}
              help="Lots QC has stopped. Open the bin and press Release when QC clears them."
            >
              {heldLots === 0 ? (
                <p className="inv-note">All stock can be used.</p>
              ) : (
                <ul className="low">
                  {inv.lots
                    .filter((l) => l.status !== "Available")
                    .map((l) => {
                      const item = byId[l.itemId];
                      return (
                        <li key={l.id}>
                          <div>
                            <strong>{item ? item.name : l.itemId}</strong>
                            <small>
                              {l.id} - {num(l.qty)} {item ? item.uom : ""} in {l.binId}
                            </small>
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              setZoneKey(binById[l.binId] ? binById[l.binId].zone : zoneKey);
                              setBinOpen(l.binId);
                            }}
                          >
                            Open bin
                          </button>
                        </li>
                      );
                    })}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      )}

      {/* ---------------- Stock items ---------------- */}
      {tab === "items" && (
        <>
          <div className="inv-toolbar">
            <label className="inv-search">
              <Search size={16} />
              <input
                type="text"
                value={itemQuery}
                onChange={(e) => setItemQuery(e.target.value)}
                placeholder="Search materials..."
              />
            </label>
            <button type="button" className="btn btn-primary" onClick={openNewItem}>
              <Plus size={16} />
              New material
            </button>
          </div>

          <div className="inv-chips">
            {["All", "OK", "Low", "Out of stock"].map((s) => (
              <button
                key={s}
                type="button"
                className={`inv-chip ${itemFilter === s ? "active" : ""}`}
                onClick={() => setItemFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <Panel>
            {itemRows.length === 0 ? (
              <div className="inv-empty">
                <p>No materials match.</p>
                <button type="button" className="btn btn-primary" onClick={openNewItem}>
                  <Plus size={16} />
                  New material
                </button>
              </div>
            ) : (
              <DataTable columns={itemColumns} rows={itemRows} rowKey="id" />
            )}
          </Panel>
        </>
      )}

      {/* ---------------- Rolls and tracing ---------------- */}
      {tab === "rolls" && (
        <div className="rolls">
          <div className="rolls-left">
            <form className="trace" onSubmit={findRoll}>
              <span className="trace-ico">
                <ScanLine size={22} />
              </span>
              <input
                type="text"
                value={trace}
                onChange={(e) => setTrace(e.target.value)}
                placeholder="Scan or type a roll ID, e.g. FG-00501"
                aria-label="Roll ID"
              />
              <button type="submit" className="btn btn-primary">
                Trace
              </button>
            </form>

            <div className="inv-toolbar">
              <label className="inv-search">
                <Search size={16} />
                <input
                  type="text"
                  value={rollQuery}
                  onChange={(e) => setRollQuery(e.target.value)}
                  placeholder="Search rolls, jobs, batches..."
                />
              </label>
              <button type="button" className="btn btn-primary" onClick={openNewRoll}>
                <Plus size={16} />
                New roll
              </button>
            </div>

            <div className="inv-chips">
              {["All", ...rollTypes.map((t) => t.name)].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`inv-chip ${rollFilter === t ? "active" : ""}`}
                  onClick={() => setRollFilter(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="roll-list">
              {visibleRolls.length === 0 && <p className="inv-note">No rolls match.</p>}
              {visibleRolls.map((r) => {
                const t = rollType[r.type] || { prefix: "?", color: "indigo" };
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={`roll ${rollSel === r.id ? "on" : ""}`}
                    onClick={() => setRollSel(r.id)}
                  >
                    <span className={`gn-dot grad-${t.color}`}>{t.prefix}</span>
                    <span className="roll-main">
                      <b>{r.id}</b>
                      <small>{r.description}</small>
                      <em>
                        {num(r.kg)} kg{r.job ? ` - ${r.job}` : ""}
                      </em>
                    </span>
                    <span className={`badge badge-${rollQcTone[r.qc] || "blue"}`}>{r.qc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Panel
            title={selRoll ? selRoll.id : "Roll tracing"}
            subtitle={selRoll ? selRoll.description : "Nothing selected"}
            help="The chain shows what this roll was made from (above) and what was later made from it (below). Click any roll in the chain to jump to it."
            className="rolls-detail"
          >
            <Genealogy
              roll={selRoll}
              rolls={inv.rolls}
              onSelect={setRollSel}
              onEdit={() => selRoll && openEditRoll(selRoll)}
              onDelete={() => selRoll && askDeleteRoll(selRoll)}
              onHold={holdChain}
            />
          </Panel>
        </div>
      )}

      {/* ---------------- Movements ---------------- */}
      {tab === "ledger" && (
        <>
          <div className="inv-toolbar">
            <label className="inv-search">
              <Search size={16} />
              <input
                type="text"
                value={ledgerQuery}
                onChange={(e) => setLedgerQuery(e.target.value)}
                placeholder="Search material, lot, GRN, job..."
              />
            </label>
            <span className="inv-count">{ledgerRows.length} shown</span>
          </div>

          <div className="inv-chips">
            {["All", ...movementTypes].map((t) => (
              <button
                key={t}
                type="button"
                className={`inv-chip ${ledgerFilter === t ? "active" : ""}`}
                onClick={() => setLedgerFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <Panel>
            {ledgerRows.length === 0 ? (
              <div className="inv-empty">
                <History size={26} />
                <p>No movements match.</p>
              </div>
            ) : (
              <DataTable columns={ledgerColumns} rows={ledgerRows} rowKey="id" />
            )}
          </Panel>
        </>
      )}

      <BinDrawer
        bin={openBin}
        usage={usage}
        byId={byId}
        onClose={() => setBinOpen(null)}
        onReceive={(id) => openGrn(id, "")}
        onIssue={(lotId) => setLotAction({ kind: "issue", lotId })}
        onTransfer={(lotId) => setLotAction({ kind: "transfer", lotId })}
        onAdjust={(lotId) => setLotAction({ kind: "adjust", lotId })}
        onToggleHold={toggleHold}
      />

      <GrnWizard
        open={Boolean(grn)}
        items={inv.items}
        usage={usage}
        presetBin={grn ? grn.bin : ""}
        presetItem={grn ? grn.item : ""}
        onSubmit={doReceive}
        onClose={() => setGrn(null)}
      />

      <IssueModal
        lot={lotAction && lotAction.kind === "issue" ? actionLot : null}
        item={actionItem}
        jobs={jobList}
        onSubmit={doIssue}
        onClose={() => setLotAction(null)}
      />
      <TransferModal
        lot={lotAction && lotAction.kind === "transfer" ? actionLot : null}
        item={actionItem}
        usage={usage}
        onSubmit={doTransfer}
        onClose={() => setLotAction(null)}
      />
      <AdjustModal
        lot={lotAction && lotAction.kind === "adjust" ? actionLot : null}
        item={actionItem}
        onSubmit={doAdjust}
        onClose={() => setLotAction(null)}
      />

      <ItemFormModal form={itemForm} onSubmit={saveItem} onClose={() => setItemForm(null)} />
      <RollFormModal form={rollForm} rolls={inv.rolls} onSubmit={saveRoll} onClose={() => setRollForm(null)} />
      <DeleteModal target={toDelete} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}