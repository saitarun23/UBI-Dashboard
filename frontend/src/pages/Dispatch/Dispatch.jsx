import React, { useMemo, useState } from "react";

import {
  Truck,
  Plus,
  Search,
  Filter,
  Eye,
  MoreVertical,
  Clock,
  CheckCircle,
  PackageCheck,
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
  Phone,
  MapPin,
  Send,
  PackageOpen,
} from "lucide-react";

import "./Dispatch.css";

/* =========================================
   REFERENCE DATA
========================================= */

const initialDispatches = [
  {
    id: 1,
    dispatchNo: "DC-2026-0041",
    productionOrder: "PO-1026",
    customer: "Fresh Foods",
    product: "Snack Packaging Roll — BOPP/CPP",
    quantity: 1820,
    unit: "KG",
    destination: "Guntur, Andhra Pradesh",
    status: "Ready for Dispatch",
    vehicleNumber: "",
    driverName: "",
    driverContact: "",
    invoiceNumber: "",
    lrNumber: "",
    dispatchDate: "",
    dispatchTime: "",
    deliveredDate: "",
    deliveredTime: "",
    receivedBy: "",
    podRemarks: "",
  },
  {
    id: 2,
    dispatchNo: "DC-2026-0040",
    productionOrder: "PO-1018",
    customer: "Metro Retail",
    product: "Frozen Food Pouch",
    quantity: 11200,
    unit: "KG",
    destination: "Vijayawada, Andhra Pradesh",
    status: "In Transit",
    vehicleNumber: "AP16TG5521",
    driverName: "K. Suresh",
    driverContact: "+91 90000 11223",
    invoiceNumber: "INV-2026-0512",
    lrNumber: "LR-88231",
    dispatchDate: "14 Aug 2026",
    dispatchTime: "07:20 AM",
    deliveredDate: "",
    deliveredTime: "",
    receivedBy: "",
    podRemarks: "",
  },
  {
    id: 3,
    dispatchNo: "DC-2026-0039",
    productionOrder: "PO-1015",
    customer: "ABC Foods",
    product: "Coffee Stand-up Pouch — 200g Matte",
    quantity: 15000,
    unit: "PCS",
    destination: "Hyderabad, Telangana",
    status: "Delivered",
    vehicleNumber: "AP39CD2184",
    driverName: "M. Ramesh",
    driverContact: "+91 90000 44556",
    invoiceNumber: "INV-2026-0498",
    lrNumber: "LR-88117",
    dispatchDate: "12 Aug 2026",
    dispatchTime: "09:10 AM",
    deliveredDate: "13 Aug 2026",
    deliveredTime: "06:45 PM",
    receivedBy: "Store Incharge — ABC Foods",
    podRemarks: "Received in good condition, no damage or shortage.",
  },
  {
    id: 4,
    dispatchNo: "DC-2026-0038",
    productionOrder: "PO-1011",
    customer: "ITC Manufacturing",
    product: "Industrial Barrier Laminate Roll",
    quantity: 2450,
    unit: "KG",
    destination: "Chennai, Tamil Nadu",
    status: "Delivered",
    vehicleNumber: "TN09EF7743",
    driverName: "S. Velu",
    driverContact: "+91 90000 77889",
    invoiceNumber: "INV-2026-0481",
    lrNumber: "LR-87990",
    dispatchDate: "10 Aug 2026",
    dispatchTime: "05:50 AM",
    deliveredDate: "11 Aug 2026",
    deliveredTime: "02:15 PM",
    receivedBy: "Warehouse Manager — ITC",
    podRemarks: "One roll had minor edge damage, noted on gate pass copy.",
  },
  {
    id: 5,
    dispatchNo: "DC-2026-0037",
    productionOrder: "PO-1021",
    customer: "Global Foods",
    product: "Retort Stand-up Pouch — 500g",
    quantity: 9500,
    unit: "PCS",
    destination: "Bengaluru, Karnataka",
    status: "Ready for Dispatch",
    vehicleNumber: "",
    driverName: "",
    driverContact: "",
    invoiceNumber: "",
    lrNumber: "",
    dispatchDate: "",
    dispatchTime: "",
    deliveredDate: "",
    deliveredTime: "",
    receivedBy: "",
    podRemarks: "",
  },
  {
    id: 6,
    dispatchNo: "DC-2026-0036",
    productionOrder: "PO-1029",
    customer: "Sunrise Beverages",
    product: "Liquid Sachet Film — 3-ply",
    quantity: 9200,
    unit: "MTR",
    destination: "Vizianagaram, Andhra Pradesh",
    status: "In Transit",
    vehicleNumber: "AP33BC9087",
    driverName: "P. Nagesh",
    driverContact: "+91 90000 33221",
    invoiceNumber: "INV-2026-0505",
    lrNumber: "LR-88180",
    dispatchDate: "13 Aug 2026",
    dispatchTime: "08:40 PM",
    deliveredDate: "",
    deliveredTime: "",
    receivedBy: "",
    podRemarks: "",
  },
];

