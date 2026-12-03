import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarClock,
  CalendarRange,
  LayoutGrid,
  Plus,
  FileSignature,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Layers,
  Wrench,
  Cog,
  Clock,
  Factory,
  ShieldAlert,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import Panel from "../../components/common/Panel";
import StatCard from "../../components/common/StatCard";
import Modal from "../../components/common/Modal";
import RecordForm from "../../components/common/RecordForm";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import Toast from "../../components/common/Toast";
import useCrud from "../../hooks/useCrud";
import { getCustomerNames } from "../../utils/quotes";
import { getSalesOrders, setOrderJob } from "../../utils/orders";
import { addDays, fmtShort, parseShortDate, todayISO } from "../../utils/dates";
import {
  jobs as seedJobs,
  machines,
  machineByName,
  routePresets,
  routeNames,
  priorities,
  shifts,
  materialStates,
  toolingStates,
  jobStages,
  blankJob,
  slotEnd,
  jobFinish,
  jobDelay,
  jobBlockers,
  missingSteps,
  syncStage,
  findClash,
} from "../../data/planningData";
import Gantt from "./Gantt";
import JobBoard from "./JobBoard";
import JobDrawer from "./JobDrawer";
import "./Planning.css";

/* ------------------------------------------------------------------
   Pop-up forms. Each returns nothing until it has something to show.
------------------------------------------------------------------- */

