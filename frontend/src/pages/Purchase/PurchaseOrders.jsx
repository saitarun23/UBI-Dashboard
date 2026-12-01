import React, { useMemo, useState } from "react";

import {
  ShoppingCart,
  Plus,
  Search,
  Filter,
  Eye,
  Pencil,
  MoreVertical,
  Clock,
  CheckCircle,
  Truck,
  PackageCheck,
  IndianRupee,
  CalendarDays,
  Building2,
  FileText,
  XCircle,
  PackageOpen,
  X,
  Save,
  ClipboardCheck,
  Hash,
  Car,
  Boxes,
  User,
  Wallet,
} from "lucide-react";

import "./PurchaseOrders.css";

const initialPurchaseOrders = [
  {
    id: 1,
    poNumber: "PO-2026-0148",
    supplier: "Sri Lakshmi Polymers",
    supplierCode: "SUP-0012",
    material: "PET Film 12 Micron",
    quantity: 2500,
    unit: "KG",
    value: "₹6,75,000",
    orderDate: "07 Aug 2026",
    expectedDate: "12 Aug 2026",
    paymentTerms: "30 Days",
    requestedBy: "Production",
    status: "Ordered",
    receivedQuantity: 0,
    rejectedQuantity: 0,
    receiptHistory: [],
  },

  {
    id: 2,
    poNumber: "PO-2026-0147",
    supplier: "Global Adhesives Pvt Ltd",
    supplierCode: "SUP-0028",
    material: "Solventless Adhesive",
    quantity: 800,
    unit: "KG",
    value: "₹3,20,000",
    orderDate: "06 Aug 2026",
    expectedDate: "10 Aug 2026",
    paymentTerms: "45 Days",
    requestedBy: "Lamination",
    status: "Partially Received",
    receivedQuantity: 500,
    rejectedQuantity: 0,
    receiptHistory: [
      {
        date: "08 Aug 2026",
        quantity: 500,
        rejected: 0,
        accepted: 500,
        batch: "ADH-AUG-001",
        vehicle: "AP39CD2184",
        qc: "Approved",
      },
    ],
  },

  {
    id: 3,
    poNumber: "PO-2026-0146",
    supplier: "ColorPrint Chemicals",
    supplierCode: "SUP-0018",
    material: "Rotogravure Ink - Cyan",
    quantity: 350,
    unit: "KG",
    value: "₹1,57,500",
    orderDate: "05 Aug 2026",
    expectedDate: "15 Aug 2026",
    paymentTerms: "30 Days",
    requestedBy: "Printing",
    status: "Approved",
    receivedQuantity: 0,
    rejectedQuantity: 0,
    receiptHistory: [],
  },

  {
    id: 4,
    poNumber: "PO-2026-0145",
    supplier: "Bharat Aluminium Foils",
    supplierCode: "SUP-0009",
    material: "Aluminium Foil 9 Micron",
    quantity: 1800,
    unit: "KG",
    value: "₹5,04,000",
    orderDate: "04 Aug 2026",
    expectedDate: "18 Aug 2026",
    paymentTerms: "30 Days",
    requestedBy: "Production",
    status: "Pending Approval",
    receivedQuantity: 0,
    rejectedQuantity: 0,
    receiptHistory: [],
  },

  {
    id: 5,
    poNumber: "PO-2026-0144",
    supplier: "FlexiPack Materials",
    supplierCode: "SUP-0031",
    material: "PE Film 50 Micron",
    quantity: 3200,
    unit: "KG",
    value: "₹7,36,000",
    orderDate: "03 Aug 2026",
    expectedDate: "20 Aug 2026",
    paymentTerms: "45 Days",
    requestedBy: "Pouch Making",
    status: "Ordered",
    receivedQuantity: 0,
    rejectedQuantity: 0,
    receiptHistory: [],
  },

  {
    id: 6,
    poNumber: "PO-2026-0143",
    supplier: "ColorPrint Chemicals",
    supplierCode: "SUP-0018",
    material: "Printing Ink - Black",
    quantity: 250,
    unit: "KG",
    value: "₹1,12,500",
    orderDate: "02 Aug 2026",
    expectedDate: "09 Aug 2026",
    paymentTerms: "30 Days",
    requestedBy: "Printing",
    status: "Delivered",
    receivedQuantity: 250,
    rejectedQuantity: 0,
    receiptHistory: [
      {
        date: "07 Aug 2026",
        quantity: 250,
        rejected: 0,
        accepted: 250,
        batch: "INK-BLK-008",
        vehicle: "AP39EF4521",
        qc: "Approved",
      },
    ],
  },

  {
    id: 7,
    poNumber: "PO-2026-0142",
    supplier: "Industrial Solvents India",
    supplierCode: "SUP-0044",
    material: "Machine Cleaning Solvent",
    quantity: 120,
    unit: "LTR",
    value: "₹42,000",
    orderDate: "01 Aug 2026",
    expectedDate: "08 Aug 2026",
    paymentTerms: "15 Days",
    requestedBy: "Maintenance",
    status: "Cancelled",
    receivedQuantity: 0,
    rejectedQuantity: 0,
    receiptHistory: [],
  },
];

