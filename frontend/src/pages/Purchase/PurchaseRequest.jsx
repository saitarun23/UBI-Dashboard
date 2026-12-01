import React, { useMemo, useState } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  Filter,
  Eye,
  Pencil,
  MoreVertical,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Package,
  Factory,
  Wrench,
  ArrowUpRight,
  X,
  Save,
  Boxes,
  Calendar,
  User,
  Tag,
} from "lucide-react";

import "./PurchaseRequest.css";

const initialRequests = [
  {
    id: 1,
    requestNo: "PR-2026-0087",
    material: "PET Film 12 Micron",
    code: "MAT-PET-012",
    category: "Film",
    department: "Production",
    quantity: "2,500",
    unit: "KG",
    stock: "620 KG",
    stockCritical: false,
    requiredBy: "12 Aug 2026",
    requestedBy: "Ravi Kumar",
    priority: "High",
    status: "Pending Approval",
  },
  {
    id: 2,
    requestNo: "PR-2026-0086",
    material: "Solventless Adhesive",
    code: "MAT-ADH-003",
    category: "Adhesive",
    department: "Lamination",
    quantity: "800",
    unit: "KG",
    stock: "180 KG",
    stockCritical: false,
    requiredBy: "10 Aug 2026",
    requestedBy: "Suresh Rao",
    priority: "Urgent",
    status: "Approved",
  },
  {
    id: 3,
    requestNo: "PR-2026-0085",
    material: "Rotogravure Printing Ink - Cyan",
    code: "MAT-INK-004",
    category: "Ink",
    department: "Printing",
    quantity: "350",
    unit: "KG",
    stock: "95 KG",
    stockCritical: true,
    requiredBy: "15 Aug 2026",
    requestedBy: "Arun Kumar",
    priority: "Medium",
    status: "Purchase Order Created",
  },
  {
    id: 4,
    requestNo: "PR-2026-0084",
    material: "Aluminium Foil 9 Micron",
    code: "MAT-ALU-009",
    category: "Foil",
    department: "Production",
    quantity: "1,800",
    unit: "KG",
    stock: "420 KG",
    stockCritical: false,
    requiredBy: "18 Aug 2026",
    requestedBy: "Mahesh",
    priority: "Medium",
    status: "Pending Approval",
  },
  {
    id: 5,
    requestNo: "PR-2026-0083",
    material: "PE Film 50 Micron",
    code: "MAT-PE-050",
    category: "Film",
    department: "Pouch Making",
    quantity: "3,200",
    unit: "KG",
    stock: "1,150 KG",
    stockCritical: false,
    requiredBy: "20 Aug 2026",
    requestedBy: "Prasad",
    priority: "Low",
    status: "Approved",
  },
  {
    id: 6,
    requestNo: "PR-2026-0082",
    material: "Printing Ink - Black",
    code: "MAT-INK-001",
    category: "Ink",
    department: "Printing",
    quantity: "250",
    unit: "KG",
    stock: "30 KG",
    stockCritical: true,
    requiredBy: "09 Aug 2026",
    requestedBy: "Ravi Kumar",
    priority: "Urgent",
    status: "Pending Approval",
  },
  {
    id: 7,
    requestNo: "PR-2026-0081",
    material: "Machine Cleaning Solvent",
    code: "MAT-SOL-002",
    category: "Consumable",
    department: "Maintenance",
    quantity: "120",
    unit: "LTR",
    stock: "85 LTR",
    stockCritical: false,
    requiredBy: "25 Aug 2026",
    requestedBy: "Maintenance Team",
    priority: "Low",
    status: "Rejected",
  },
];

const emptyForm = {
  material: "",
  code: "",
  category: "Film",
  department: "Production",
  quantity: "",
  unit: "KG",
  stock: "",
  requiredBy: "",
  requestedBy: "",
  priority: "Medium",
};

