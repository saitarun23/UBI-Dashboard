import React, { useMemo, useState } from "react";

import {
  ClipboardCheck,
  Plus,
  Search,
  Filter,
  Eye,
  MoreVertical,
  Clock,
  CheckCircle,
  Hourglass,
  ShieldCheck,
  CalendarDays,
  Factory,
  FileText,
  XCircle,
  ClipboardList,
  X,
  Save,
  Hash,
  User,
  Ruler,
  AlertTriangle,
  PackageCheck,
} from "lucide-react";

import "./QualityControl.css";

/* =========================================
   REFERENCE DATA
========================================= */

const STAGE_MACHINES = {
  Printing: ["RG-01 — Rotogravure", "RG-02 — Rotogravure", "FX-01 — Flexo"],
  Lamination: ["LM-01 — Solventless", "LM-02 — Solvent-based"],
  Slitting: ["SL-02 — Rewinder", "SL-03 — Rewinder"],
  "Pouch Making": ["PM-01 — Bag Maker", "PM-02 — Bag Maker"],
};

const MEASUREMENT_SPECS = [
  { key: "filmThickness", label: "Film Thickness", unit: "µm", standard: "120 ± 5", min: 115, max: 125 },
  { key: "printRegistration", label: "Print Registration", unit: "mm", standard: "≤ 0.20", min: 0, max: 0.2 },
  { key: "sealStrength", label: "Seal Strength", unit: "N/15mm", standard: "≥ 12", min: 12, max: 30 },
  { key: "bondStrength", label: "Bond Strength", unit: "N/15mm", standard: "≥ 3.5", min: 3.5, max: 15 },
  { key: "width", label: "Roll / Pouch Width", unit: "mm", standard: "180 ± 2", min: 178, max: 182 },
  { key: "cof", label: "Coefficient of Friction", unit: "µ", standard: "0.25 – 0.40", min: 0.25, max: 0.4 },
];

const initialInspections = [
  {
    id: 1,
    inspectionNo: "QC-2026-0091",
    productionOrder: "PO-1024",
    customer: "ABC Foods",
    product: "Coffee Stand-up Pouch — 200g Matte",
    stage: "Printing",
    machine: "RG-02 — Rotogravure",
    quantity: 18500,
    unit: "PCS",
    inspector: "Ravi Kumar",
    scheduledDate: "14 Aug 2026",
    scheduledTime: "10:30 AM",
    status: "Pending Inspection",
    result: null,
    defectCount: 0,
    measurements: {},
    remarks: "",
  },
  {
    id: 2,
    inspectionNo: "QC-2026-0090",
    productionOrder: "PO-1025",
    customer: "ITC Manufacturing",
    product: "Industrial Barrier Laminate Roll",
    stage: "Lamination",
    machine: "LM-01 — Solventless",
    quantity: 2450,
    unit: "KG",
    inspector: "Priya Sharma",
    scheduledDate: "14 Aug 2026",
    scheduledTime: "09:15 AM",
    status: "In Inspection",
    result: null,
    defectCount: 0,
    measurements: {},
    remarks: "",
  },
  {
    id: 3,
    inspectionNo: "QC-2026-0089",
    productionOrder: "PO-1026",
    customer: "Fresh Foods",
    product: "Snack Packaging Roll — BOPP/CPP",
    stage: "Slitting",
    machine: "SL-03 — Rewinder",
    quantity: 1820,
    unit: "KG",
    inspector: "Ravi Kumar",
    scheduledDate: "13 Aug 2026",
    scheduledTime: "04:40 PM",
    status: "Approved",
    result: "Approved",
    defectCount: 0,
    measurements: {
      filmThickness: "121", printRegistration: "0.12", sealStrength: "15.2",
      bondStrength: "6.1", width: "180.4", cof: "0.31",
    },
    remarks: "All parameters within tolerance. Cleared for pouch making.",
  },
  {
    id: 4,
    inspectionNo: "QC-2026-0088",
    productionOrder: "PO-1021",
    customer: "Global Foods",
    product: "Retort Stand-up Pouch — 500g",
    stage: "Pouch Making",
    machine: "PM-02 — Bag Maker",
    quantity: 9500,
    unit: "PCS",
    inspector: "Anil Reddy",
    scheduledDate: "13 Aug 2026",
    scheduledTime: "02:10 PM",
    status: "Rejected",
    result: "Rejected",
    defectCount: 3,
    measurements: {
      filmThickness: "119", printRegistration: "0.34", sealStrength: "9.1",
      bondStrength: "2.8", width: "184.1", cof: "0.22",
    },
    remarks: "Seal strength and registration out of tolerance. Batch held for rework.",
  },
  {
    id: 5,
    inspectionNo: "QC-2026-0087",
    productionOrder: "PO-1029",
    customer: "Sunrise Beverages",
    product: "Liquid Sachet Film — 3-ply",
    stage: "Printing",
    machine: "FX-01 — Flexo",
    quantity: 9200,
    unit: "MTR",
    inspector: "Priya Sharma",
    scheduledDate: "13 Aug 2026",
    scheduledTime: "11:05 AM",
    status: "Hold",
    result: "Hold",
    defectCount: 1,
    measurements: {
      filmThickness: "124", printRegistration: "0.22", sealStrength: "13.4",
      bondStrength: "4.0", width: "179.5", cof: "0.29",
    },
    remarks: "Registration marginally above tolerance. Re-check after press adjustment.",
  },
  {
    id: 6,
    inspectionNo: "QC-2026-0086",
    productionOrder: "PO-1018",
    customer: "Metro Retail",
    product: "Frozen Food Pouch",
    stage: "Lamination",
    machine: "LM-02 — Solvent-based",
    quantity: 11200,
    unit: "KG",
    inspector: "Anil Reddy",
    scheduledDate: "12 Aug 2026",
    scheduledTime: "11:20 AM",
    status: "Approved",
    result: "Approved",
    defectCount: 0,
    measurements: {
      filmThickness: "118", printRegistration: "0.10", sealStrength: "14.0",
      bondStrength: "5.4", width: "180.0", cof: "0.33",
    },
    remarks: "Bond strength comfortably above minimum. Approved for slitting.",
  },
];