function JobFormModal({ form, customerNames, onSubmit, onClose }) {
  if (!form) return null;

  const fields = [
    {
      name: "customer",
      label: "Customer",
      type: "select",
      required: true,
      options: Array.from(new Set([...customerNames, form.values.customer].filter(Boolean))),
    },
    { name: "soId", label: "Sales order number", type: "text", placeholder: "e.g. SO-2026-0102", hint: "Optional" },
    { name: "product", label: "Product", type: "text", required: true, wide: true, placeholder: "e.g. Snack Pouch 180x250" },
    { name: "qty", label: "Quantity (units)", type: "number", required: true },
    { name: "due", label: "Delivery due date", type: "date", required: true },
    { name: "priority", label: "Priority", type: "select", options: priorities },
    { name: "routeName", label: "Production route", type: "select", options: routeNames, hint: "The steps this job passes through" },
    { name: "material", label: "Material availability", type: "select", options: materialStates, hint: "Check Inventory" },
    { name: "tooling", label: "Cylinders and plates", type: "select", options: toolingStates },
  ];

  const editing = form.mode === "edit";

  return (
    <Modal
      open
      title={editing ? "Edit job card" : "New job card"}
      subtitle={
        editing
          ? `Change the details and press Save changes. (${form.values.id})`
          : `Job number ${form.values.id} is made for you. Fields with * are required.`
      }
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + form.values.id}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Create job card"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function SlotFormModal({ form, job, onSubmit, onClose }) {
  if (!form || !job) return null;

  const fields = [
    {
      name: "machine",
      label: "Machine",
      type: "select",
      required: true,
      wide: true,
      options: machines.map((m) => m.name),
      hint: `This job needs: ${(job.route || []).join(", ")}`,
    },
    { name: "start", label: "Start date", type: "date", required: true },
    { name: "days", label: "Number of days", type: "number", required: true },
    { name: "shift", label: "Shift", type: "select", options: shifts },
    { name: "operator", label: "Operator", type: "text", placeholder: "e.g. Ravi" },
  ];

  const editing = form.mode === "edit";

  return (
    <Modal
      open
      title={editing ? "Edit machine booking" : "Book a machine"}
      subtitle={`${job.id} - ${job.product}`}
      onClose={onClose}
    >
      <RecordForm
        key={form.mode + (form.values.id || "new") + form.values.machine}
        fields={fields}
        initial={form.values}
        submitLabel={editing ? "Save changes" : "Book machine"}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function OrderModal({ open, orders, onSubmit, onClose }) {
  if (!open) return null;

  if (orders.length === 0) {
    return (
      <Modal open title="Create from sales order" onClose={onClose}>
        <p className="pl-empty">
          Every sales order already has a job card. Add a new order in Sales and CRM first, then come back.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <Link to="/sales" className="btn btn-primary">
            Open Sales and CRM
          </Link>
        </div>
      </Modal>
    );
  }

  const fields = [
    {
      name: "order",
      label: "Sales order",
      type: "select",
      required: true,
      wide: true,
      options: orders.map((o) => `${o.id} - ${o.customer} - ${o.product}`),
    },
    { name: "priority", label: "Priority", type: "select", options: priorities },
    { name: "routeName", label: "Production route", type: "select", options: routeNames },
  ];

  return (
    <Modal
      open
      title="Create from sales order"
      subtitle="Customer, product, quantity and delivery date are copied from the order."
      onClose={onClose}
    >
      <RecordForm
        fields={fields}
        initial={{ order: "", priority: "Normal", routeName: routeNames[0] }}
        submitLabel="Create job card"
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
}

function DeleteModal({ target, onConfirm, onClose }) {
  if (!target) return null;
  const isJob = target.type === "job";

  return (
    <ConfirmDialog
      open
      title={isJob ? "Delete job card?" : "Remove this booking?"}
      message={
        isJob
          ? `You are about to delete ${target.label} with all its machine bookings. This cannot be undone.`
          : `Remove the booking for ${target.label}? The machine becomes free for those days.`
      }
      confirmLabel={isJob ? "Yes, delete" : "Yes, remove"}
      onConfirm={onConfirm}
      onCancel={onClose}
    />
  );
}

/* ------------------------------------------------------------------
   The page
------------------------------------------------------------------- */

export default function Planning() {
  const store = useCrud(seedJobs, (j) => j.id, "erp.jobs");
  const jobs = store.rows;

  const [view, setView] = useState("schedule");
  const [rangeStart, setRangeStart] = useState(() => addDays(todayISO(), -2));
  const [openId, setOpenId] = useState(null);
  const [jobForm, setJobForm] = useState(null); // { mode, values }
  const [slotForm, setSlotForm] = useState(null); // { jobId, mode, values }
  const [showOrders, setShowOrders] = useState(false);
  const [toDelete, setToDelete] = useState(null); // { type, jobId, slotId, label }
  const [toast, setToast] = useState(null);
  const clearToast = useCallback(() => setToast(null), []);

  const customerNames = useMemo(() => getCustomerNames(), []);
  const openJob = jobs.find((j) => j.id === openId) || null;
  const slotJob = slotForm ? jobs.find((j) => j.id === slotForm.jobId) || null : null;

  const ok = (text) => setToast({ kind: "ok", text });
  const warn = (text) => setToast({ kind: "warn", text });

  // ---------- Job cards: create, edit, delete ----------
  const openNewJob = () => setJobForm({ mode: "create", values: blankJob(jobs) });
  const openEditJob = (job) => setJobForm({ mode: "edit", values: job });

  const saveJob = (data) => {
    if (!jobForm) return;
    const route = routePresets[data.routeName] || routePresets[routeNames[0]];

    if (jobForm.mode === "create") {
      const row = { ...jobForm.values, ...data, route, stage: "Unscheduled", slots: [] };
      store.create(row);
      setOpenId(row.id);
      ok(`${row.id} created. Now give each step a machine.`);
    } else {
      const base = jobs.find((j) => j.id === jobForm.values.id);
      if (base) {
        const slots = (base.slots || []).filter((s) => route.includes(s.process));
        const next = { ...base, ...data, route, slots };
        store.update(base.id, { ...data, route, slots, stage: syncStage(next) });
        ok("Job card updated");
      }
    }
    setJobForm(null);
  };

  const createFromOrder = (data) => {
    const soId = String(data.order).split(" - ")[0];
    const order = getSalesOrders().find((o) => o.id === soId);
    if (!order) {
      warn("That sales order was not found.");
      return;
    }
    const base = blankJob(jobs);
    const row = {
      ...base,
      customer: order.customer,
      product: order.product,
      soId,
      qty: Number(order.qty),
      due: parseShortDate(order.delivery),
      priority: data.priority,
      routeName: data.routeName,
      route: routePresets[data.routeName] || base.route,
    };
    store.create(row);
    setOrderJob(soId, row.id); // write the job number back to the sales order
    setShowOrders(false);
    setOpenId(row.id);
    ok(`${row.id} created from ${soId}. Now give each step a machine.`);
  };

  const availableOrders = showOrders
    ? getSalesOrders().filter((o) => !jobs.some((j) => j.soId === o.id))
    : [];

  // ---------- Machine bookings ----------
  const openSlotCreate = (jobId, process) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    const first = machines.find((m) => m.process === process);
    const finish = jobFinish(job);
    setSlotForm({
      jobId,
      mode: "create",
      values: {
        machine: first ? first.name : "",
        start: finish ? addDays(finish, 1) : todayISO(),
        days: 1,
        shift: shifts[0],
        operator: "",
      },
    });
  };

  const openSlotEdit = (jobId, slotId) => {
    const job = jobs.find((j) => j.id === jobId);
    const slot = job ? (job.slots || []).find((s) => s.id === slotId) : null;
    if (slot) setSlotForm({ jobId, mode: "edit", values: slot });
  };

  const saveSlot = (data) => {
    if (!slotForm || !slotJob) return;
    const machine = machineByName[data.machine];
    if (!machine) {
      warn("Choose a machine.");
      return;
    }
    if (!(slotJob.route || []).includes(machine.process)) {
      warn(`${slotJob.id} does not use ${machine.process}. Choose a machine for: ${(slotJob.route || []).join(", ")}.`);
      return;
    }
    if (!(Number(data.days) >= 1)) {
      warn("Number of days must be 1 or more.");
      return;
    }

    const slot = {
      ...data,
      process: machine.process,
      days: Math.round(Number(data.days)),
      id: slotForm.mode === "edit" ? slotForm.values.id : `S${Date.now()}`,
    };

    const clash = findClash(jobs, slot, slot.id);
    if (clash) {
      warn(
        `${slot.machine} is already booked by ${clash.job.id} from ${fmtShort(clash.slot.start)} to ${fmtShort(
          slotEnd(clash.slot)
        )}. Choose other days or another machine.`
      );
      return;
    }

    const list = slotJob.slots || [];
    const next =
      slotForm.mode === "create" ? [...list, slot] : list.map((s) => (s.id === slot.id ? slot : s));
    store.update(slotJob.id, { slots: next, stage: syncStage({ ...slotJob, slots: next }) });

    if (machine.status === "Breakdown") {
      warn(`Saved, but ${machine.name} is under breakdown. Check with Maintenance.`);
    } else {
      ok(slotForm.mode === "create" ? "Machine booked" : "Booking updated");
    }
    setSlotForm(null);
  };

  // ---------- Readiness and stage ----------
  const setField = (jobId, field, value) => {
    store.update(jobId, { [field]: value });
    ok("Updated");
  };

  const moveJob = (jobId, dir) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    const next = jobStages.indexOf(job.stage) + dir;
    if (next < 0 || next >= jobStages.length) return;
    const target = jobStages[next];

    if (dir > 0 && target === "Scheduled" && missingSteps(job).length > 0) {
      warn(`Book a machine for every step first. Missing: ${missingSteps(job).join(", ")}.`);
      return;
    }
    if (dir > 0 && target === "Running") {
      const blockers = jobBlockers(job);
      if (blockers.length > 0) {
        warn(`Cannot release to the shop floor. ${blockers.join(". ")}.`);
        return;
      }
    }
    store.update(job.id, { stage: target });
    ok(`${job.id} moved to ${target}`);
  };

  // ---------- Delete ----------
  const confirmDelete = () => {
    if (!toDelete) return;
    const job = jobs.find((j) => j.id === toDelete.jobId);
    if (toDelete.type === "job") {
      store.remove(toDelete.jobId);
      if (job && job.soId) setOrderJob(job.soId, "");
      if (openId === toDelete.jobId) setOpenId(null);
      setToast({ kind: "delete", text: "Job card deleted" });
    } else if (job) {
      const next = (job.slots || []).filter((s) => s.id !== toDelete.slotId);
      store.update(job.id, { slots: next, stage: syncStage({ ...job, slots: next }) });
      setToast({ kind: "delete", text: "Booking removed" });
    }
    setToDelete(null);
  };

  // ---------- Numbers and to-do list ----------
  const active = jobs.filter((j) => j.stage !== "Completed");
  const toSchedule = jobs.filter((j) => j.stage === "Unscheduled").length;
  const running = jobs.filter((j) => j.stage === "Running").length;
  const blocked = active.filter((j) => jobBlockers(j).length > 0).length;
  const late = active.filter((j) => jobDelay(j) > 0).length;

  const todos = useMemo(() => {
    const list = [];
    jobs
      .filter((j) => j.stage !== "Completed")
      .forEach((j) => {
        if (j.stage === "Unscheduled") {
          list.push({
            key: `${j.id}-sch`, jobId: j.id, level: "amber", icon: CalendarClock,
            title: `Schedule ${j.id}`,
            meta: `${j.customer} - ${missingSteps(j).length} steps need a machine`,
          });
        }
        if (j.material !== "Ready") {
          list.push({
            key: `${j.id}-mat`, jobId: j.id, level: "red", icon: Layers,
            title: `Material ${String(j.material).toLowerCase()} for ${j.id}`,
            meta: "Ask Purchase to order it",
          });
        }
        if (j.tooling !== "Ready") {
          list.push({
            key: `${j.id}-tool`, jobId: j.id, level: "red", icon: Wrench,
            title: `Cylinders ${String(j.tooling).toLowerCase()} for ${j.id}`,
            meta: "Check Cylinder and Plates",
          });
        }
        const delay = jobDelay(j);
        if (delay > 0) {
          list.push({
            key: `${j.id}-late`, jobId: j.id, level: "red", icon: Clock,
            title: `${j.id} will finish ${delay} day${delay > 1 ? "s" : ""} late`,
            meta: `Due ${fmtShort(j.due)} - ${j.customer}`,
          });
        }
        (j.slots || []).forEach((s) => {
          const m = machineByName[s.machine];
          if (m && m.status === "Breakdown") {
            list.push({
              key: `${j.id}-${s.id}-down`, jobId: j.id, level: "red", icon: Cog,
              title: `${j.id} is booked on ${s.machine}`,
              meta: "That machine is down. Move the booking.",
            });
          }
        });
      });
    const rank = { red: 0, amber: 1 };
    return list.sort((a, b) => rank[a.level] - rank[b.level]);
  }, [jobs]);

  const shownTodos = todos.slice(0, 8);

  return (
    <div className="pl">
      <PageHeader
        icon={CalendarClock}
        title="Production Planning"
        description="Turn orders into job cards, then give every step a machine and a date."
      >
        <div className="pl-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setShowOrders(true)}>
            <FileSignature size={16} />
            From sales order
          </button>
          <button type="button" className="btn btn-primary" onClick={openNewJob}>
            <Plus size={16} />
            New job card
          </button>
        </div>
      </PageHeader>

      <div className="stats-grid">
        <StatCard icon={CalendarClock} tone="amber" value={toSchedule} label="Jobs To Schedule"
          help="Job cards that do not yet have a machine and a date for every step." />
        <StatCard icon={Factory} tone="blue" value={running} label="Running On Floor"
          help="Jobs released to the shop floor and in production now." />
        <StatCard icon={ShieldAlert} tone="red" value={blocked} label="Blocked Jobs"
          help="Jobs where material or cylinders are not ready. They cannot be released." />
        <StatCard icon={Clock} tone="purple" value={late} label="Late Risk"
          help="Jobs whose planned finish date is after the customer's due date." />
      </div>

      <div className="pl-main">
        <Panel
          title={view === "schedule" ? "Machine schedule" : "Job board"}
          subtitle={
            view === "schedule"
              ? "Each bar is one step of a job on one machine"
              : "Move jobs from left to right as they progress"
          }
          help={
            view === "schedule"
              ? "Rows are machines, columns are days. A striped red bar means the job is booked on a machine that is down. Two jobs cannot share a machine on the same day."
              : "A job can only move to Scheduled when every step has a machine, and only to Running when material and cylinders are ready."
          }
        >
          <div className="pl-toolbar">
            <div className="seg" role="group" aria-label="Change view">
              <button type="button" className={`seg-btn ${view === "schedule" ? "active" : ""}`} onClick={() => setView("schedule")}>
                <CalendarRange size={15} />
                Machine schedule
              </button>
              <button type="button" className={`seg-btn ${view === "board" ? "active" : ""}`} onClick={() => setView("board")}>
                <LayoutGrid size={15} />
                Job board
              </button>
            </div>

            {view === "schedule" && (
              <div className="range-nav">
                <button type="button" className="nav-btn" onClick={() => setRangeStart(addDays(rangeStart, -7))} aria-label="Earlier week">
                  <ChevronLeft size={16} />
                </button>
                <span>
                  {fmtShort(rangeStart)} - {fmtShort(addDays(rangeStart, 13))}
                </span>
                <button type="button" className="nav-btn" onClick={() => setRangeStart(addDays(rangeStart, 7))} aria-label="Later week">
                  <ChevronRight size={16} />
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRangeStart(addDays(todayISO(), -2))}>
                  Today
                </button>
              </div>
            )}
          </div>

          {view === "schedule" ? (
            <Gantt machines={machines} jobs={jobs} rangeStart={rangeStart} span={14} onOpenJob={setOpenId} />
          ) : (
            <JobBoard jobs={jobs} onOpen={setOpenId} onMove={moveJob} />
          )}
        </Panel>

        <Panel
          title="Planner's to-do"
          subtitle={todos.length === 0 ? "Nothing needs action" : `${todos.length} things need action`}
          help="Everything that blocks or delays a job, with the most urgent first. Click an item to open that job."
        >
          {todos.length === 0 ? (
            <p className="pl-empty">All jobs are on track.</p>
          ) : (
            <ul className="todo">
              {shownTodos.map((t) => {
                const Icon = t.icon;
                return (
                  <li key={t.key}>
                    <button type="button" onClick={() => setOpenId(t.jobId)}>
                      <span className={`todo-ico lvl-${t.level}`}>
                        <Icon size={16} />
                      </span>
                      <span className="todo-text">
                        <strong>{t.title}</strong>
                        <small>{t.meta}</small>
                      </span>
                    </button>
                  </li>
                );
              })}
              {todos.length > shownTodos.length && (
                <li className="todo-more">+ {todos.length - shownTodos.length} more</li>
              )}
            </ul>
          )}
        </Panel>
      </div>

      <JobDrawer
        job={openJob}
        onClose={() => setOpenId(null)}
        onEdit={() => openJob && openEditJob(openJob)}
        onDelete={() =>
          openJob && setToDelete({ type: "job", jobId: openJob.id, label: `${openJob.id} (${openJob.product})` })
        }
        onSetField={(field, value) => openJob && setField(openJob.id, field, value)}
        onMove={(dir) => openJob && moveJob(openJob.id, dir)}
        onAddSlot={(process) => openJob && openSlotCreate(openJob.id, process)}
        onEditSlot={(slotId) => openJob && openSlotEdit(openJob.id, slotId)}
        onDeleteSlot={(slotId) =>
          openJob && setToDelete({ type: "slot", jobId: openJob.id, slotId, label: openJob.id })
        }
      />

      <JobFormModal form={jobForm} customerNames={customerNames} onSubmit={saveJob} onClose={() => setJobForm(null)} />
      <SlotFormModal form={slotForm} job={slotJob} onSubmit={saveSlot} onClose={() => setSlotForm(null)} />
      <OrderModal open={showOrders} orders={availableOrders} onSubmit={createFromOrder} onClose={() => setShowOrders(false)} />
      <DeleteModal target={toDelete} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />

      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}