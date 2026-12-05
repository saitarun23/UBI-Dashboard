import { useMemo, useState } from "react";
import {
  Recycle,
  LayoutDashboard,
  ClipboardList,
  PackageOpen,
  Wrench,
  IndianRupee,
  Plus,
  RotateCcw,
  Info,
  Search,
  Scale,
  Percent,
  Boxes,
  HandCoins,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useWaste from "../../hooks/useWaste";
import { todayISO, fmtShort } from "../../utils/dates";
import { formatINR, formatCompactINR } from "../../data/dashboardData";
import {
  wasteCategories,
  categoryScrap,
  materialNames,
  scrapLocations,
  buyers,
  approvers,
  stageTone,
  isClosed,
  isRework,
  wasteCost,
  processOf,
  jobOptions,
  machineNames,
  nextWasteId,
  inLastDays,
  wasteByProcess,
  wasteByCategory,
  wasteByMachine,
  wasteTrend,
  stockByType,
  blankRecord,
  outputKg,
  WASTE_TARGET,
} from "../../data/wasteData";
import { addRecord, patchRecord, removeRecord, sellScrap, reworkToScrap } from "../../data/wasteActions";
import { ProcessChart, ReasonChart, TrendChart } from "./WasteCharts";
import WasteDrawer from "./WasteDrawer";
import "./Waste.css";

const NO_MODAL = {};
const money = (v) => formatINR(Math.round(Number(v) || 0));
const kgText = (v) => `${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 1 })} kg`;

const views = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, help: "How much we waste, where it happens and why. A red bar means a process is above the waste target." },
  { id: "records", label: "Waste records", icon: ClipboardList, help: "Every waste entry made on the shop floor. Open one to verify it, move it to the scrap store or close it." },
  { id: "stock", label: "Scrap stock", icon: PackageOpen, help: "Verified scrap waiting in the scrap store, grouped by type. Sell a whole type at once." },
  { id: "rework", label: "Rework", icon: Wrench, help: "Goods that can still be saved. Rework them, or send them to scrap if they cannot be saved." },
  { id: "sales", label: "Scrap sales", icon: IndianRupee, help: "Scrap sold to buyers. Each sale closes the waste records it covers and shows the money recovered." },
];

/* ------------------------------------------------------------------
   The steps of a record. Each step opens a small form.
------------------------------------------------------------------- */
const STEPS = {
  verify: {
    title: "Verify the waste",
    sub: "Check the weight on the scale. A manager must approve it.",
    label: "Verify",
    fields: [
      { name: "actualKg", label: "Weight on the scale (kg)", type: "number", required: true },
      { name: "verifiedBy", label: "Verified by", type: "select", required: true, options: approvers },
    ],
    initial: (r) => ({ actualKg: r.qty, verifiedBy: "" }),
    apply: (r, d) => ({ stage: "Verified", qty: Number(d.actualKg), verifiedBy: d.verifiedBy }),
    text: (r, d) => `Verified by ${d.verifiedBy}. Weight ${d.actualKg} kg`,
    done: (r) => `${r.id} is verified.`,
  },
  stock: {
    title: "Move to scrap stock",
    sub: "Where in the scrap store will it be kept?",
    label: "Move to stock",
    fields: [{ name: "location", label: "Store location", type: "select", required: true, wide: true, options: scrapLocations }],
    initial: (r) => ({ location: r.location }),
    apply: (r, d) => ({ stage: "In scrap stock", location: d.location }),
    text: (r, d) => `Moved to scrap stock, ${d.location}`,
    done: (r) => `${r.id} is now scrap stock.`,
  },
  dispose: {
    title: "Recycle or dispose",
    sub: "Use this for scrap that is not being sold.",
    label: "Close record",
    fields: [{ name: "method", label: "What will happen to it?", type: "select", required: true, wide: true, options: ["Recycle in-house", "Dispose (not sellable)"] }],
    initial: () => ({ method: "" }),
    apply: (r, d) => ({ stage: "Closed", disposal: d.method === "Recycle in-house" ? "Recycled in-house" : "Disposed" }),
    text: (r, d) => (d.method === "Recycle in-house" ? "Recycled in-house" : "Disposed"),
    done: (r) => `${r.id} is closed.`,
  },
  reworked: {
    title: "Rework finished",
    sub: "How much good material did you get back?",
    label: "Save",
    fields: [{ name: "recoveredKg", label: "Recovered good material (kg)", type: "number", required: true, hint: "Cannot be more than the rework weight" }],
    initial: (r) => ({ recoveredKg: r.qty }),
    apply: (r, d) => ({ stage: "Reworked", recoveredKg: Number(d.recoveredKg) }),
    text: (r, d) => `Rework finished. ${d.recoveredKg} kg recovered`,
    done: (r) => `${r.id} is reworked.`,
  },
  toScrap: {
    title: "Send to scrap",
    sub: "These goods cannot be saved. A manager must approve.",
    label: "Send to scrap",
    fields: [{ name: "approvedBy", label: "Approved by", type: "select", required: true, wide: true, options: approvers }],
    initial: () => ({ approvedBy: "" }),
    done: (r) => `${r.id} is now a waste record.`,
  },
};