const emptyPoForm = {
  supplier: "",
  supplierCode: "",
  material: "",
  quantity: "",
  unit: "KG",
  value: "",
  orderDate: "2026-08-14",
  expectedDate: "",
  paymentTerms: "30 Days",
  requestedBy: "Production",
};

function PurchaseOrders() {
  const [purchaseOrders, setPurchaseOrders] = useState(initialPurchaseOrders);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("All");

  const [supplier, setSupplier] = useState("All");

  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [viewReceiptOnly, setViewReceiptOnly] = useState(false);

  const [receiptForm, setReceiptForm] = useState({
    receivedQuantity: "",
    rejectedQuantity: "0",
    batchNumber: "",
    vehicleNumber: "",
    receivedDate: "2026-08-10",
    qcStatus: "Pending Inspection",
  });

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [poForm, setPoForm] = useState(emptyPoForm);

  const [poFormErrors, setPoFormErrors] = useState({});

  const suppliers = [
    "All",
    ...new Set(purchaseOrders.map((item) => item.supplier)),
  ];

  const filteredOrders = useMemo(() => {
    return purchaseOrders.filter((order) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        order.poNumber.toLowerCase().includes(searchText) ||
        order.supplier.toLowerCase().includes(searchText) ||
        order.material.toLowerCase().includes(searchText) ||
        order.requestedBy.toLowerCase().includes(searchText);

      const matchesStatus = status === "All" || order.status === status;

      const matchesSupplier = supplier === "All" || order.supplier === supplier;

      return matchesSearch && matchesStatus && matchesSupplier;
    });
  }, [search, status, supplier, purchaseOrders]);

  const totalOrders = purchaseOrders.length;

  const pendingApproval = purchaseOrders.filter(
    (item) => item.status === "Pending Approval",
  ).length;

  const ordered = purchaseOrders.filter(
    (item) => item.status === "Ordered",
  ).length;

  const received = purchaseOrders.filter(
    (item) =>
      item.status === "Delivered" || item.status === "Partially Received",
  ).length;

  /* =========================================
     OPEN RECEIVE MODAL
  ========================================= */

  const openReceiveModal = (order, viewOnly = false) => {
    setSelectedOrder(order);

    setViewReceiptOnly(viewOnly);

    setReceiptForm({
      receivedQuantity: "",
      rejectedQuantity: "0",
      batchNumber: "",
      vehicleNumber: "",
      receivedDate: "2026-08-10",
      qcStatus: "Pending Inspection",
    });

    setShowReceiptModal(true);
  };

  /* =========================================
     CLOSE MODAL
  ========================================= */

  const closeReceiptModal = () => {
    setShowReceiptModal(false);

    setSelectedOrder(null);

    setViewReceiptOnly(false);
  };

  /* =========================================
     FORM CHANGE
  ========================================= */

  const handleReceiptChange = (e) => {
    const { name, value } = e.target;

    setReceiptForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================
     CALCULATIONS
  ========================================= */

  const newReceived = Number(receiptForm.receivedQuantity) || 0;

  const rejected = Number(receiptForm.rejectedQuantity) || 0;

  const accepted = Math.max(newReceived - rejected, 0);

  const remainingQuantity = selectedOrder
    ? Math.max(selectedOrder.quantity - selectedOrder.receivedQuantity, 0)
    : 0;

  /* =========================================
     SAVE RECEIPT
  ========================================= */

  const saveReceipt = () => {
    if (!selectedOrder) return;

    if (!receiptForm.receivedQuantity || newReceived <= 0) {
      alert("Please enter received quantity.");

      return;
    }

    if (newReceived > remainingQuantity) {
      alert(
        `Maximum remaining quantity is ${remainingQuantity} ${selectedOrder.unit}.`,
      );

      return;
    }

    if (rejected > newReceived) {
      alert("Rejected quantity cannot be greater than received quantity.");

      return;
    }

    if (!receiptForm.batchNumber.trim()) {
      alert("Please enter batch / lot number.");

      return;
    }

    if (!receiptForm.vehicleNumber.trim()) {
      alert("Please enter vehicle number.");

      return;
    }

    const updatedOrders = purchaseOrders.map((order) => {
      if (order.id !== selectedOrder.id) {
        return order;
      }

      const totalReceived = order.receivedQuantity + newReceived;

      let newStatus = "Partially Received";

      if (totalReceived >= order.quantity) {
        newStatus = "Delivered";
      }

      const newReceipt = {
        date: receiptForm.receivedDate,

        quantity: newReceived,

        rejected,

        accepted,

        batch: receiptForm.batchNumber,

        vehicle: receiptForm.vehicleNumber,

        qc: receiptForm.qcStatus,
      };

      return {
        ...order,

        receivedQuantity: totalReceived,

        rejectedQuantity: order.rejectedQuantity + rejected,

        status: newStatus,

        receiptHistory: [...order.receiptHistory, newReceipt],
      };
    });

    setPurchaseOrders(updatedOrders);

    alert("Material receipt recorded successfully.");

    closeReceiptModal();
  };

  /* =========================================
     CREATE PURCHASE ORDER MODAL
  ========================================= */

  const openCreateModal = () => {
    setPoForm(emptyPoForm);
    setPoFormErrors({});
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
  };

  const handlePoFormChange = (e) => {
    const { name, value } = e.target;

    setPoForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (poFormErrors[name]) {
      setPoFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const formatOrderDate = (isoDate) => {
    if (!isoDate) return "";

    const date = new Date(isoDate);

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const validatePoForm = () => {
    const errors = {};

    if (!poForm.supplier.trim()) errors.supplier = "Supplier name is required";
    if (!poForm.material.trim()) errors.material = "Material name is required";
    if (!poForm.quantity || Number(poForm.quantity) <= 0)
      errors.quantity = "Enter a valid quantity";
    if (!poForm.value || Number(poForm.value) <= 0)
      errors.value = "Enter the order value";
    if (!poForm.expectedDate) errors.expectedDate = "Expected date is needed";

    setPoFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const submitPurchaseOrder = () => {
    if (!validatePoForm()) return;

    const nextNumber = 148 + purchaseOrders.length + 1;

    const valueNumber = Number(poForm.value);

    const newOrder = {
      id: Date.now(),
      poNumber: `PO-2026-${String(nextNumber).padStart(4, "0")}`,
      supplier: poForm.supplier.trim(),
      supplierCode:
        poForm.supplierCode.trim() ||
        `SUP-${String(Math.floor(Math.random() * 900) + 100)}`,
      material: poForm.material.trim(),
      quantity: Number(poForm.quantity),
      unit: poForm.unit,
      value: `₹${valueNumber.toLocaleString("en-IN")}`,
      orderDate: formatOrderDate(poForm.orderDate),
      expectedDate: formatOrderDate(poForm.expectedDate),
      paymentTerms: poForm.paymentTerms,
      requestedBy: poForm.requestedBy,
      status: "Pending Approval",
      receivedQuantity: 0,
      rejectedQuantity: 0,
      receiptHistory: [],
    };

    setPurchaseOrders((prev) => [newOrder, ...prev]);

    closeCreateModal();
  };

  return (
    <div className="purchase-orders-page">
      {/* =====================================
          HEADER
      ====================================== */}

      <div className="purchase-orders-header">
        <div className="purchase-orders-title">
          <div className="purchase-orders-main-icon">
            <ShoppingCart size={27} />
          </div>

          <div>
            <h1>Purchase Orders</h1>

            <p>Manage supplier orders, deliveries and material receipts</p>
          </div>
        </div>

        <button className="create-po-btn" onClick={openCreateModal}>
          <Plus size={18} />
          Create Purchase Order
        </button>
      </div>

      {/* =====================================
          STATISTICS
      ====================================== */}

      <div className="po-stats">
        <div className="po-stat-card blue">
          <div className="po-stat-glow" />
          <div className="po-stat-icon">
            <FileText size={21} />
          </div>

          <div className="po-stat-body">
            <span>Total Purchase Orders</span>

            <strong>{totalOrders}</strong>

            <small>August 2026</small>
          </div>
        </div>

        <div className="po-stat-card orange">
          <div className="po-stat-glow" />
          <div className="po-stat-icon">
            <Clock size={21} />
          </div>

          <div className="po-stat-body">
            <span>Pending Approval</span>

            <strong>{pendingApproval}</strong>

            <small>Waiting for approval</small>
          </div>
        </div>

        <div className="po-stat-card purple">
          <div className="po-stat-glow" />
          <div className="po-stat-icon">
            <Truck size={21} />
          </div>

          <div className="po-stat-body">
            <span>Orders In Progress</span>

            <strong>{ordered}</strong>

            <small>Supplier processing</small>
          </div>
        </div>

        <div className="po-stat-card green">
          <div className="po-stat-glow" />
          <div className="po-stat-icon">
            <PackageCheck size={21} />
          </div>

          <div className="po-stat-body">
            <span>Received Orders</span>

            <strong>{received}</strong>

            <small>Fully / partially received</small>
          </div>
        </div>
      </div>

      {/* =====================================
          PURCHASE PIPELINE
      ====================================== */}

      <div className="po-pipeline">
        <div className="po-pipeline-heading">
          <div>
            <h2>Purchase Order Pipeline</h2>

            <p>Track procurement from request to material receipt</p>
          </div>
        </div>

        <div className="po-pipeline-flow">
          <div className="po-pipeline-step completed">
            <div className="po-pipeline-number">
              <CheckCircle size={18} />
            </div>

            <div>
              <strong>Purchase Request</strong>

              <span>Requirement raised</span>
            </div>
          </div>

          <div className="po-pipeline-line completed-line"></div>

          <div className="po-pipeline-step current">
            <div className="po-pipeline-number">
              <ShoppingCart size={18} />
            </div>

            <div>
              <strong>Purchase Order</strong>

              <span>Supplier order</span>
            </div>
          </div>

          <div className="po-pipeline-line"></div>

          <div className="po-pipeline-step">
            <div className="po-pipeline-number">
              <Truck size={18} />
            </div>

            <div>
              <strong>Supplier Delivery</strong>

              <span>Material arrives</span>
            </div>
          </div>

          <div className="po-pipeline-line"></div>

          <div className="po-pipeline-step">
            <div className="po-pipeline-number">
              <PackageCheck size={18} />
            </div>

            <div>
              <strong>Material Receipt</strong>

              <span>Inventory receiving</span>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================
          TABLE
      ====================================== */}

      <div className="po-table-card">
        <div className="po-table-toolbar">
          <div>
            <h2>Purchase Orders</h2>

            <p>{filteredOrders.length} orders displayed</p>
          </div>

          <div className="po-filters">
            <div className="po-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search PO, supplier or material..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="po-filter-select">
              <Filter size={15} />

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="All">All Status</option>

                <option value="Pending Approval">Pending Approval</option>

                <option value="Approved">Approved</option>

                <option value="Ordered">Ordered</option>

                <option value="Partially Received">Partially Received</option>

                <option value="Delivered">Delivered</option>

                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <select
              className="po-supplier-select"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            >
              {suppliers.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Suppliers" : item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* =================================
            TABLE
        ================================== */}

        <div className="po-table-wrapper">
          <table className="purchase-orders-table">
            <thead>
              <tr>
                <th>PO Number</th>

                <th>Supplier</th>

                <th>Material</th>

                <th>Ordered</th>

                <th>Receiving Progress</th>

                <th>Balance</th>

                <th>PO Value</th>

                <th>Expected Delivery</th>

                <th>Status</th>

                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => {
                const balance = Math.max(
                  order.quantity - order.receivedQuantity,
                  0,
                );

                const progressPct = Math.min(
                  Math.round((order.receivedQuantity / order.quantity) * 100),
                  100,
                );

                return (
                  <tr key={order.id} className={`po-row-${order.status.toLowerCase().replaceAll(" ", "-")}`}>
                    {/* PO */}

                    <td>
                      <div className="po-number-cell">
                        <div className="po-document-icon">
                          <FileText size={16} />
                        </div>

                        <div>
                          <strong>{order.poNumber}</strong>

                          <span>{order.paymentTerms}</span>
                        </div>
                      </div>
                    </td>

                    {/* SUPPLIER */}

                    <td>
                      <div className="supplier-cell">
                        <div className="supplier-icon">
                          <Building2 size={16} />
                        </div>

                        <div>
                          <strong>{order.supplier}</strong>

                          <span>{order.supplierCode}</span>
                        </div>
                      </div>
                    </td>

                    {/* MATERIAL */}

                    <td>
                      <div className="po-material">
                        <strong>{order.material}</strong>

                        <span>For {order.requestedBy}</span>
                      </div>
                    </td>

                    {/* ORDERED */}

                    <td>
                      <strong className="po-quantity">
                        {order.quantity.toLocaleString()} {order.unit}
                      </strong>
                    </td>

                    {/* RECEIVING PROGRESS */}

                    <td>
                      <div className="progress-cell">
                        <div className="progress-cell-top">
                          <span className="progress-cell-label">
                            <PackageCheck size={13} />
                            {order.receivedQuantity.toLocaleString()} {order.unit}
                          </span>
                          <span className="progress-cell-pct">{progressPct}%</span>
                        </div>
                        <div className="progress-track">
                          <div
                            className={`progress-fill ${progressPct === 100 ? "full" : progressPct > 0 ? "partial" : "none"}`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* BALANCE */}

                    <td>
                      <strong
                        className={
                          balance === 0 ? "balance-zero" : "balance-pending"
                        }
                      >
                        {balance.toLocaleString()} {order.unit}
                      </strong>
                    </td>

                    {/* VALUE */}

                    <td>
                      <div className="po-value">
                        <IndianRupee size={13} />

                        <strong>{order.value.replace("₹", "")}</strong>
                      </div>
                    </td>

                    {/* DATE */}

                    <td>
                      <div className="po-date delivery-date">
                        <CalendarDays size={14} />

                        <span>{order.expectedDate}</span>
                      </div>
                    </td>

                    {/* STATUS */}

                    <td>
                      <span
                        className={`po-status ${order.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {order.status === "Pending Approval" && (
                          <Clock size={13} />
                        )}

                        {order.status === "Approved" && (
                          <CheckCircle size={13} />
                        )}

                        {order.status === "Ordered" && <Truck size={13} />}

                        {order.status === "Partially Received" && (
                          <PackageCheck size={13} />
                        )}

                        {order.status === "Delivered" && (
                          <CheckCircle size={13} />
                        )}

                        {order.status === "Cancelled" && <XCircle size={13} />}

                        {order.status}
                      </span>
                    </td>

                    {/* ACTIONS */}

                    <td>
                      <div className="po-actions">
                        <button
                          className="po-action view"
                          title="View Purchase Order"
                        >
                          <Eye size={15} />
                        </button>

                        {(order.status === "Ordered" ||
                          order.status === "Partially Received") && (
                          <button
                            className="receive-material-btn"
                            onClick={() => openReceiveModal(order)}
                            title="Receive Material"
                          >
                            <PackageOpen size={15} />
                            Receive
                          </button>
                        )}

                        {order.status === "Delivered" && (
                          <button
                            className="receipt-view-btn"
                            onClick={() => openReceiveModal(order, true)}
                            title="View Receipt"
                          >
                            <PackageCheck size={15} />
                            Receipt
                          </button>
                        )}

                        <button
                          className="po-action edit"
                          title="Edit Purchase Order"
                        >
                          <Pencil size={15} />
                        </button>

                        <button className="po-action more" title="More Actions">
                          <MoreVertical size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="po-empty">
              <ShoppingCart size={42} />

              <h3>No purchase orders found</h3>

              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================
          CREATE PURCHASE ORDER MODAL
      ====================================== */}

      {showCreateModal && (
        <div className="po-create-modal-overlay" onClick={closeCreateModal}>
          <div className="po-create-modal" onClick={(e) => e.stopPropagation()}>
            <div className="po-create-modal-header">
              <div>
                <div className="po-create-title-icon">
                  <ShoppingCart size={21} />
                </div>

                <div>
                  <h2>Create Purchase Order</h2>
                  <p>Place a new order with a supplier</p>
                </div>
              </div>

              <button className="po-create-close" onClick={closeCreateModal}>
                <X size={19} />
              </button>
            </div>

            <div className="po-create-body">
              <div className="po-create-grid">
                <div className="po-create-field">
                  <label>Supplier Name *</label>

                  <div className="po-create-icon-input">
                    <Building2 size={16} />

                    <input
                      type="text"
                      name="supplier"
                      value={poForm.supplier}
                      onChange={handlePoFormChange}
                      placeholder="e.g. Sri Lakshmi Polymers"
                    />
                  </div>

                  {poFormErrors.supplier && (
                    <span className="po-create-error">
                      {poFormErrors.supplier}
                    </span>
                  )}
                </div>

                <div className="po-create-field">
                  <label>Supplier Code</label>

                  <div className="po-create-icon-input">
                    <Hash size={16} />

                    <input
                      type="text"
                      name="supplierCode"
                      value={poForm.supplierCode}
                      onChange={handlePoFormChange}
                      placeholder="Auto-generated if left blank"
                    />
                  </div>
                </div>

                <div className="po-create-field full">
                  <label>Material *</label>

                  <div className="po-create-icon-input">
                    <Boxes size={16} />

                    <input
                      type="text"
                      name="material"
                      value={poForm.material}
                      onChange={handlePoFormChange}
                      placeholder="e.g. BOPP Film 18 Micron"
                    />
                  </div>

                  {poFormErrors.material && (
                    <span className="po-create-error">
                      {poFormErrors.material}
                    </span>
                  )}
                </div>

                <div className="po-create-field">
                  <label>Order Quantity *</label>

                  <div className="po-create-input-with-unit">
                    <input
                      type="number"
                      name="quantity"
                      min="0"
                      value={poForm.quantity}
                      onChange={handlePoFormChange}
                      placeholder="0"
                    />

                    <select
                      name="unit"
                      value={poForm.unit}
                      onChange={handlePoFormChange}
                    >
                      <option>KG</option>
                      <option>LTR</option>
                      <option>NOS</option>
                      <option>ROLL</option>
                      <option>MTR</option>
                    </select>
                  </div>

                  {poFormErrors.quantity && (
                    <span className="po-create-error">
                      {poFormErrors.quantity}
                    </span>
                  )}
                </div>

                <div className="po-create-field">
                  <label>PO Value *</label>

                  <div className="po-create-icon-input">
                    <Wallet size={16} />

                    <input
                      type="number"
                      name="value"
                      min="0"
                      value={poForm.value}
                      onChange={handlePoFormChange}
                      placeholder="e.g. 675000"
                    />
                  </div>

                  {poFormErrors.value && (
                    <span className="po-create-error">
                      {poFormErrors.value}
                    </span>
                  )}
                </div>

                <div className="po-create-field">
                  <label>Order Date</label>

                  <div className="po-create-icon-input">
                    <CalendarDays size={16} />

                    <input
                      type="date"
                      name="orderDate"
                      value={poForm.orderDate}
                      onChange={handlePoFormChange}
                    />
                  </div>
                </div>

                <div className="po-create-field">
                  <label>Expected Delivery *</label>

                  <div className="po-create-icon-input">
                    <CalendarDays size={16} />

                    <input
                      type="date"
                      name="expectedDate"
                      value={poForm.expectedDate}
                      onChange={handlePoFormChange}
                    />
                  </div>

                  {poFormErrors.expectedDate && (
                    <span className="po-create-error">
                      {poFormErrors.expectedDate}
                    </span>
                  )}
                </div>

                <div className="po-create-field">
                  <label>Payment Terms</label>

                  <select
                    name="paymentTerms"
                    value={poForm.paymentTerms}
                    onChange={handlePoFormChange}
                  >
                    <option>15 Days</option>
                    <option>30 Days</option>
                    <option>45 Days</option>
                    <option>60 Days</option>
                    <option>Advance</option>
                  </select>
                </div>

                <div className="po-create-field">
                  <label>Requested By (Department)</label>

                  <div className="po-create-icon-input">
                    <User size={16} />

                    <select
                      name="requestedBy"
                      value={poForm.requestedBy}
                      onChange={handlePoFormChange}
                    >
                      <option>Production</option>
                      <option>Printing</option>
                      <option>Lamination</option>
                      <option>Pouch Making</option>
                      <option>Maintenance</option>
                      <option>Quality Control</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="po-create-note">
                <ClipboardCheck size={14} />
                <span>
                  New orders are created with <strong>Pending Approval</strong>{" "}
                  status and can be sent to the supplier once approved.
                </span>
              </div>
            </div>

            <div className="po-create-footer">
              <button className="po-create-cancel-btn" onClick={closeCreateModal}>
                Cancel
              </button>

              <button className="po-create-submit-btn" onClick={submitPurchaseOrder}>
                <Save size={16} />
                Create Purchase Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          MATERIAL RECEIPT MODAL
      ====================================== */}

      {showReceiptModal && selectedOrder && (
        <div className="receipt-modal-overlay" onClick={closeReceiptModal}>
          <div className="receipt-modal" onClick={(e) => e.stopPropagation()}>
            {/* MODAL HEADER */}

            <div className="receipt-modal-header">
              <div>
                <div className="receipt-title-icon">
                  <PackageOpen size={21} />
                </div>

                <div>
                  <h2>
                    {viewReceiptOnly ? "Material Receipt" : "Receive Material"}
                  </h2>

                  <p>
                    {selectedOrder.poNumber}
                    {" • "}
                    {selectedOrder.supplier}
                  </p>
                </div>
              </div>

              <button className="receipt-close" onClick={closeReceiptModal}>
                <X size={19} />
              </button>
            </div>

            {/* PO SUMMARY */}

            <div className="receipt-po-summary">
              <div>
                <span>Material</span>

                <strong>{selectedOrder.material}</strong>
              </div>

              <div>
                <span>Ordered</span>

                <strong>
                  {selectedOrder.quantity.toLocaleString()} {selectedOrder.unit}
                </strong>
              </div>

              <div>
                <span>Previously Received</span>

                <strong className="received-text">
                  {selectedOrder.receivedQuantity.toLocaleString()}{" "}
                  {selectedOrder.unit}
                </strong>
              </div>

              <div>
                <span>Balance</span>

                <strong className="balance-text">
                  {remainingQuantity.toLocaleString()} {selectedOrder.unit}
                </strong>
              </div>
            </div>

            {/* RECEIPT FORM */}

            {!viewReceiptOnly && (
              <div className="receipt-form">
                <div className="receipt-section-title">
                  <ClipboardCheck size={17} />

                  <span>Material Receiving Details</span>
                </div>

                <div className="receipt-form-grid">
                  {/* RECEIVED */}

                  <div className="receipt-field">
                    <label>Received Quantity *</label>

                    <div className="input-with-unit">
                      <input
                        type="number"
                        name="receivedQuantity"
                        min="0"
                        max={remainingQuantity}
                        value={receiptForm.receivedQuantity}
                        onChange={handleReceiptChange}
                        placeholder="Enter quantity"
                      />

                      <span>{selectedOrder.unit}</span>
                    </div>
                  </div>

                  {/* REJECTED */}

                  <div className="receipt-field">
                    <label>Rejected Quantity</label>

                    <div className="input-with-unit">
                      <input
                        type="number"
                        name="rejectedQuantity"
                        min="0"
                        max={newReceived}
                        value={receiptForm.rejectedQuantity}
                        onChange={handleReceiptChange}
                      />

                      <span>{selectedOrder.unit}</span>
                    </div>
                  </div>

                  {/* ACCEPTED */}

                  <div className="receipt-field">
                    <label>Accepted Quantity</label>

                    <div className="calculated-field">
                      <PackageCheck size={15} />

                      <strong>
                        {accepted.toLocaleString()} {selectedOrder.unit}
                      </strong>
                    </div>
                  </div>

                  {/* DATE */}

                  <div className="receipt-field">
                    <label>Received Date *</label>

                    <div className="field-icon-input">
                      <CalendarDays size={16} />

                      <input
                        type="date"
                        name="receivedDate"
                        value={receiptForm.receivedDate}
                        onChange={handleReceiptChange}
                      />
                    </div>
                  </div>

                  {/* BATCH */}

                  <div className="receipt-field">
                    <label>Batch / Lot Number *</label>

                    <div className="field-icon-input">
                      <Hash size={16} />

                      <input
                        type="text"
                        name="batchNumber"
                        value={receiptForm.batchNumber}
                        onChange={handleReceiptChange}
                        placeholder="e.g. PET-AUG-26-041"
                      />
                    </div>
                  </div>

                  {/* VEHICLE */}

                  <div className="receipt-field">
                    <label>Vehicle Number *</label>

                    <div className="field-icon-input">
                      <Car size={16} />

                      <input
                        type="text"
                        name="vehicleNumber"
                        value={receiptForm.vehicleNumber}
                        onChange={handleReceiptChange}
                        placeholder="e.g. AP39AB4521"
                      />
                    </div>
                  </div>

                  {/* QC */}

                  <div className="receipt-field full">
                    <label>Quality Control Status</label>

                    <select
                      name="qcStatus"
                      value={receiptForm.qcStatus}
                      onChange={handleReceiptChange}
                    >
                      <option>Pending Inspection</option>

                      <option>Approved</option>

                      <option>Hold for Inspection</option>

                      <option>Rejected</option>
                    </select>
                  </div>
                </div>

                {/* RECEIVING PREVIEW */}

                <div className="receipt-preview">
                  <div>
                    <span>Ordered</span>

                    <strong>
                      {selectedOrder.quantity.toLocaleString()}{" "}
                      {selectedOrder.unit}
                    </strong>
                  </div>

                  <div className="preview-minus">−</div>

                  <div>
                    <span>Received Now</span>

                    <strong>
                      {newReceived.toLocaleString()} {selectedOrder.unit}
                    </strong>
                  </div>

                  <div className="preview-equals">=</div>

                  <div>
                    <span>Balance After Receipt</span>

                    <strong>
                      {Math.max(
                        remainingQuantity - newReceived,
                        0,
                      ).toLocaleString()}{" "}
                      {selectedOrder.unit}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* RECEIPT HISTORY */}

            {viewReceiptOnly && (
              <div className="receipt-history">
                <div className="receipt-section-title">
                  <PackageCheck size={17} />

                  <span>Receipt History</span>
                </div>

                {selectedOrder.receiptHistory.map((receipt, index) => (
                  <div className="receipt-history-item" key={index}>
                    <div className="receipt-history-date">
                      <CalendarDays size={15} />

                      <strong>{receipt.date}</strong>
                    </div>

                    <div>
                      <span>Received</span>

                      <strong>
                        {receipt.quantity} {selectedOrder.unit}
                      </strong>
                    </div>

                    <div>
                      <span>Rejected</span>

                      <strong className="rejected-text">
                        {receipt.rejected} {selectedOrder.unit}
                      </strong>
                    </div>

                    <div>
                      <span>Accepted</span>

                      <strong className="accepted-text">
                        {receipt.accepted} {selectedOrder.unit}
                      </strong>
                    </div>

                    <div>
                      <span>Batch</span>

                      <strong>{receipt.batch}</strong>
                    </div>

                    <div>
                      <span>Vehicle</span>

                      <strong>{receipt.vehicle}</strong>
                    </div>

                    <span
                      className={`receipt-qc ${receipt.qc
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {receipt.qc}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* MODAL FOOTER */}

            <div className="receipt-modal-footer">
              <button
                className="receipt-cancel-btn"
                onClick={closeReceiptModal}
              >
                Close
              </button>

              {!viewReceiptOnly && (
                <button className="receipt-save-btn" onClick={saveReceipt}>
                  <Save size={16} />
                  Receive Material
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PurchaseOrders;