const emptyInspectionForm = {
  productionOrder: "",
  customer: "",
  product: "",
  stage: "",
  machine: "",
  quantity: "",
  unit: "PCS",
  inspector: "Ravi Kumar",
  scheduledDate: "2026-08-14",
  scheduledTime: "",
};

const emptyResultForm = {
  filmThickness: "",
  printRegistration: "",
  sealStrength: "",
  bondStrength: "",
  width: "",
  cof: "",
  result: "",
  remarks: "",
};

function withinSpec(key, value) {
  if (value === "" || value === null || value === undefined) return null;
  const num = parseFloat(value);
  if (Number.isNaN(num)) return null;
  const spec = MEASUREMENT_SPECS.find((s) => s.key === key);
  return num >= spec.min && num <= spec.max;
}

function QualityControl() {
  const [inspections, setInspections] = useState(initialInspections);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [stage, setStage] = useState("All");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [inspectionForm, setInspectionForm] = useState(emptyInspectionForm);
  const [formErrors, setFormErrors] = useState({});

  const [showResultModal, setShowResultModal] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [resultForm, setResultForm] = useState(emptyResultForm);

  const stages = ["All", ...Object.keys(STAGE_MACHINES)];

  const filteredInspections = useMemo(() => {
    return inspections.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        item.inspectionNo.toLowerCase().includes(searchText) ||
        item.productionOrder.toLowerCase().includes(searchText) ||
        item.customer.toLowerCase().includes(searchText) ||
        item.product.toLowerCase().includes(searchText);

      const matchesStatus = status === "All" || item.status === status;
      const matchesStage = stage === "All" || item.stage === stage;

      return matchesSearch && matchesStatus && matchesStage;
    });
  }, [search, status, stage, inspections]);

  const totalInspections = inspections.length;
  const pendingInspection = inspections.filter((i) => i.status === "Pending Inspection").length;
  const inInspection = inspections.filter((i) => i.status === "In Inspection").length;
  const approved = inspections.filter((i) => i.status === "Approved").length;

  /* =========================================
     CREATE INSPECTION
  ========================================= */

  const openCreateModal = () => {
    setInspectionForm(emptyInspectionForm);
    setFormErrors({});
    setShowCreateModal(true);
  };

  const closeCreateModal = () => setShowCreateModal(false);

  const handleInspectionFormChange = (e) => {
    const { name, value } = e.target;

    setInspectionForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "stage") next.machine = "";
      return next;
    });

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "";
    const date = new Date(isoDate);
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const validateInspectionForm = () => {
    const errors = {};
    if (!inspectionForm.productionOrder.trim()) errors.productionOrder = "Production order is required";
    if (!inspectionForm.product.trim()) errors.product = "Product name is required";
    if (!inspectionForm.stage) errors.stage = "Select a production stage";
    if (!inspectionForm.machine) errors.machine = "Select a machine";
    if (!inspectionForm.quantity || Number(inspectionForm.quantity) <= 0) errors.quantity = "Enter a valid quantity";
    if (!inspectionForm.scheduledTime) errors.scheduledTime = "Scheduled time is needed";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitInspection = () => {
    if (!validateInspectionForm()) return;

    const nextNumber = 91 + inspections.length + 1;

    const newInspection = {
      id: Date.now(),
      inspectionNo: `QC-2026-${String(nextNumber).padStart(4, "0")}`,
      productionOrder: inspectionForm.productionOrder.trim(),
      customer: inspectionForm.customer.trim() || "—",
      product: inspectionForm.product.trim(),
      stage: inspectionForm.stage,
      machine: inspectionForm.machine,
      quantity: Number(inspectionForm.quantity),
      unit: inspectionForm.unit,
      inspector: inspectionForm.inspector,
      scheduledDate: formatDate(inspectionForm.scheduledDate),
      scheduledTime: inspectionForm.scheduledTime,
      status: "Pending Inspection",
      result: null,
      defectCount: 0,
      measurements: {},
      remarks: "",
    };

    setInspections((prev) => [newInspection, ...prev]);
    closeCreateModal();
  };

  /* =========================================
     RECORD / VIEW RESULT
  ========================================= */

  const openResultModal = (inspection, readOnly = false) => {
    setSelectedInspection(inspection);
    setViewOnly(readOnly);

    setResultForm(
      readOnly
        ? { ...inspection.measurements, result: inspection.result, remarks: inspection.remarks }
        : emptyResultForm
    );

    setShowResultModal(true);
  };

  const closeResultModal = () => {
    setShowResultModal(false);
    setSelectedInspection(null);
    setViewOnly(false);
  };

  const handleResultChange = (e) => {
    const { name, value } = e.target;
    setResultForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveResult = () => {
    if (!selectedInspection) return;

    if (!resultForm.result) {
      alert("Please select an inspection result.");
      return;
    }

    const failedCount = MEASUREMENT_SPECS.filter(
      (spec) => withinSpec(spec.key, resultForm[spec.key]) === false
    ).length;

    const updated = inspections.map((item) => {
      if (item.id !== selectedInspection.id) return item;

      return {
        ...item,
        status: resultForm.result,
        result: resultForm.result,
        defectCount: failedCount,
        measurements: MEASUREMENT_SPECS.reduce((acc, spec) => {
          acc[spec.key] = resultForm[spec.key];
          return acc;
        }, {}),
        remarks: resultForm.remarks,
      };
    });

    setInspections(updated);
    alert("Inspection result saved.");
    closeResultModal();
  };

  const startInspection = (inspection) => {
    setInspections((prev) =>
      prev.map((item) =>
        item.id === inspection.id ? { ...item, status: "In Inspection" } : item
      )
    );
  };

  return (
    <div className="quality-control-page">
      {/* =====================================
          HEADER
      ====================================== */}

      <div className="quality-header">
        <div className="quality-title">
          <div className="quality-main-icon">
            <ClipboardCheck size={27} />
          </div>

          <div>
            <h1>Quality Control</h1>
            <p>Inspect production batches across printing, lamination, slitting &amp; pouching</p>
          </div>
        </div>

        <button className="create-inspection-btn" onClick={openCreateModal}>
          <Plus size={18} />
          New Inspection
        </button>
      </div>

      {/* =====================================
          STATISTICS
      ====================================== */}

      <div className="qc-stats">
        <div className="qc-stat-card blue">
          <div className="qc-stat-glow" />
          <div className="qc-stat-icon">
            <ClipboardList size={21} />
          </div>
          <div className="qc-stat-body">
            <span>Total Inspections</span>
            <strong>{totalInspections}</strong>
            <small>14 Aug 2026</small>
          </div>
        </div>

        <div className="qc-stat-card orange">
          <div className="qc-stat-glow" />
          <div className="qc-stat-icon">
            <Clock size={21} />
          </div>
          <div className="qc-stat-body">
            <span>Pending Inspection</span>
            <strong>{pendingInspection}</strong>
            <small>Waiting to be started</small>
          </div>
        </div>

        <div className="qc-stat-card purple">
          <div className="qc-stat-glow" />
          <div className="qc-stat-icon">
            <Hourglass size={21} />
          </div>
          <div className="qc-stat-body">
            <span>In Inspection</span>
            <strong>{inInspection}</strong>
            <small>Being checked now</small>
          </div>
        </div>

        <div className="qc-stat-card green">
          <div className="qc-stat-glow" />
          <div className="qc-stat-icon">
            <ShieldCheck size={21} />
          </div>
          <div className="qc-stat-body">
            <span>Approved</span>
            <strong>{approved}</strong>
            <small>Cleared for next stage</small>
          </div>
        </div>
      </div>

      {/* =====================================
          QC PIPELINE
      ====================================== */}

      <div className="qc-pipeline">
        <div className="qc-pipeline-heading">
          <div>
            <h2>Inspection Pipeline</h2>
            <p>Every batch moves through the same four checkpoints</p>
          </div>
        </div>

        <div className="qc-pipeline-flow">
          <div className="qc-pipeline-step completed">
            <div className="qc-pipeline-number">
              <CheckCircle size={18} />
            </div>
            <div>
              <strong>Stage Complete</strong>
              <span>Batch ready for QC</span>
            </div>
          </div>

          <div className="qc-pipeline-line completed-line"></div>

          <div className="qc-pipeline-step current">
            <div className="qc-pipeline-number">
              <ClipboardCheck size={18} />
            </div>
            <div>
              <strong>QC Inspection</strong>
              <span>Sample drawn &amp; tested</span>
            </div>
          </div>

          <div className="qc-pipeline-line"></div>

          <div className="qc-pipeline-step">
            <div className="qc-pipeline-number">
              <FileText size={18} />
            </div>
            <div>
              <strong>Result Recorded</strong>
              <span>Measurements logged</span>
            </div>
          </div>

          <div className="qc-pipeline-line"></div>

          <div className="qc-pipeline-step">
            <div className="qc-pipeline-number">
              <PackageCheck size={18} />
            </div>
            <div>
              <strong>Cleared for Next Stage</strong>
              <span>Dispatch or handover</span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================
          TABLE
      ====================================== */}

      <div className="qc-table-card">
        <div className="qc-table-toolbar">
          <div>
            <h2>Inspections</h2>
            <p>{filteredInspections.length} inspections displayed</p>
          </div>

          <div className="qc-filters">
            <div className="qc-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search inspection, order or product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="qc-filter-select">
              <Filter size={15} />
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="All">All Status</option>
                <option value="Pending Inspection">Pending Inspection</option>
                <option value="In Inspection">In Inspection</option>
                <option value="Approved">Approved</option>
                <option value="Hold">Hold</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <select className="qc-stage-select" value={stage} onChange={(e) => setStage(e.target.value)}>
              {stages.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Stages" : item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="qc-table-wrapper">
          <table className="quality-control-table">
            <thead>
              <tr>
                <th>Inspection</th>
                <th>Production Order</th>
                <th>Product</th>
                <th>Stage / Machine</th>
                <th>Quantity</th>
                <th>Scheduled</th>
                <th>Defects</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredInspections.map((item) => (
                <tr key={item.id} className={`qc-row-${item.status.toLowerCase().replaceAll(" ", "-")}`}>
                  <td>
                    <div className="qc-number-cell">
                      <div className="qc-document-icon">
                        <FileText size={16} />
                      </div>
                      <div>
                        <strong>{item.inspectionNo}</strong>
                        <span>{item.inspector}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="qc-order-cell">
                      <strong>{item.productionOrder}</strong>
                      <span>{item.customer}</span>
                    </div>
                  </td>

                  <td>
                    <span className="qc-product-cell">{item.product}</span>
                  </td>

                  <td>
                    <div className="qc-stage-cell">
                      <span className={`stage-badge ${item.stage.toLowerCase().replace(" ", "-")}`}>{item.stage}</span>
                      <span className="qc-machine">{item.machine}</span>
                    </div>
                  </td>

                  <td>
                    <strong className="qc-quantity">
                      {item.quantity.toLocaleString()} {item.unit}
                    </strong>
                  </td>

                  <td>
                    <div className="qc-date">
                      <CalendarDays size={14} />
                      <div>
                        <span>{item.scheduledDate}</span>
                        <small>{item.scheduledTime}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className={item.defectCount > 0 ? "defects-found" : "no-defects"}>
                      {item.status === "Pending Inspection" || item.status === "In Inspection" ? "—" : item.defectCount}
                    </span>
                  </td>

                  <td>
                    <span className={`qc-status ${item.status.toLowerCase().replaceAll(" ", "-")}`}>
                      {item.status === "Pending Inspection" && <Clock size={13} />}
                      {item.status === "In Inspection" && <Hourglass size={13} />}
                      {item.status === "Approved" && <CheckCircle size={13} />}
                      {item.status === "Hold" && <AlertTriangle size={13} />}
                      {item.status === "Rejected" && <XCircle size={13} />}
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="qc-actions">
                      {item.status === "Pending Inspection" && (
                        <button className="start-inspection-btn" onClick={() => startInspection(item)}>
                          <Hourglass size={14} />
                          Start
                        </button>
                      )}

                      {item.status === "In Inspection" && (
                        <button className="record-result-btn" onClick={() => openResultModal(item, false)}>
                          <ClipboardCheck size={14} />
                          Record Result
                        </button>
                      )}

                      {(item.status === "Approved" || item.status === "Hold" || item.status === "Rejected") && (
                        <button className="view-result-btn" onClick={() => openResultModal(item, true)}>
                          <Eye size={14} />
                          Report
                        </button>
                      )}

                      <button className="qc-action more" title="More Actions">
                        <MoreVertical size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredInspections.length === 0 && (
            <div className="qc-empty">
              <ClipboardCheck size={42} />
              <h3>No inspections found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================
          CREATE INSPECTION MODAL
      ====================================== */}

      {showCreateModal && (
        <div className="qc-modal-overlay" onClick={closeCreateModal}>
          <div className="qc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="qc-modal-header">
              <div>
                <div className="qc-modal-title-icon">
                  <ClipboardCheck size={21} />
                </div>
                <div>
                  <h2>New Quality Inspection</h2>
                  <p>Schedule an inspection for a production batch</p>
                </div>
              </div>

              <button className="qc-modal-close" onClick={closeCreateModal}>
                <X size={19} />
              </button>
            </div>

            <div className="qc-modal-body">
              <div className="qc-modal-grid">
                <div className="qc-modal-field">
                  <label>Production Order *</label>
                  <div className="qc-icon-input">
                    <Hash size={16} />
                    <input
                      type="text"
                      name="productionOrder"
                      value={inspectionForm.productionOrder}
                      onChange={handleInspectionFormChange}
                      placeholder="e.g. PO-1031"
                    />
                  </div>
                  {formErrors.productionOrder && <span className="qc-error">{formErrors.productionOrder}</span>}
                </div>

                <div className="qc-modal-field">
                  <label>Customer</label>
                  <div className="qc-icon-input">
                    <Factory size={16} />
                    <input
                      type="text"
                      name="customer"
                      value={inspectionForm.customer}
                      onChange={handleInspectionFormChange}
                      placeholder="Customer name"
                    />
                  </div>
                </div>

                <div className="qc-modal-field full">
                  <label>Product *</label>
                  <input
                    type="text"
                    name="product"
                    value={inspectionForm.product}
                    onChange={handleInspectionFormChange}
                    placeholder="e.g. Coffee Stand-up Pouch — 200g Matte"
                  />
                  {formErrors.product && <span className="qc-error">{formErrors.product}</span>}
                </div>

                <div className="qc-modal-field">
                  <label>Production Stage *</label>
                  <select name="stage" value={inspectionForm.stage} onChange={handleInspectionFormChange}>
                    <option value="">Select stage</option>
                    {Object.keys(STAGE_MACHINES).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  {formErrors.stage && <span className="qc-error">{formErrors.stage}</span>}
                </div>

                <div className="qc-modal-field">
                  <label>Machine *</label>
                  <select
                    name="machine"
                    value={inspectionForm.machine}
                    onChange={handleInspectionFormChange}
                    disabled={!inspectionForm.stage}
                  >
                    <option value="">
                      {inspectionForm.stage ? "Select machine" : "Select a stage first"}
                    </option>
                    {(STAGE_MACHINES[inspectionForm.stage] || []).map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  {formErrors.machine && <span className="qc-error">{formErrors.machine}</span>}
                </div>

                <div className="qc-modal-field">
                  <label>Quantity *</label>
                  <div className="qc-input-with-unit">
                    <input
                      type="number"
                      name="quantity"
                      min="0"
                      value={inspectionForm.quantity}
                      onChange={handleInspectionFormChange}
                      placeholder="0"
                    />
                    <select name="unit" value={inspectionForm.unit} onChange={handleInspectionFormChange}>
                      <option>PCS</option>
                      <option>KG</option>
                      <option>MTR</option>
                      <option>ROLL</option>
                    </select>
                  </div>
                  {formErrors.quantity && <span className="qc-error">{formErrors.quantity}</span>}
                </div>

                <div className="qc-modal-field">
                  <label>Inspector</label>
                  <div className="qc-icon-input">
                    <User size={16} />
                    <select name="inspector" value={inspectionForm.inspector} onChange={handleInspectionFormChange}>
                      <option>Ravi Kumar</option>
                      <option>Priya Sharma</option>
                      <option>Anil Reddy</option>
                    </select>
                  </div>
                </div>

                <div className="qc-modal-field">
                  <label>Scheduled Date</label>
                  <div className="qc-icon-input">
                    <CalendarDays size={16} />
                    <input
                      type="date"
                      name="scheduledDate"
                      value={inspectionForm.scheduledDate}
                      onChange={handleInspectionFormChange}
                    />
                  </div>
                </div>

                <div className="qc-modal-field">
                  <label>Scheduled Time *</label>
                  <div className="qc-icon-input">
                    <Clock size={16} />
                    <input
                      type="time"
                      name="scheduledTime"
                      value={inspectionForm.scheduledTime}
                      onChange={handleInspectionFormChange}
                    />
                  </div>
                  {formErrors.scheduledTime && <span className="qc-error">{formErrors.scheduledTime}</span>}
                </div>
              </div>

              <div className="qc-modal-note">
                <ClipboardList size={14} />
                <span>
                  New inspections are created with <strong>Pending Inspection</strong> status.
                  Start the inspection from the table once the sample is drawn.
                </span>
              </div>
            </div>

            <div className="qc-modal-footer">
              <button className="qc-modal-cancel-btn" onClick={closeCreateModal}>Cancel</button>
              <button className="qc-modal-submit-btn" onClick={submitInspection}>
                <Save size={16} />
                Schedule Inspection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          RECORD / VIEW RESULT MODAL
      ====================================== */}

      {showResultModal && selectedInspection && (
        <div className="qc-modal-overlay" onClick={closeResultModal}>
          <div className="qc-modal wide" onClick={(e) => e.stopPropagation()}>
            <div className="qc-modal-header">
              <div>
                <div className="qc-modal-title-icon">
                  <Ruler size={21} />
                </div>
                <div>
                  <h2>{viewOnly ? "Inspection Report" : "Record Inspection Result"}</h2>
                  <p>
                    {selectedInspection.inspectionNo} • {selectedInspection.productionOrder} • {selectedInspection.stage}
                  </p>
                </div>
              </div>

              <button className="qc-modal-close" onClick={closeResultModal}>
                <X size={19} />
              </button>
            </div>

            <div className="qc-batch-summary">
              <div>
                <span>Product</span>
                <strong>{selectedInspection.product}</strong>
              </div>
              <div>
                <span>Machine</span>
                <strong>{selectedInspection.machine}</strong>
              </div>
              <div>
                <span>Quantity</span>
                <strong>
                  {selectedInspection.quantity.toLocaleString()} {selectedInspection.unit}
                </strong>
              </div>
              <div>
                <span>Inspector</span>
                <strong>{selectedInspection.inspector}</strong>
              </div>
            </div>

            <div className="qc-result-form">
              <div className="qc-section-title">
                <ClipboardCheck size={17} />
                <span>Quality Measurements</span>
              </div>

              <div className="qc-measurement-grid">
                {MEASUREMENT_SPECS.map((spec) => {
                  const pass = withinSpec(spec.key, resultForm[spec.key]);
                  return (
                    <div className={`qc-measurement-field ${pass === false ? "out-of-spec" : ""}`} key={spec.key}>
                      <label>{spec.label}</label>
                      <span className="qc-spec-standard">Standard: {spec.standard} {spec.unit}</span>
                      <div className="qc-input-with-unit">
                        <input
                          type="number"
                          step="any"
                          name={spec.key}
                          value={resultForm[spec.key] ?? ""}
                          onChange={handleResultChange}
                          readOnly={viewOnly}
                          placeholder={String(spec.min)}
                        />
                        <span>{spec.unit}</span>
                      </div>
                      {pass === true && <CheckCircle size={15} className="spec-ok-icon" />}
                      {pass === false && <XCircle size={15} className="spec-bad-icon" />}
                    </div>
                  );
                })}
              </div>

              {!viewOnly && (
                <>
                  <div className="qc-section-title result-title">
                    <ShieldCheck size={17} />
                    <span>Inspection Result</span>
                  </div>

                  <div className="qc-result-options">
                    <label className={resultForm.result === "Approved" ? "qc-result-option selected approved" : "qc-result-option"}>
                      <input type="radio" name="result" value="Approved" checked={resultForm.result === "Approved"} onChange={handleResultChange} />
                      <CheckCircle />
                      <div>
                        <strong>Approved</strong>
                        <span>Cleared for next stage</span>
                      </div>
                    </label>

                    <label className={resultForm.result === "Hold" ? "qc-result-option selected hold" : "qc-result-option"}>
                      <input type="radio" name="result" value="Hold" checked={resultForm.result === "Hold"} onChange={handleResultChange} />
                      <AlertTriangle />
                      <div>
                        <strong>Hold</strong>
                        <span>Re-check required</span>
                      </div>
                    </label>

                    <label className={resultForm.result === "Rejected" ? "qc-result-option selected rejected" : "qc-result-option"}>
                      <input type="radio" name="result" value="Rejected" checked={resultForm.result === "Rejected"} onChange={handleResultChange} />
                      <XCircle />
                      <div>
                        <strong>Rejected</strong>
                        <span>Corrective action needed</span>
                      </div>
                    </label>
                  </div>
                </>
              )}

              {viewOnly && (
                <div className={`qc-result-banner ${(resultForm.result || "").toLowerCase()}`}>
                  {resultForm.result === "Approved" && <CheckCircle size={18} />}
                  {resultForm.result === "Hold" && <AlertTriangle size={18} />}
                  {resultForm.result === "Rejected" && <XCircle size={18} />}
                  <span>Result: <strong>{resultForm.result}</strong></span>
                </div>
              )}

              <div className="qc-remarks-field">
                <label>Inspector Remarks</label>
                <textarea
                  name="remarks"
                  value={resultForm.remarks || ""}
                  onChange={handleResultChange}
                  readOnly={viewOnly}
                  rows="4"
                  placeholder="Observations, defects or corrective actions..."
                />
              </div>
            </div>

            <div className="qc-modal-footer">
              <button className="qc-modal-cancel-btn" onClick={closeResultModal}>
                {viewOnly ? "Close" : "Cancel"}
              </button>

              {!viewOnly && (
                <button className="qc-modal-submit-btn" onClick={saveResult}>
                  <Save size={16} />
                  Save Result
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QualityControl;