function PurchaseRequest() {
  const [requests, setRequests] = useState(initialRequests);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const text = search.toLowerCase();

      const matchesSearch =
        request.requestNo.toLowerCase().includes(text) ||
        request.material.toLowerCase().includes(text) ||
        request.code.toLowerCase().includes(text) ||
        request.department.toLowerCase().includes(text);

      const matchesStatus = status === "All" || request.status === status;

      const matchesPriority =
        priority === "All" || request.priority === priority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [search, status, priority, requests]);

  const totalRequests = requests.length;

  const pending = requests.filter(
    (item) => item.status === "Pending Approval",
  ).length;

  const approved = requests.filter((item) => item.status === "Approved").length;

  const urgent = requests.filter((item) => item.priority === "Urgent").length;

  const getDepartmentIcon = (department) => {
    if (department === "Production") {
      return <Factory size={15} />;
    }

    if (department === "Maintenance") {
      return <Wrench size={15} />;
    }

    return <Package size={15} />;
  };

  /* =========================================
     ADD MODAL
  ========================================= */

  const openAddModal = () => {
    setForm(emptyForm);
    setFormErrors({});
    setShowAddModal(true);
  };

  const closeAddModal = () => {
    setShowAddModal(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const formatToday = () => {
    const date = new Date();

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "";

    const date = new Date(isoDate);

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const validateForm = () => {
    const errors = {};

    if (!form.material.trim()) errors.material = "Material name is required";
    if (!form.code.trim()) errors.code = "Material code is required";
    if (!form.quantity || Number(form.quantity) <= 0)
      errors.quantity = "Enter a valid quantity";
    if (!form.stock || Number(form.stock) < 0)
      errors.stock = "Enter current stock";
    if (!form.requiredBy) errors.requiredBy = "Required date is needed";
    if (!form.requestedBy.trim())
      errors.requestedBy = "Requested by is required";

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const submitRequest = () => {
    if (!validateForm()) return;

    const nextNumber = 87 + requests.length + 1;

    const stockValue = Number(form.stock);
    const quantityValue = Number(form.quantity);

    const newRequest = {
      id: Date.now(),
      requestNo: `PR-2026-${String(nextNumber).padStart(4, "0")}`,
      material: form.material.trim(),
      code: form.code.trim().toUpperCase(),
      category: form.category,
      department: form.department,
      quantity: quantityValue.toLocaleString("en-IN"),
      unit: form.unit,
      stock: `${stockValue.toLocaleString("en-IN")} ${form.unit}`,
      stockCritical: stockValue < quantityValue * 0.3,
      requiredBy: formatDate(form.requiredBy),
      requestedBy: form.requestedBy.trim(),
      priority: form.priority,
      status: "Pending Approval",
    };

    setRequests((prev) => [newRequest, ...prev]);

    closeAddModal();
  };

  return (
    <div className="purchase-request-page">
      {/* HEADER */}

      <div className="purchase-request-header">
        <div className="purchase-request-title">
          <div className="purchase-request-icon">
            <ClipboardList size={27} />
          </div>

          <div>
            <h1>Purchase Requests</h1>

            <p>Manage material requirements and internal purchase requests</p>
          </div>
        </div>

        <button className="new-request-btn" onClick={openAddModal}>
          <Plus size={18} />
          New Purchase Request
        </button>
      </div>

      {/* STATS */}

      <div className="purchase-request-stats">
        <div className="purchase-stat-card blue">
          <div className="purchase-stat-glow" />
          <div className="purchase-stat-icon">
            <ClipboardList size={21} />
          </div>

          <div className="purchase-stat-body">
            <span>Total Requests</span>
            <strong>{totalRequests}</strong>
            <small>This month</small>
          </div>
        </div>

        <div className="purchase-stat-card orange">
          <div className="purchase-stat-glow" />
          <div className="purchase-stat-icon">
            <Clock size={21} />
          </div>

          <div className="purchase-stat-body">
            <span>Pending Approval</span>
            <strong>{pending}</strong>
            <small>Need review</small>
          </div>
        </div>

        <div className="purchase-stat-card green">
          <div className="purchase-stat-glow" />
          <div className="purchase-stat-icon">
            <CheckCircle size={21} />
          </div>

          <div className="purchase-stat-body">
            <span>Approved</span>
            <strong>{approved}</strong>
            <small>Ready for PO</small>
          </div>
        </div>

        <div className="purchase-stat-card red">
          <div className="purchase-stat-glow" />
          <div className="purchase-stat-icon">
            <AlertTriangle size={21} />
          </div>

          <div className="purchase-stat-body">
            <span>Urgent Requests</span>
            <strong>{urgent}</strong>
            <small>Immediate action</small>
          </div>
        </div>
      </div>

      {/* PROCUREMENT FLOW */}

      <div className="purchase-flow">
        <div className="purchase-flow-header">
          <div>
            <h2>Procurement Flow</h2>
            <p>Track requests from requirement to purchase order</p>
          </div>
        </div>

        <div className="flow-steps">
          <div className="flow-step active">
            <div className="flow-number">01</div>
            <div>
              <strong>Request</strong>
              <span>Material required</span>
            </div>
          </div>

          <div className="flow-line"></div>

          <div className="flow-step">
            <div className="flow-number">02</div>
            <div>
              <strong>Approval</strong>
              <span>Manager review</span>
            </div>
          </div>

          <div className="flow-line"></div>

          <div className="flow-step">
            <div className="flow-number">03</div>
            <div>
              <strong>Purchase Order</strong>
              <span>Order supplier</span>
            </div>
          </div>

          <div className="flow-line"></div>

          <div className="flow-step">
            <div className="flow-number">04</div>
            <div>
              <strong>Receiving</strong>
              <span>Material received</span>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="purchase-request-card">
        <div className="purchase-table-toolbar">
          <div>
            <h2>Material Requirements</h2>

            <p>{filteredRequests.length} requests displayed</p>
          </div>

          <div className="purchase-filters">
            <div className="purchase-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search request or material..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="purchase-select">
              <Filter size={16} />

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Purchase Order Created">PO Created</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <select
              className="priority-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="All">All Priority</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="purchase-table-wrapper">
          <table className="purchase-request-table">
            <thead>
              <tr>
                <th>Request</th>
                <th>Material</th>
                <th>Department</th>
                <th>Required Qty</th>
                <th>Current Stock</th>
                <th>Required By</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.map((request) => (
                <tr
                  key={request.id}
                  className={`pr-row-${request.priority.toLowerCase()}`}
                >
                  <td>
                    <div className="request-number">
                      <strong>{request.requestNo}</strong>

                      <span>{request.requestedBy}</span>
                    </div>
                  </td>

                  <td>
                    <div className="material-cell">
                      <div className="material-icon">
                        <Package size={17} />
                      </div>

                      <div>
                        <strong>{request.material}</strong>

                        <span>{request.code}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="department-cell">
                      <span className="department-icon-chip">
                        {getDepartmentIcon(request.department)}
                      </span>
                      <span>{request.department}</span>
                    </div>
                  </td>

                  <td>
                    <strong className="quantity">{request.quantity}</strong>

                    <span className="quantity-unit">{request.unit}</span>
                  </td>

                  <td>
                    <span
                      className={
                        request.stockCritical
                          ? "stock-critical"
                          : "stock-normal"
                      }
                    >
                      {request.stockCritical && <AlertTriangle size={11} />}
                      {request.stock}
                    </span>
                  </td>

                  <td>
                    <span className="required-date">{request.requiredBy}</span>
                  </td>

                  <td>
                    <span
                      className={`priority ${request.priority.toLowerCase()}`}
                    >
                      {request.priority}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`request-status ${request.status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {request.status === "Pending Approval" && (
                        <Clock size={14} />
                      )}

                      {request.status === "Approved" && (
                        <CheckCircle size={14} />
                      )}

                      {request.status === "Purchase Order Created" && (
                        <ArrowUpRight size={14} />
                      )}

                      {request.status === "Rejected" && <XCircle size={14} />}

                      {request.status}
                    </span>
                  </td>

                  <td>
                    <div className="purchase-row-actions">
                      <button
                        title="View Request"
                        className="purchase-action view"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Edit Request"
                        className="purchase-action edit"
                      >
                        <Pencil size={16} />
                      </button>

                      <button title="More" className="purchase-action more">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRequests.length === 0 && (
            <div className="purchase-empty">
              <ClipboardList size={42} />

              <h3>No purchase requests found</h3>

              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================
          NEW PURCHASE REQUEST MODAL
      ====================================== */}

      {showAddModal && (
        <div className="pr-modal-overlay" onClick={closeAddModal}>
          <div className="pr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pr-modal-header">
              <div>
                <div className="pr-modal-title-icon">
                  <ClipboardList size={21} />
                </div>

                <div>
                  <h2>New Purchase Request</h2>
                  <p>Raise a material requirement for approval</p>
                </div>
              </div>

              <button className="pr-modal-close" onClick={closeAddModal}>
                <X size={19} />
              </button>
            </div>

            <div className="pr-modal-body">
              <div className="pr-form-grid">
                <div className="pr-field full">
                  <label>Material Name *</label>

                  <div className="pr-field-icon-input">
                    <Boxes size={16} />

                    <input
                      type="text"
                      name="material"
                      value={form.material}
                      onChange={handleFormChange}
                      placeholder="e.g. BOPP Film 18 Micron"
                    />
                  </div>

                  {formErrors.material && (
                    <span className="pr-field-error">
                      {formErrors.material}
                    </span>
                  )}
                </div>

                <div className="pr-field">
                  <label>Material Code *</label>

                  <div className="pr-field-icon-input">
                    <Tag size={16} />

                    <input
                      type="text"
                      name="code"
                      value={form.code}
                      onChange={handleFormChange}
                      placeholder="e.g. MAT-BOPP-018"
                    />
                  </div>

                  {formErrors.code && (
                    <span className="pr-field-error">{formErrors.code}</span>
                  )}
                </div>

                <div className="pr-field">
                  <label>Category</label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                  >
                    <option>Film</option>
                    <option>Adhesive</option>
                    <option>Ink</option>
                    <option>Foil</option>
                    <option>Consumable</option>
                    <option>Packaging</option>
                    <option>Spares</option>
                  </select>
                </div>

                <div className="pr-field">
                  <label>Department</label>

                  <select
                    name="department"
                    value={form.department}
                    onChange={handleFormChange}
                  >
                    <option>Production</option>
                    <option>Printing</option>
                    <option>Lamination</option>
                    <option>Pouch Making</option>
                    <option>Maintenance</option>
                    <option>Quality Control</option>
                  </select>
                </div>

                <div className="pr-field">
                  <label>Priority</label>

                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                  >
                    <option>Urgent</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>

                <div className="pr-field">
                  <label>Required Quantity *</label>

                  <div className="pr-input-with-unit">
                    <input
                      type="number"
                      name="quantity"
                      min="0"
                      value={form.quantity}
                      onChange={handleFormChange}
                      placeholder="0"
                    />

                    <select
                      name="unit"
                      value={form.unit}
                      onChange={handleFormChange}
                    >
                      <option>KG</option>
                      <option>LTR</option>
                      <option>NOS</option>
                      <option>ROLL</option>
                      <option>MTR</option>
                    </select>
                  </div>

                  {formErrors.quantity && (
                    <span className="pr-field-error">
                      {formErrors.quantity}
                    </span>
                  )}
                </div>

                <div className="pr-field">
                  <label>Current Stock *</label>

                  <div className="pr-input-with-unit">
                    <input
                      type="number"
                      name="stock"
                      min="0"
                      value={form.stock}
                      onChange={handleFormChange}
                      placeholder="0"
                    />

                    <span className="pr-static-unit">{form.unit}</span>
                  </div>

                  {formErrors.stock && (
                    <span className="pr-field-error">{formErrors.stock}</span>
                  )}
                </div>

                <div className="pr-field">
                  <label>Required By *</label>

                  <div className="pr-field-icon-input">
                    <Calendar size={16} />

                    <input
                      type="date"
                      name="requiredBy"
                      value={form.requiredBy}
                      onChange={handleFormChange}
                    />
                  </div>

                  {formErrors.requiredBy && (
                    <span className="pr-field-error">
                      {formErrors.requiredBy}
                    </span>
                  )}
                </div>

                <div className="pr-field">
                  <label>Requested By *</label>

                  <div className="pr-field-icon-input">
                    <User size={16} />

                    <input
                      type="text"
                      name="requestedBy"
                      value={form.requestedBy}
                      onChange={handleFormChange}
                      placeholder="e.g. Ravi Kumar"
                    />
                  </div>

                  {formErrors.requestedBy && (
                    <span className="pr-field-error">
                      {formErrors.requestedBy}
                    </span>
                  )}
                </div>
              </div>

              <div className="pr-modal-note">
                <AlertTriangle size={14} />
                <span>
                  New requests are created with{" "}
                  <strong>Pending Approval</strong> status and dated{" "}
                  {formatToday()}.
                </span>
              </div>
            </div>

            <div className="pr-modal-footer">
              <button className="pr-cancel-btn" onClick={closeAddModal}>
                Cancel
              </button>

              <button className="pr-submit-btn" onClick={submitRequest}>
                <Save size={16} />
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PurchaseRequest;