const emptyDispatchForm = {
  productionOrder: "",
  customer: "",
  product: "",
  quantity: "",
  unit: "PCS",
  destination: "",
};

const emptyLoadForm = {
  vehicleNumber: "",
  driverName: "",
  driverContact: "",
  invoiceNumber: "",
  lrNumber: "",
  dispatchDate: "2026-08-14",
  dispatchTime: "",
};

const emptyDeliveryForm = {
  deliveredDate: "2026-08-14",
  deliveredTime: "",
  receivedBy: "",
  podRemarks: "",
};

function Dispatch() {
  const [dispatches, setDispatches] = useState(initialDispatches);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [dispatchForm, setDispatchForm] = useState(emptyDispatchForm);
  const [formErrors, setFormErrors] = useState({});

  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedDispatch, setSelectedDispatch] = useState(null);
  const [loadForm, setLoadForm] = useState(emptyLoadForm);
  const [deliveryForm, setDeliveryForm] = useState(emptyDeliveryForm);
  const [loadFormErrors, setLoadFormErrors] = useState({});
  const [deliveryFormErrors, setDeliveryFormErrors] = useState({});

  const filteredDispatches = useMemo(() => {
    return dispatches.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        item.dispatchNo.toLowerCase().includes(searchText) ||
        item.productionOrder.toLowerCase().includes(searchText) ||
        item.customer.toLowerCase().includes(searchText) ||
        item.product.toLowerCase().includes(searchText);

      const matchesStatus = status === "All" || item.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [search, status, dispatches]);

  const totalDispatches = dispatches.length;
  const readyForDispatch = dispatches.filter((d) => d.status === "Ready for Dispatch").length;
  const inTransit = dispatches.filter((d) => d.status === "In Transit").length;
  const delivered = dispatches.filter((d) => d.status === "Delivered").length;

  /* =========================================
     CREATE DISPATCH ENTRY
  ========================================= */

  const openCreateModal = () => {
    setDispatchForm(emptyDispatchForm);
    setFormErrors({});
    setShowCreateModal(true);
  };

  const closeCreateModal = () => setShowCreateModal(false);

  const handleDispatchFormChange = (e) => {
    const { name, value } = e.target;
    setDispatchForm((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validateDispatchForm = () => {
    const errors = {};
    if (!dispatchForm.productionOrder.trim()) errors.productionOrder = "Production order is required";
    if (!dispatchForm.customer.trim()) errors.customer = "Customer is required";
    if (!dispatchForm.product.trim()) errors.product = "Product name is required";
    if (!dispatchForm.quantity || Number(dispatchForm.quantity) <= 0) errors.quantity = "Enter a valid quantity";
    if (!dispatchForm.destination.trim()) errors.destination = "Destination is required";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitDispatchEntry = () => {
    if (!validateDispatchForm()) return;

    const nextNumber = 41 + dispatches.length + 1;

    const newDispatch = {
      id: Date.now(),
      dispatchNo: `DC-2026-${String(nextNumber).padStart(4, "0")}`,
      productionOrder: dispatchForm.productionOrder.trim(),
      customer: dispatchForm.customer.trim(),
      product: dispatchForm.product.trim(),
      quantity: Number(dispatchForm.quantity),
      unit: dispatchForm.unit,
      destination: dispatchForm.destination.trim(),
      status: "Ready for Dispatch",
      vehicleNumber: "",
      driverName: "",
      driverContact: "",
      invoiceNumber: "",
      lrNumber: "",
      dispatchDate: "",
      dispatchTime: "",
      deliveredDate: "",
      deliveredTime: "",
      receivedBy: "",
      podRemarks: "",
    };

    setDispatches((prev) => [newDispatch, ...prev]);
    closeCreateModal();
  };

  /* =========================================
     LOAD & DISPATCH / CONFIRM DELIVERY / VIEW
  ========================================= */

  const openActionModal = (dispatch) => {
    setSelectedDispatch(dispatch);

    setLoadForm({
      vehicleNumber: dispatch.vehicleNumber || "",
      driverName: dispatch.driverName || "",
      driverContact: dispatch.driverContact || "",
      invoiceNumber: dispatch.invoiceNumber || "",
      lrNumber: dispatch.lrNumber || "",
      dispatchDate: dispatch.status === "Ready for Dispatch" ? "2026-08-14" : dispatch.dispatchDate,
      dispatchTime: dispatch.dispatchTime || "",
    });

    setDeliveryForm({
      deliveredDate: dispatch.deliveredDate || "2026-08-14",
      deliveredTime: dispatch.deliveredTime || "",
      receivedBy: dispatch.receivedBy || "",
      podRemarks: dispatch.podRemarks || "",
    });

    setLoadFormErrors({});
    setDeliveryFormErrors({});
    setShowActionModal(true);
  };

  const closeActionModal = () => {
    setShowActionModal(false);
    setSelectedDispatch(null);
  };

  const handleLoadFormChange = (e) => {
    const { name, value } = e.target;
    setLoadForm((prev) => ({ ...prev, [name]: value }));
    if (loadFormErrors[name]) setLoadFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleDeliveryFormChange = (e) => {
    const { name, value } = e.target;
    setDeliveryForm((prev) => ({ ...prev, [name]: value }));
    if (deliveryFormErrors[name]) setDeliveryFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "";
    const date = new Date(isoDate);
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const validateLoadForm = () => {
    const errors = {};
    if (!loadForm.vehicleNumber.trim()) errors.vehicleNumber = "Vehicle number is required";
    if (!loadForm.driverName.trim()) errors.driverName = "Driver name is required";
    if (!loadForm.driverContact.trim()) errors.driverContact = "Driver contact is required";
    if (!loadForm.invoiceNumber.trim()) errors.invoiceNumber = "Invoice number is required";
    if (!loadForm.lrNumber.trim()) errors.lrNumber = "LR / gate pass number is required";
    if (!loadForm.dispatchTime) errors.dispatchTime = "Dispatch time is required";

    setLoadFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateDeliveryForm = () => {
    const errors = {};
    if (!deliveryForm.deliveredTime) errors.deliveredTime = "Delivery time is required";
    if (!deliveryForm.receivedBy.trim()) errors.receivedBy = "Received-by name is required";

    setDeliveryFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const confirmDispatch = () => {
    if (!selectedDispatch) return;
    if (!validateLoadForm()) return;

    const updated = dispatches.map((item) => {
      if (item.id !== selectedDispatch.id) return item;

      return {
        ...item,
        status: "In Transit",
        vehicleNumber: loadForm.vehicleNumber.trim(),
        driverName: loadForm.driverName.trim(),
        driverContact: loadForm.driverContact.trim(),
        invoiceNumber: loadForm.invoiceNumber.trim(),
        lrNumber: loadForm.lrNumber.trim(),
        dispatchDate: formatDate(loadForm.dispatchDate),
        dispatchTime: loadForm.dispatchTime,
      };
    });

    setDispatches(updated);
    alert("Dispatch confirmed. Shipment marked In Transit.");
    closeActionModal();
  };

  const confirmDelivery = () => {
    if (!selectedDispatch) return;
    if (!validateDeliveryForm()) return;

    const updated = dispatches.map((item) => {
      if (item.id !== selectedDispatch.id) return item;

      return {
        ...item,
        status: "Delivered",
        deliveredDate: formatDate(deliveryForm.deliveredDate),
        deliveredTime: deliveryForm.deliveredTime,
        receivedBy: deliveryForm.receivedBy.trim(),
        podRemarks: deliveryForm.podRemarks.trim(),
      };
    });

    setDispatches(updated);
    alert("Delivery confirmed. Proof of delivery recorded.");
    closeActionModal();
  };

  return (
    <div className="dispatch-page">
      {/* =====================================
          HEADER
      ====================================== */}

      <div className="dispatch-header">
        <div className="dispatch-title">
          <div className="dispatch-main-icon">
            <Truck size={27} />
          </div>

          <div>
            <h1>Dispatch</h1>
            <p>Hand over QC-cleared batches to transport and track delivery</p>
          </div>
        </div>

        <button className="create-dispatch-btn" onClick={openCreateModal}>
          <Plus size={18} />
          New Dispatch Entry
        </button>
      </div>

      {/* =====================================
          STATISTICS
      ====================================== */}

      <div className="dc-stats">
        <div className="dc-stat-card blue">
          <div className="dc-stat-glow" />
          <div className="dc-stat-icon">
            <ClipboardList size={21} />
          </div>
          <div className="dc-stat-body">
            <span>Total Dispatches</span>
            <strong>{totalDispatches}</strong>
            <small>August 2026</small>
          </div>
        </div>

        <div className="dc-stat-card orange">
          <div className="dc-stat-glow" />
          <div className="dc-stat-icon">
            <Clock size={21} />
          </div>
          <div className="dc-stat-body">
            <span>Ready for Dispatch</span>
            <strong>{readyForDispatch}</strong>
            <small>Awaiting loading</small>
          </div>
        </div>

        <div className="dc-stat-card purple">
          <div className="dc-stat-glow" />
          <div className="dc-stat-icon">
            <Truck size={21} />
          </div>
          <div className="dc-stat-body">
            <span>In Transit</span>
            <strong>{inTransit}</strong>
            <small>On the road to customer</small>
          </div>
        </div>

        <div className="dc-stat-card green">
          <div className="dc-stat-glow" />
          <div className="dc-stat-icon">
            <PackageCheck size={21} />
          </div>
          <div className="dc-stat-body">
            <span>Delivered</span>
            <strong>{delivered}</strong>
            <small>Proof of delivery on file</small>
          </div>
        </div>
      </div>

      {/* =====================================
          DISPATCH PIPELINE
      ====================================== */}

      <div className="dc-pipeline">
        <div className="dc-pipeline-heading">
          <div>
            <h2>Dispatch Pipeline</h2>
            <p>From QC clearance to proof of delivery</p>
          </div>
        </div>

        <div className="dc-pipeline-flow">
          <div className="dc-pipeline-step completed">
            <div className="dc-pipeline-number">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>QC Cleared</strong>
              <span>Approved for dispatch</span>
            </div>
          </div>

          <div className="dc-pipeline-line completed-line"></div>

          <div className="dc-pipeline-step current">
            <div className="dc-pipeline-number">
              <PackageOpen size={18} />
            </div>
            <div>
              <strong>Loading &amp; Invoicing</strong>
              <span>Vehicle, invoice &amp; LR</span>
            </div>
          </div>

          <div className="dc-pipeline-line"></div>

          <div className="dc-pipeline-step">
            <div className="dc-pipeline-number">
              <Truck size={18} />
            </div>
            <div>
              <strong>In Transit</strong>
              <span>Shipment on the road</span>
            </div>
          </div>

          <div className="dc-pipeline-line"></div>

          <div className="dc-pipeline-step">
            <div className="dc-pipeline-number">
              <PackageCheck size={18} />
            </div>
            <div>
              <strong>Delivered</strong>
              <span>POD confirmed with customer</span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================
          TABLE
      ====================================== */}

      <div className="dc-table-card">
        <div className="dc-table-toolbar">
          <div>
            <h2>Dispatches</h2>
            <p>{filteredDispatches.length} shipments displayed</p>
          </div>

          <div className="dc-filters">
            <div className="dc-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search dispatch, order or customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="dc-filter-select">
              <Filter size={15} />
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="All">All Status</option>
                <option value="Ready for Dispatch">Ready for Dispatch</option>
                <option value="In Transit">In Transit</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          </div>
        </div>

        <div className="dc-table-wrapper">
          <table className="dispatch-table">
            <thead>
              <tr>
                <th>Dispatch</th>
                <th>Production Order</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Destination</th>
                <th>Vehicle</th>
                <th>Dispatch Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredDispatches.map((item) => (
                <tr key={item.id} className={`dc-row-${item.status.toLowerCase().replaceAll(" ", "-")}`}>
                  <td>
                    <div className="dc-number-cell">
                      <div className="dc-document-icon">
                        <FileText size={16} />
                      </div>
                      <div>
                        <strong>{item.dispatchNo}</strong>
                        <span>{item.invoiceNumber || "Invoice pending"}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="dc-order-cell">
                      <strong>{item.productionOrder}</strong>
                      <span>{item.customer}</span>
                    </div>
                  </td>

                  <td>
                    <span className="dc-product-cell">{item.product}</span>
                  </td>

                  <td>
                    <strong className="dc-quantity">
                      {item.quantity.toLocaleString()} {item.unit}
                    </strong>
                  </td>

                  <td>
                    <div className="dc-destination">
                      <MapPin size={13} />
                      <span>{item.destination}</span>
                    </div>
                  </td>

                  <td>
                    {item.vehicleNumber ? (
                      <div className="dc-vehicle-cell">
                        <strong>{item.vehicleNumber}</strong>
                        <span>{item.driverName}</span>
                      </div>
                    ) : (
                      <span className="dc-not-assigned">Not assigned</span>
                    )}
                  </td>

                  <td>
                    {item.dispatchDate ? (
                      <div className="dc-date">
                        <CalendarDays size={14} />
                        <div>
                          <span>{item.dispatchDate}</span>
                          <small>{item.dispatchTime}</small>
                        </div>
                      </div>
                    ) : (
                      <span className="dc-not-assigned">Pending</span>
                    )}
                  </td>

                  <td>
                    <span className={`dc-status ${item.status.toLowerCase().replaceAll(" ", "-")}`}>
                      {item.status === "Ready for Dispatch" && <Clock size={13} />}
                      {item.status === "In Transit" && <Truck size={13} />}
                      {item.status === "Delivered" && <CheckCircle size={13} />}
                      {item.status}
                    </span>
                  </td>

                  <td>
                    <div className="dc-actions">
                      {item.status === "Ready for Dispatch" && (
                        <button className="dispatch-now-btn" onClick={() => openActionModal(item)}>
                          <Send size={14} />
                          Dispatch
                        </button>
                      )}

                      {item.status === "In Transit" && (
                        <button className="confirm-delivery-btn" onClick={() => openActionModal(item)}>
                          <PackageCheck size={14} />
                          Confirm Delivery
                        </button>
                      )}

                      {item.status === "Delivered" && (
                        <button className="view-pod-btn" onClick={() => openActionModal(item)}>
                          <Eye size={14} />
                          View POD
                        </button>
                      )}

                      <button className="dc-action more" title="More Actions">
                        <MoreVertical size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredDispatches.length === 0 && (
            <div className="dc-empty">
              <Truck size={42} />
              <h3>No dispatches found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================
          CREATE DISPATCH ENTRY MODAL
      ====================================== */}

      {showCreateModal && (
        <div className="dc-modal-overlay" onClick={closeCreateModal}>
          <div className="dc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dc-modal-header">
              <div>
                <div className="dc-modal-title-icon">
                  <Truck size={21} />
                </div>
                <div>
                  <h2>New Dispatch Entry</h2>
                  <p>Add a QC-cleared batch to the dispatch queue</p>
                </div>
              </div>

              <button className="dc-modal-close" onClick={closeCreateModal}>
                <X size={19} />
              </button>
            </div>

            <div className="dc-modal-body">
              <div className="dc-modal-grid">
                <div className="dc-modal-field">
                  <label>Production Order *</label>
                  <div className="dc-icon-input">
                    <Hash size={16} />
                    <input
                      type="text"
                      name="productionOrder"
                      value={dispatchForm.productionOrder}
                      onChange={handleDispatchFormChange}
                      placeholder="e.g. PO-1026"
                    />
                  </div>
                  {formErrors.productionOrder && <span className="dc-error">{formErrors.productionOrder}</span>}
                </div>

                <div className="dc-modal-field">
                  <label>Customer *</label>
                  <div className="dc-icon-input">
                    <Factory size={16} />
                    <input
                      type="text"
                      name="customer"
                      value={dispatchForm.customer}
                      onChange={handleDispatchFormChange}
                      placeholder="Customer name"
                    />
                  </div>
                  {formErrors.customer && <span className="dc-error">{formErrors.customer}</span>}
                </div>

                <div className="dc-modal-field full">
                  <label>Product *</label>
                  <input
                    type="text"
                    name="product"
                    value={dispatchForm.product}
                    onChange={handleDispatchFormChange}
                    placeholder="e.g. Snack Packaging Roll — BOPP/CPP"
                  />
                  {formErrors.product && <span className="dc-error">{formErrors.product}</span>}
                </div>

                <div className="dc-modal-field">
                  <label>Quantity *</label>
                  <div className="dc-input-with-unit">
                    <input
                      type="number"
                      name="quantity"
                      min="0"
                      value={dispatchForm.quantity}
                      onChange={handleDispatchFormChange}
                      placeholder="0"
                    />
                    <select name="unit" value={dispatchForm.unit} onChange={handleDispatchFormChange}>
                      <option>PCS</option>
                      <option>KG</option>
                      <option>MTR</option>
                      <option>ROLL</option>
                    </select>
                  </div>
                  {formErrors.quantity && <span className="dc-error">{formErrors.quantity}</span>}
                </div>

                <div className="dc-modal-field">
                  <label>Destination *</label>
                  <div className="dc-icon-input">
                    <MapPin size={16} />
                    <input
                      type="text"
                      name="destination"
                      value={dispatchForm.destination}
                      onChange={handleDispatchFormChange}
                      placeholder="City, State"
                    />
                  </div>
                  {formErrors.destination && <span className="dc-error">{formErrors.destination}</span>}
                </div>
              </div>

              <div className="dc-modal-note">
                <ClipboardList size={14} />
                <span>
                  New entries are added with <strong>Ready for Dispatch</strong> status.
                  Load the vehicle and confirm dispatch from the table once transport is arranged.
                </span>
              </div>
            </div>

            <div className="dc-modal-footer">
              <button className="dc-modal-cancel-btn" onClick={closeCreateModal}>Cancel</button>
              <button className="dc-modal-submit-btn" onClick={submitDispatchEntry}>
                <Save size={16} />
                Add to Dispatch Queue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          DISPATCH ACTION MODAL
          (Load & Dispatch → Confirm Delivery → View POD)
      ====================================== */}

      {showActionModal && selectedDispatch && (
        <div className="dc-modal-overlay" onClick={closeActionModal}>
          <div className="dc-modal wide" onClick={(e) => e.stopPropagation()}>
            <div className="dc-modal-header">
              <div>
                <div className="dc-modal-title-icon">
                  <Truck size={21} />
                </div>
                <div>
                  <h2>
                    {selectedDispatch.status === "Ready for Dispatch" && "Load & Dispatch Shipment"}
                    {selectedDispatch.status === "In Transit" && "Confirm Delivery"}
                    {selectedDispatch.status === "Delivered" && "Proof of Delivery"}
                  </h2>
                  <p>
                    {selectedDispatch.dispatchNo} • {selectedDispatch.productionOrder} • {selectedDispatch.customer}
                  </p>
                </div>
              </div>

              <button className="dc-modal-close" onClick={closeActionModal}>
                <X size={19} />
              </button>
            </div>

            <div className="dc-batch-summary">
              <div>
                <span>Product</span>
                <strong>{selectedDispatch.product}</strong>
              </div>
              <div>
                <span>Quantity</span>
                <strong>
                  {selectedDispatch.quantity.toLocaleString()} {selectedDispatch.unit}
                </strong>
              </div>
              <div>
                <span>Destination</span>
                <strong>{selectedDispatch.destination}</strong>
              </div>
              <div>
                <span>Customer</span>
                <strong>{selectedDispatch.customer}</strong>
              </div>
            </div>

            {/* LOAD & DISPATCH FORM */}

            {selectedDispatch.status === "Ready for Dispatch" && (
              <div className="dc-action-form">
                <div className="dc-section-title">
                  <PackageOpen size={17} />
                  <span>Vehicle &amp; Invoice Details</span>
                </div>

                <div className="dc-action-grid">
                  <div className="dc-modal-field">
                    <label>Vehicle Number *</label>
                    <input
                      type="text"
                      name="vehicleNumber"
                      value={loadForm.vehicleNumber}
                      onChange={handleLoadFormChange}
                      placeholder="e.g. AP39CD2184"
                    />
                    {loadFormErrors.vehicleNumber && <span className="dc-error">{loadFormErrors.vehicleNumber}</span>}
                  </div>

                  <div className="dc-modal-field">
                    <label>Driver Name *</label>
                    <div className="dc-icon-input">
                      <User size={16} />
                      <input
                        type="text"
                        name="driverName"
                        value={loadForm.driverName}
                        onChange={handleLoadFormChange}
                        placeholder="Driver name"
                      />
                    </div>
                    {loadFormErrors.driverName && <span className="dc-error">{loadFormErrors.driverName}</span>}
                  </div>

                  <div className="dc-modal-field">
                    <label>Driver Contact *</label>
                    <div className="dc-icon-input">
                      <Phone size={16} />
                      <input
                        type="text"
                        name="driverContact"
                        value={loadForm.driverContact}
                        onChange={handleLoadFormChange}
                        placeholder="+91 90000 00000"
                      />
                    </div>
                    {loadFormErrors.driverContact && <span className="dc-error">{loadFormErrors.driverContact}</span>}
                  </div>

                  <div className="dc-modal-field">
                    <label>Invoice Number *</label>
                    <div className="dc-icon-input">
                      <FileText size={16} />
                      <input
                        type="text"
                        name="invoiceNumber"
                        value={loadForm.invoiceNumber}
                        onChange={handleLoadFormChange}
                        placeholder="e.g. INV-2026-0513"
                      />
                    </div>
                    {loadFormErrors.invoiceNumber && <span className="dc-error">{loadFormErrors.invoiceNumber}</span>}
                  </div>

                  <div className="dc-modal-field">
                    <label>LR / Gate Pass Number *</label>
                    <div className="dc-icon-input">
                      <Hash size={16} />
                      <input
                        type="text"
                        name="lrNumber"
                        value={loadForm.lrNumber}
                        onChange={handleLoadFormChange}
                        placeholder="e.g. LR-88245"
                      />
                    </div>
                    {loadFormErrors.lrNumber && <span className="dc-error">{loadFormErrors.lrNumber}</span>}
                  </div>

                  <div className="dc-modal-field">
                    <label>Dispatch Date</label>
                    <div className="dc-icon-input">
                      <CalendarDays size={16} />
                      <input
                        type="date"
                        name="dispatchDate"
                        value={loadForm.dispatchDate}
                        onChange={handleLoadFormChange}
                      />
                    </div>
                  </div>

                  <div className="dc-modal-field">
                    <label>Dispatch Time *</label>
                    <div className="dc-icon-input">
                      <Clock size={16} />
                      <input
                        type="time"
                        name="dispatchTime"
                        value={loadForm.dispatchTime}
                        onChange={handleLoadFormChange}
                      />
                    </div>
                    {loadFormErrors.dispatchTime && <span className="dc-error">{loadFormErrors.dispatchTime}</span>}
                  </div>
                </div>
              </div>
            )}

            {/* CONFIRM DELIVERY FORM */}

            {selectedDispatch.status === "In Transit" && (
              <div className="dc-action-form">
                <div className="dc-section-title">
                  <Truck size={17} />
                  <span>Shipment in Transit</span>
                </div>

                <div className="dc-transit-summary">
                  <div>
                    <span>Vehicle</span>
                    <strong>{selectedDispatch.vehicleNumber}</strong>
                  </div>
                  <div>
                    <span>Driver</span>
                    <strong>{selectedDispatch.driverName} · {selectedDispatch.driverContact}</strong>
                  </div>
                  <div>
                    <span>Invoice / LR</span>
                    <strong>{selectedDispatch.invoiceNumber} / {selectedDispatch.lrNumber}</strong>
                  </div>
                  <div>
                    <span>Dispatched</span>
                    <strong>{selectedDispatch.dispatchDate} · {selectedDispatch.dispatchTime}</strong>
                  </div>
                </div>

                <div className="dc-section-title result-title">
                  <PackageCheck size={17} />
                  <span>Proof of Delivery</span>
                </div>

                <div className="dc-action-grid">
                  <div className="dc-modal-field">
                    <label>Delivered Date</label>
                    <div className="dc-icon-input">
                      <CalendarDays size={16} />
                      <input
                        type="date"
                        name="deliveredDate"
                        value={deliveryForm.deliveredDate}
                        onChange={handleDeliveryFormChange}
                      />
                    </div>
                  </div>

                  <div className="dc-modal-field">
                    <label>Delivered Time *</label>
                    <div className="dc-icon-input">
                      <Clock size={16} />
                      <input
                        type="time"
                        name="deliveredTime"
                        value={deliveryForm.deliveredTime}
                        onChange={handleDeliveryFormChange}
                      />
                    </div>
                    {deliveryFormErrors.deliveredTime && <span className="dc-error">{deliveryFormErrors.deliveredTime}</span>}
                  </div>

                  <div className="dc-modal-field full">
                    <label>Received By *</label>
                    <div className="dc-icon-input">
                      <User size={16} />
                      <input
                        type="text"
                        name="receivedBy"
                        value={deliveryForm.receivedBy}
                        onChange={handleDeliveryFormChange}
                        placeholder="Name / designation at customer site"
                      />
                    </div>
                    {deliveryFormErrors.receivedBy && <span className="dc-error">{deliveryFormErrors.receivedBy}</span>}
                  </div>

                  <div className="dc-modal-field full">
                    <label>Delivery Remarks</label>
                    <textarea
                      name="podRemarks"
                      value={deliveryForm.podRemarks}
                      onChange={handleDeliveryFormChange}
                      rows="3"
                      placeholder="Condition on arrival, shortages, damage, etc."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* VIEW POD (READ ONLY) */}

            {selectedDispatch.status === "Delivered" && (
              <div className="dc-action-form">
                <div className="dc-result-banner delivered">
                  <CheckCircle size={18} />
                  <span>Delivered on <strong>{selectedDispatch.deliveredDate} · {selectedDispatch.deliveredTime}</strong></span>
                </div>

                <div className="dc-section-title">
                  <PackageOpen size={17} />
                  <span>Dispatch Details</span>
                </div>

                <div className="dc-transit-summary">
                  <div>
                    <span>Vehicle</span>
                    <strong>{selectedDispatch.vehicleNumber}</strong>
                  </div>
                  <div>
                    <span>Driver</span>
                    <strong>{selectedDispatch.driverName} · {selectedDispatch.driverContact}</strong>
                  </div>
                  <div>
                    <span>Invoice / LR</span>
                    <strong>{selectedDispatch.invoiceNumber} / {selectedDispatch.lrNumber}</strong>
                  </div>
                  <div>
                    <span>Dispatched</span>
                    <strong>{selectedDispatch.dispatchDate} · {selectedDispatch.dispatchTime}</strong>
                  </div>
                </div>

                <div className="dc-section-title result-title">
                  <PackageCheck size={17} />
                  <span>Proof of Delivery</span>
                </div>

                <div className="dc-transit-summary">
                  <div>
                    <span>Received By</span>
                    <strong>{selectedDispatch.receivedBy}</strong>
                  </div>
                  <div className="full-span">
                    <span>Remarks</span>
                    <strong>{selectedDispatch.podRemarks || "No remarks recorded."}</strong>
                  </div>
                </div>
              </div>
            )}

            <div className="dc-modal-footer">
              <button className="dc-modal-cancel-btn" onClick={closeActionModal}>
                {selectedDispatch.status === "Delivered" ? "Close" : "Cancel"}
              </button>

              {selectedDispatch.status === "Ready for Dispatch" && (
                <button className="dc-modal-submit-btn" onClick={confirmDispatch}>
                  <Send size={16} />
                  Confirm Dispatch
                </button>
              )}

              {selectedDispatch.status === "In Transit" && (
                <button className="dc-modal-submit-btn" onClick={confirmDelivery}>
                  <PackageCheck size={16} />
                  Confirm Delivery
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dispatch;