/* ------------------------------------------------------------------
   Pop-up forms
------------------------------------------------------------------- */
function RecordModal({ form, onSubmit, onClose }) {
  if (!form) return null;
  const rework = form.kind === "Rework";
  const common = [
    { name: "machine", label: "Machine", type: "select", required: true, options: machineNames },
    { name: "job", label: "Job", type: "select", options: ["No job", ...jobOptions] },
    { name: "material", label: "Material", type: "select", options: materialNames },
    { name: "batch", label: "Roll or batch number", type: "text", placeholder: "e.g. PR-00201" },
    { name: "qty", label: rework ? "Rework weight (kg)" : "Weight (kg)", type: "number", required: true },
    { name: "operator", label: "Operator", type: "text", required: true, placeholder: "e.g. Ravi" },
  ];
  const fields = rework
    ? [...common, { name: "remarks", label: "What is wrong?", type: "text", required: true, wide: true, placeholder: "e.g. Seal temperature too low, re-seal" }]
    : [
        { name: "category", label: "Type of waste", type: "select", required: true, wide: true, options: wasteCategories },
        ...common,
        { name: "remarks", label: "Remarks (optional)", type: "text", wide: true },
      ];
  const title = form.id ? "Edit record" : rework ? "Log rework" : "Record waste";
  const sub = form.id ? form.id : rework ? "Goods that can still be saved." : "Enter what the operator threw away.";
  return (
    <Modal open title={title} subtitle={sub} onClose={onClose}>
      <RecordForm
        key={form.id || form.kind}
        fields={fields}
        initial={form.values}
        submitLabel={form.id ? "Save changes" : rework ? "Log rework" : "Record waste"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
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

function SellModal({ form, stock, onSubmit, onClose }) {
  if (!form) return null;
  const options = stock.filter((t) => t.kg > 0).map((t) => `${t.name} (${kgText(t.kg)} in stock, standard ₹${t.rate}/kg)`);
  const fields = [
    { name: "type", label: "Scrap type", type: "select", required: true, wide: true, options },
    { name: "buyer", label: "Buyer", type: "select", required: true, options: buyers },
    { name: "rate", label: "Rate per kg (₹)", type: "number", hint: "Leave 0 to use the standard rate" },
  ];
  const first = options.find((o) => o.startsWith(`${form.typeName} (`)) || "";
  return (
    <Modal open title="Sell scrap" subtitle="All stock of the chosen type is sold in one sale." onClose={onClose}>
      <RecordForm key={form.typeName} fields={fields} initial={{ type: first, buyer: "", rate: 0 }} submitLabel="Create sale" onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */
export default function Waste() {
  const [w, setW, resetW] = useWaste();
  const [view, setView] = useState("overview");
  const [openId, setOpenId] = useState(null);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Open");

  const records = w.records;
  const wasteOnly = useMemo(() => records.filter((r) => !isRework(r)), [records]);
  const reworkRows = useMemo(() => records.filter(isRework), [records]);
  const openRec = records.find((r) => r.id === openId) || null;
  const m = modal || NO_MODAL; // never null, so handlers can read m.id safely
  const at = (type) => (m.type === type ? modal : null);
  const say = (text, kind = "ok") => setToast({ text, kind, id: Date.now() });
  const closeModal = () => setModal(null);

  /* ----- numbers ----- */
  const byProcess = useMemo(() => wasteByProcess(records), [records]);
  const byCategory = useMemo(() => wasteByCategory(records), [records]);
  const byMachine = useMemo(() => wasteByMachine(records), [records]);
  const trend = useMemo(() => wasteTrend(records, 14), [records]);
  const stock = useMemo(() => stockByType(records), [records]);

  const today = todayISO();
  const wasteToday = wasteOnly.filter((r) => r.date === today).reduce((s, r) => s + r.qty, 0);
  const last30 = inLastDays(records, 30);
  const kg30 = last30.reduce((s, r) => s + r.qty, 0);
  const out30 = Object.values(outputKg).reduce((s, v) => s + v, 0);
  const pct30 = Math.round((kg30 / (kg30 + out30)) * 1000) / 10;
  const stockKg = stock.reduce((s, t) => s + t.kg, 0);
  const stockValue = stock.reduce((s, t) => s + t.value, 0);
  const sold30 = w.sales.reduce((s, x) => s + x.total, 0);
  const cost30 = last30.reduce((s, r) => s + wasteCost(r), 0);
  const overTarget = byProcess.filter((p) => p.pct > WASTE_TARGET);
  const awaiting = wasteOnly.filter((r) => r.stage === "Recorded").length;

  /* ----- list on the Waste records tab ----- */
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wasteOnly
      .filter((r) => {
        if (filter === "Open") return !isClosed(r);
        if (filter === "Awaiting verification") return r.stage === "Recorded";
        if (filter === "In scrap stock") return r.stage === "In scrap stock";
        if (filter === "Closed") return isClosed(r);
        return true;
      })
      .filter((r) => !q || [r.id, r.machine, r.job, r.category, r.operator, r.material].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [wasteOnly, query, filter]);

  /* ----- add and edit ----- */
  const openAdd = (kind = "Waste") => setModal({ type: "record", kind, values: { ...blankRecord(), kind } });

  const openEdit = (r) => {
    setModal({
      type: "record",
      id: r.id,
      kind: r.kind,
      values: { category: r.category, machine: r.machine, job: r.job, material: r.material, batch: r.batch, qty: r.qty, operator: r.operator, remarks: r.remarks },
    });
  };

  const saveRecord = (d) => {
    if (!(Number(d.qty) > 0)) return say("The weight must be more than 0 kg.", "warn");
    const now = Date.now();
    if (m.id) {
      const rework = m.kind === "Rework";
      const patch = {
        ...d,
        process: processOf(d.machine),
        ...(rework ? { category: "Rework" } : { scrapType: categoryScrap[d.category] }),
      };
      setW((s) => patchRecord(s, m.id, patch, now, "Record edited"));
      say(`${m.id} saved.`);
    } else {
      const rework = m.kind === "Rework";
      const rec = {
        ...d,
        id: nextWasteId(records),
        kind: m.kind,
        date: todayISO(),
        category: rework ? "Rework" : d.category,
        process: processOf(d.machine),
        scrapType: rework ? "Rejected pouches" : categoryScrap[d.category],
        stage: rework ? "Rework pending" : "Recorded",
        verifiedBy: "",
        location: "",
        disposal: "",
        saleId: "",
        saleAmount: 0,
        recoveredKg: 0,
        history: [],
      };
      setW((s) => addRecord(s, rec, now, rework ? `Rework logged by ${d.operator}` : `Waste recorded by ${d.operator}`));
      say(`${rec.id} added.`);
      if (!rework) setView("records");
      else setView("rework");
      setFilter("Open");
    }
    closeModal();
  };

  /* ----- workflow steps ----- */
  const openStep = (step, r) => {
    if (step === "sell") {
      setOpenId(null);
      setModal({ type: "sell", typeName: r.scrapType });
      return;
    }
    const cfg = STEPS[step];
    setModal({ type: "step", step, id: r.id, values: cfg.initial(r) });
  };

  const doStep = (d) => {
    const r = records.find((x) => x.id === m.id);
    const cfg = STEPS[m.step];
    if (!r || !cfg) return closeModal();
    const now = Date.now();

    if (m.step === "verify" && !(Number(d.actualKg) > 0)) return say("The weight must be more than 0 kg.", "warn");
    if (m.step === "reworked" && !(Number(d.recoveredKg) > 0 && Number(d.recoveredKg) <= r.qty)) {
      return say(`Recovered material must be between 0 and ${r.qty} kg.`, "warn");
    }

    if (m.step === "toScrap") {
      setW((s) => reworkToScrap(s, r.id, now, d.approvedBy));
      setView("records");
    } else {
      setW((s) => patchRecord(s, r.id, cfg.apply(r, d), now, cfg.text(r, d)));
    }
    say(cfg.done(r));
    closeModal();
  };

  /* ----- selling scrap ----- */
  const openSell = (typeName) => setModal({ type: "sell", typeName });

  const saveSale = (d) => {
    const typeName = String(d.type).split(" (")[0];
    const { state, sale } = sellScrap(w, { type: typeName, buyer: d.buyer, rate: d.rate }, Date.now());
    if (!sale) {
      closeModal();
      return say("There is no scrap of that type in stock.", "warn");
    }
    setW(state);
    say(`${sale.id}: ${kgText(sale.kg)} of ${typeName} sold for ${money(sale.total)}.`);
    closeModal();
    setView("sales");
  };

  /* ----- delete and reset ----- */
  const askDelete = (r) => {
    if (r.disposal === "Sold") return say("A sold record cannot be deleted. It is part of a sale.", "warn");
    setModal({
      type: "ask",
      title: "Delete this record?",
      message: `${r.id} (${r.category}, ${r.qty} kg) will be removed for good.`,
      label: "Yes, delete",
      run: () => {
        setW((s) => removeRecord(s, r.id));
        setOpenId(null);
        closeModal();
        say(`${r.id} deleted.`, "delete");
      },
    });
  };

  const askReset = () =>
    setModal({
      type: "ask",
      title: "Reset demo data?",
      message: "Everything you added or changed on this page will be replaced by the starting data.",
      label: "Yes, reset",
      run: () => {
        resetW();
        setOpenId(null);
        closeModal();
        say("Demo data restored.");
      },
    });

  const api = { onStep: openStep, onEdit: (r) => { setOpenId(null); openEdit(r); }, onDelete: askDelete };
  const activeView = views.find((v) => v.id === view) || views[0];

  /* ----- tables ----- */
  const maxKg = Math.max(1, ...byMachine.map((r) => r.kg));
  const machineColumns = [
    { key: "machine", label: "Machine" },
    { key: "process", label: "Process" },
    { key: "count", label: "Entries" },
    {
      key: "kg",
      label: "Waste, 30 days",
      render: (v) => (
        <span className="ws-barcell">
          <span className="ws-bar"><i style={{ width: `${(v / maxKg) * 100}%` }} /></span>
          <small>{kgText(v)}</small>
        </span>
      ),
    },
    { key: "cost", label: "Material cost lost", render: money },
  ];

  const stockRows = records.filter((r) => !isRework(r) && r.stage === "In scrap stock");
  const stockColumns = [
    { key: "id", label: "Record", render: (v) => <b className="mono">{v}</b> },
    { key: "scrapType", label: "Scrap type" },
    { key: "qty", label: "Weight", render: (v) => kgText(v) },
    { key: "location", label: "Location" },
    { key: "date", label: "Since", render: fmtShort },
    { key: "open", label: "", render: (_, r) => <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpenId(r.id)}>Open</button> },
  ];

  const saleColumns = [
    { key: "id", label: "Sale", render: (v) => <b className="mono">{v}</b> },
    { key: "date", label: "Date", render: fmtShort },
    { key: "buyer", label: "Buyer" },
    { key: "type", label: "Scrap" },
    { key: "kg", label: "Weight", render: (v) => kgText(v) },
    { key: "rate", label: "Rate", render: (v) => `₹${v}/kg` },
    { key: "total", label: "Amount", render: (v) => <b>{money(v)}</b> },
  ];

  return (
    <div className="ws">
      <PageHeader icon={Recycle} title="Waste and Scrap" description="Record waste, check it, store it as scrap, and sell it or send goods back for rework.">
        <div className="ws-actions">
          <button type="button" className="btn btn-ghost" onClick={askReset}>
            <RotateCcw size={15} />
            Reset demo data
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => openAdd("Rework")}>
            <Wrench size={15} />
            Log rework
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openAdd("Waste")}>
            <Plus size={16} />
            Record waste
          </button>
        </div>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={Scale} tone="red" value={kgText(wasteToday)} label="Waste Today" help="Total weight of waste recorded today, across all machines. Rework is not counted here." />
        <StatCard icon={Percent} tone={pct30 > WASTE_TARGET ? "red" : "amber"} value={`${pct30}%`} label="Waste, Last 30 Days" help={`Waste divided by waste plus good output over the last 30 days. The target is ${WASTE_TARGET}%.`} />
        <StatCard icon={Boxes} tone="blue" value={kgText(stockKg)} label="Scrap in Stock" help={`Verified scrap waiting in the scrap store. Worth about ${money(stockValue)} at standard rates.`} />
        <StatCard icon={HandCoins} tone="green" value={formatCompactINR(sold30)} label="Scrap Sales" help="Money recovered by selling scrap to buyers." />
      </div>

      <div className="ws-views" role="tablist">
        {views.map((v) => {
          const Icon = v.icon;
          return (
            <button key={v.id} type="button" role="tab" aria-selected={view === v.id} className={`ws-view ${view === v.id ? "on" : ""}`} onClick={() => setView(v.id)}>
              <Icon size={16} />
              {v.label}
              {v.id === "records" && awaiting > 0 && <em className="ws-count">{awaiting}</em>}
            </button>
          );
        })}
      </div>

      <div className="ws-hint">
        <Info size={16} />
        <p>{activeView.help}</p>
      </div>

      {/* ---------------- Overview ---------------- */}
      {view === "overview" && (
        <>
          {overTarget.length > 0 && (
            <div className="ws-alert">
              <b>Above the {WASTE_TARGET}% target:</b>
              {overTarget.map((p) => (
                <span key={p.name} className="badge badge-red">{p.name} {p.pct}%</span>
              ))}
            </div>
          )}

          <div className="ws-charts">
            <Panel title="Waste % by process" subtitle="Last 30 days" help="Waste weight divided by waste plus good output. Red bars are above the target.">
              <ProcessChart data={byProcess} target={WASTE_TARGET} />
            </Panel>
            <Panel title="Waste each day" subtitle="Last 14 days" help="Total waste recorded on each day.">
              <TrendChart data={trend} />
            </Panel>
          </div>

          <div className="ws-charts">
            <Panel title="Why we waste" subtitle="By type of waste, last 30 days" help="The longest bar is the biggest cause of waste. Fix that one first.">
              <ReasonChart data={byCategory} />
            </Panel>
            <Panel title="By machine" subtitle={`Material cost lost: ${money(cost30)}`} help="Cost is the weight of waste multiplied by the cost of the material.">
              <DataTable columns={machineColumns} rows={byMachine} rowKey="id" />
            </Panel>
          </div>
        </>
      )}

      {/* ---------------- Waste records ---------------- */}
      {view === "records" && (
        <>
          <div className="ws-toolbar">
            <label className="ws-search">
              <Search size={16} />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by machine, job, operator or type..." />
            </label>
            <div className="ws-chips">
              {["Open", "Awaiting verification", "In scrap stock", "Closed", "All"].map((f) => (
                <button key={f} type="button" className={`ws-fchip ${filter === f ? "on" : ""}`} onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {shown.length === 0 ? (
            <div className="ws-empty"><p>No waste records match.</p></div>
          ) : (
            <div className="ws-list">
              {shown.map((r) => {
                const si = ["Recorded", "Verified", "In scrap stock", "Closed"].indexOf(r.stage);
                return (
                  <button type="button" key={r.id} className="ws-row" onClick={() => setOpenId(r.id)}>
                    <span className={`ws-rbar grad-${stageTone[r.stage]}`} />
                    <span className="ws-main">
                      <b className="mono">{r.id}</b>
                      <strong>{r.category}</strong>
                      <em>{r.machine} - {r.job} - {r.operator} - {fmtShort(r.date)}</em>
                    </span>
                    <span className="ws-dots" aria-label={`Stage: ${r.stage}`}>
                      {["Recorded", "Verified", "In scrap stock", "Closed"].map((s, i) => (
                        <i key={s} className={i <= si ? `grad-${stageTone[s]}` : ""} title={s} />
                      ))}
                      <b>{r.disposal && r.stage === "Closed" ? r.disposal : r.stage}</b>
                    </span>
                    <span className="ws-side">
                      <b>{kgText(r.qty)}</b>
                      <small>{money(wasteCost(r))}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ---------------- Scrap stock ---------------- */}
      {view === "stock" && (
        <>
          <div className="ws-grid">
            {stock.map((t) => (
              <article key={t.name} className="ws-card">
                <header className={`ws-card-head grad-${t.color}`}>
                  <div>
                    <small>Scrap type</small>
                    <h4>{t.name}</h4>
                  </div>
                  <span className="ws-pill">₹{t.rate}/kg</span>
                </header>
                <div className="ws-card-body">
                  <div className="ws-big">
                    <strong>{kgText(t.kg)}</strong>
                    <span>{t.rows.length} record{t.rows.length === 1 ? "" : "s"} in store</span>
                  </div>
                  <p className="ws-worth">Worth about <b>{money(t.value)}</b></p>
                  <button type="button" className="btn btn-primary btn-sm" disabled={t.kg === 0} onClick={() => openSell(t.name)}>
                    <IndianRupee size={14} />
                    Sell {t.name.toLowerCase()}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <Panel title="In the scrap store" subtitle={`${stockRows.length} records, ${kgText(stockKg)}`} help="Each line is one waste record that has been verified and put in the scrap store.">
            {stockRows.length === 0 ? <p className="ws-note">The scrap store is empty.</p> : <DataTable columns={stockColumns} rows={stockRows} rowKey="id" />}
          </Panel>
        </>
      )}

      {/* ---------------- Rework ---------------- */}
      {view === "rework" && (
        <>
          {reworkRows.length === 0 ? (
            <div className="ws-empty"><p>No rework logged. Press Log rework to add some.</p></div>
          ) : (
            <div className="ws-list">
              {reworkRows
                .slice()
                .sort((a, b) => (a.stage === b.stage ? (a.date < b.date ? 1 : -1) : a.stage === "Rework pending" ? -1 : 1))
                .map((r) => (
                  <button type="button" key={r.id} className="ws-row" onClick={() => setOpenId(r.id)}>
                    <span className={`ws-rbar grad-${stageTone[r.stage]}`} />
                    <span className="ws-main">
                      <b className="mono">{r.id}</b>
                      <strong>{r.remarks}</strong>
                      <em>{r.machine} - {r.job} - {r.operator} - {fmtShort(r.date)}</em>
                    </span>
                    <span className="ws-dots">
                      {["Rework pending", "Reworked"].map((s) => (
                        <i key={s} className={r.stage === "Reworked" || s === "Rework pending" ? `grad-${stageTone[s]}` : ""} title={s} />
                      ))}
                      <b>{r.stage}</b>
                    </span>
                    <span className="ws-side">
                      <b>{kgText(r.qty)}</b>
                      <small>{r.stage === "Reworked" ? `${r.recoveredKg} kg recovered` : "waiting"}</small>
                    </span>
                  </button>
                ))}
            </div>
          )}
        </>
      )}

      {/* ---------------- Scrap sales ---------------- */}
      {view === "sales" && (
        <Panel
          title="Scrap sales"
          subtitle={`${w.sales.length} sales, ${money(sold30)} recovered`}
          help="Each sale closes the waste records it covers. In a full ERP this also creates a sales invoice and a receipt in Accounts."
          action={
            <button type="button" className="btn btn-primary btn-sm" disabled={stockKg === 0} onClick={() => openSell("")}>
              <Plus size={14} />
              Sell scrap
            </button>
          }
        >
          {w.sales.length === 0 ? <p className="ws-note">No scrap sold yet.</p> : <DataTable columns={saleColumns} rows={w.sales} rowKey="id" />}
        </Panel>
      )}

      <WasteDrawer record={openRec} api={api} onClose={() => setOpenId(null)} />

      <RecordModal form={at("record")} onSubmit={saveRecord} onClose={closeModal} />
      <StepModal form={at("step")} onSubmit={doStep} onClose={closeModal} />
      <SellModal form={at("sell")} stock={stock} onSubmit={saveSale} onClose={closeModal} />
      {at("ask") && <ConfirmDialog open title={m.title} message={m.message} confirmLabel={m.label} onConfirm={m.run} onCancel={closeModal} />}

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}
