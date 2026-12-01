import React, { useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  ShoppingCart,
  User,
  Package,
  CalendarDays,
  X,
  Factory,
  CheckCircle,
  Clock,
  Truck,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

import SalesJourney from "./SalesJourney";
import FormStepper from "./FormStepper";
import "./SalesOrders.css";

const initialOrders = [
  {
    id: "SO-2026-0048",
    quotation: "QT-2026-0086",
    customer: "ITC Manufacturing",
    product: "Laminated Film",
    quantity: "12,000",
    unit: "kg",
    amount: 2160000,
    orderDate: "10 Aug 2026",
    deliveryDate: "28 Aug 2026",
    status: "Confirmed",
    production: "In Production",
  },
  {
    id: "SO-2026-0047",
    quotation: "QT-2026-0085",
    customer: "Fresh Foods",
    product: "Center Seal Pouch",
    quantity: "35,000",
    unit: "pcs",
    amount: 297500,
    orderDate: "09 Aug 2026",
    deliveryDate: "24 Aug 2026",
    status: "Confirmed",
    production: "Pending",
  },
  {
    id: "SO-2026-0046",
    quotation: "QT-2026-0083",
    customer: "Sunrise Agro",
    product: "Agriculture Film",
    quantity: "5,000",
    unit: "kg",
    amount: 425000,
    orderDate: "08 Aug 2026",
    deliveryDate: "22 Aug 2026",
    status: "Confirmed",
    production: "Completed",
  },
  {
    id: "SO-2026-0045",
    quotation: "QT-2026-0081",
    customer: "Green Valley Foods",
    product: "Printed Stand-up Pouch",
    quantity: "25,000",
    unit: "pcs",
    amount: 237500,
    orderDate: "07 Aug 2026",
    deliveryDate: "20 Aug 2026",
    status: "Pending Approval",
    production: "Not Started",
  },
  {
    id: "SO-2026-0044",
    quotation: "QT-2026-0079",
    customer: "Global Foods",
    product: "Printed Roll Film",
    quantity: "8,500",
    unit: "kg",
    amount: 1530000,
    orderDate: "05 Aug 2026",
    deliveryDate: "18 Aug 2026",
    status: "Confirmed",
    production: "In Production",
  },
];

const emptyForm = {
  quotation: "",
  customer: "",
  product: "",
  quantity: "",
  unit: "pcs",
  rate: "",
  discount: "0",
  gst: "18",
  deliveryDate: "",
  paymentTerms: "30 Days",
  remarks: "",
};

const FORM_STEPS = [
  { label: "Quotation & Customer" },
  { label: "Order Details" },
  { label: "Delivery & Review" },
];

function SalesOrders() {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [productionFilter, setProductionFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(emptyForm);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openForm = () => {
    setFormData(emptyForm);
    setStep(0);
    setShowForm(true);
  };

  const closeForm = () => setShowForm(false);

  const calculateAmount = () => {
    const quantity = Number(formData.quantity) || 0;
    const rate = Number(formData.rate) || 0;
    const discount = Number(formData.discount) || 0;
    const gst = Number(formData.gst) || 0;

    const baseAmount = quantity * rate;
    const discountAmount = (baseAmount * discount) / 100;
    const taxableAmount = baseAmount - discountAmount;
    const gstAmount = (taxableAmount * gst) / 100;

    return taxableAmount + gstAmount;
  };

  const isStepValid = (stepIndex) => {
    if (stepIndex === 0) {
      return Boolean(formData.quotation && formData.customer);
    }

    if (stepIndex === 1) {
      return Boolean(formData.product && formData.quantity && formData.rate);
    }

    return true;
  };

  const goNext = () => {
    if (!isStepValid(step)) {
      alert("Please fill all required fields before continuing.");
      return;
    }

    setStep((s) => Math.min(s + 1, FORM_STEPS.length - 1));
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const createSalesOrder = (e) => {
    e.preventDefault();

    if (!isStepValid(0) || !isStepValid(1) || !formData.deliveryDate) {
      alert("Please fill all required fields.");
      return;
    }

    const orderNumber = orders.length + 49;

    const newOrder = {
      id: `SO-2026-${String(orderNumber).padStart(4, "0")}`,
      quotation: formData.quotation,
      customer: formData.customer,
      product: formData.product,
      quantity: Number(formData.quantity).toLocaleString(),
      unit: formData.unit,
      amount: calculateAmount(),
      orderDate: "10 Aug 2026",
      deliveryDate: formData.deliveryDate,
      status: "Pending Approval",
      production: "Not Started",
    };

    setOrders((previous) => [newOrder, ...previous]);
    closeForm();
  };

  const deleteOrder = (id) => {
    if (!window.confirm("Delete this sales order?")) return;

    setOrders((previous) => previous.filter((order) => order.id !== id));
  };

  const sendToProduction = (id) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id
          ? {
              ...order,
              status: "Confirmed",
              production: "Pending",
            }
          : order,
      ),
    );
  };

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      order.id.toLowerCase().includes(searchText) ||
      order.customer.toLowerCase().includes(searchText) ||
      order.product.toLowerCase().includes(searchText) ||
      order.quotation.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    const matchesProduction =
      productionFilter === "All" || order.production === productionFilter;

    return matchesSearch && matchesStatus && matchesProduction;
  });

  const totalValue = orders.reduce((sum, order) => sum + order.amount, 0);

  const confirmedOrders = orders.filter(
    (order) => order.status === "Confirmed",
  ).length;

  const productionOrders = orders.filter(
    (order) => order.production === "In Production",
  ).length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending Approval",
  ).length;

  return (
    <div className="sales-orders-page">
      {/* HEADER */}

      <div className="sales-orders-header">
        <div>
          <div className="sales-orders-label">
            <ShoppingCart size={15} />
            SALES MANAGEMENT
          </div>

          <h1>Sales Orders</h1>

          <p>Manage confirmed customer orders and production requirements.</p>
        </div>

        <button className="new-sales-order-btn" onClick={openForm}>
          <Plus size={18} />
          New Sales Order
        </button>
      </div>

      {/* Where this stage sits in the overall journey */}

      <SalesJourney activeStage="order" />

      {/* SUMMARY */}

      <div className="sales-order-summary">
        <div className="sales-order-stat blue">
          <div className="sales-stat-icon">
            <ShoppingCart />
          </div>

          <div>
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
            <small>This month</small>
          </div>
        </div>

        <div className="sales-order-stat green">
          <div className="sales-stat-icon">
            <CheckCircle />
          </div>

          <div>
            <span>Confirmed Orders</span>
            <strong>{confirmedOrders}</strong>
            <small>Customer confirmed</small>
          </div>
        </div>

        <div className="sales-order-stat orange">
          <div className="sales-stat-icon">
            <Clock />
          </div>

          <div>
            <span>Pending Approval</span>
            <strong>{pendingOrders}</strong>
            <small>Need confirmation</small>
          </div>
        </div>

        <div className="sales-order-stat purple">
          <div className="sales-stat-icon">
            <Factory />
          </div>

          <div>
            <span>In Production</span>
            <strong>{productionOrders}</strong>
            <small>Currently running</small>
          </div>
        </div>
      </div>

      {/* ORDER VALUE */}

      <div className="sales-order-value-card">
        <div>
          <span>Total Sales Order Value</span>

          <h2>₹{totalValue.toLocaleString("en-IN")}</h2>

          <small>Across all active sales orders</small>
        </div>

        <div className="sales-value-icon">
          <Truck />
        </div>
      </div>

      {/* TABLE CARD */}

      <div className="sales-orders-card">
        <div className="sales-orders-toolbar">
          <div className="sales-orders-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search order, customer, quotation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="sales-orders-filters">
            <div className="sales-filter">
              <Filter size={15} />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Orders</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Pending Approval">Pending Approval</option>
              </select>
            </div>

            <div className="sales-filter">
              <Factory size={15} />

              <select
                value={productionFilter}
                onChange={(e) => setProductionFilter(e.target.value)}
              >
                <option value="All">All Production</option>
                <option value="Not Started">Not Started</option>
                <option value="Pending">Pending</option>
                <option value="In Production">In Production</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABLE */}

        <div className="sales-orders-table-wrapper">
          <table className="sales-orders-table">
            <thead>
              <tr>
                <th>Sales Order</th>
                <th>Customer</th>
                <th>Quotation</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Order Value</th>
                <th>Delivery Date</th>
                <th>Order Status</th>
                <th>Production</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong className="sales-order-id">{order.id}</strong>

                      <small>{order.orderDate}</small>
                    </td>

                    <td>
                      <div className="sales-customer">
                        <div className="sales-customer-avatar">
                          <User size={14} />
                        </div>

                        <strong>{order.customer}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="sales-quotation-ref">
                        {order.quotation}
                      </span>
                    </td>

                    <td>
                      <div className="sales-product">
                        <Package size={15} />

                        {order.product}
                      </div>
                    </td>

                    <td>
                      <strong>
                        {order.quantity} {order.unit}
                      </strong>
                    </td>

                    <td>
                      <strong className="sales-amount">
                        ₹{order.amount.toLocaleString("en-IN")}
                      </strong>
                    </td>

                    <td>
                      <div className="sales-delivery-date">
                        <CalendarDays size={14} />

                        {order.deliveryDate}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`sales-status ${order.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`production-status ${order.production
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {order.production}
                      </span>
                    </td>

                    <td>
                      <div className="sales-order-actions">
                        <button
                          className="view"
                          title="View"
                          onClick={() =>
                            alert(
                              `Sales Order: ${order.id}\nCustomer: ${order.customer}\nValue: ₹${order.amount.toLocaleString(
                                "en-IN",
                              )}`,
                            )
                          }
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          className="edit"
                          title="Edit"
                          onClick={() => alert(`Edit ${order.id}`)}
                        >
                          <Edit3 size={15} />
                        </button>

                        {order.status === "Pending Approval" && (
                          <button
                            className="production"
                            title="Send to Production"
                            onClick={() => sendToProduction(order.id)}
                          >
                            <Factory size={15} />
                          </button>
                        )}

                        <button
                          className="delete"
                          title="Delete"
                          onClick={() => deleteOrder(order.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10">
                    <div className="sales-orders-empty">
                      <ShoppingCart size={32} />

                      <strong>No sales orders found</strong>

                      <span>Try changing your search or filters.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE SALES ORDER MODAL — 3-STEP WIZARD */}

      {showForm && (
        <div className="sales-order-modal-overlay" onClick={closeForm}>
          <div
            className="sales-order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sales-order-modal-header">
              <div>
                <h2>Create Sales Order</h2>

                <p>Step {step + 1} of {FORM_STEPS.length} — convert an accepted quotation into an order.</p>
              </div>

              <button className="sales-order-close" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <FormStepper steps={FORM_STEPS} currentStep={step} color="green" />

            <form onSubmit={createSalesOrder}>
              {step === 0 && (
                <div className="sales-order-form-section">
                  <h3>Customer & Quotation</h3>

                  <div className="sales-order-form-grid">
                    <div className="sales-order-form-group">
                      <label>
                        Quotation <span>*</span>
                      </label>

                      <select
                        name="quotation"
                        value={formData.quotation}
                        onChange={handleChange}
                      >
                        <option value="">Select quotation</option>
                        <option>QT-2026-0086</option>
                        <option>QT-2026-0085</option>
                        <option>QT-2026-0083</option>
                        <option>QT-2026-0081</option>
                      </select>
                    </div>

                    <div className="sales-order-form-group">
                      <label>
                        Customer <span>*</span>
                      </label>

                      <select
                        name="customer"
                        value={formData.customer}
                        onChange={handleChange}
                      >
                        <option value="">Select customer</option>
                        <option>ABC Foods</option>
                        <option>ITC Manufacturing</option>
                        <option>Fresh Foods</option>
                        <option>Global Foods</option>
                        <option>Sunrise Agro</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="sales-order-form-section">
                  <h3>Order Details</h3>

                  <div className="sales-order-form-grid">
                    <div className="sales-order-form-group">
                      <label>
                        Product <span>*</span>
                      </label>

                      <select
                        name="product"
                        value={formData.product}
                        onChange={handleChange}
                      >
                        <option value="">Select product</option>
                        <option>Printed Stand-up Pouch</option>
                        <option>Center Seal Pouch</option>
                        <option>Printed Roll Film</option>
                        <option>Laminated Film</option>
                        <option>Agriculture Film</option>
                      </select>
                    </div>

                    <div className="sales-order-form-group">
                      <label>
                        Quantity <span>*</span>
                      </label>

                      <input
                        type="number"
                        name="quantity"
                        placeholder="Enter quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="sales-order-form-group">
                      <label>Unit</label>

                      <select
                        name="unit"
                        value={formData.unit}
                        onChange={handleChange}
                      >
                        <option value="pcs">Pieces</option>
                        <option value="kg">Kg</option>
                        <option value="rolls">Rolls</option>
                        <option value="meters">Meters</option>
                      </select>
                    </div>

                    <div className="sales-order-form-group">
                      <label>
                        Rate / Unit <span>*</span>
                      </label>

                      <input
                        type="number"
                        name="rate"
                        placeholder="₹ Rate"
                        value={formData.rate}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="sales-order-form-group">
                      <label>Discount %</label>

                      <input
                        type="number"
                        name="discount"
                        value={formData.discount}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="sales-order-form-group">
                      <label>GST %</label>

                      <select
                        name="gst"
                        value={formData.gst}
                        onChange={handleChange}
                      >
                        <option value="0">0%</option>
                        <option value="5">5%</option>
                        <option value="12">12%</option>
                        <option value="18">18%</option>
                      </select>
                    </div>
                  </div>

                  <div className="sales-order-preview">
                    <span>Estimated Order Value</span>

                    <strong>₹{calculateAmount().toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="sales-order-form-section">
                  <h3>Delivery & Payment</h3>

                  <div className="sales-order-form-grid">
                    <div className="sales-order-form-group">
                      <label>
                        Required Delivery Date <span>*</span>
                      </label>

                      <input
                        type="date"
                        name="deliveryDate"
                        value={formData.deliveryDate}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="sales-order-form-group">
                      <label>Payment Terms</label>

                      <select
                        name="paymentTerms"
                        value={formData.paymentTerms}
                        onChange={handleChange}
                      >
                        <option>Advance</option>
                        <option>15 Days</option>
                        <option>30 Days</option>
                        <option>45 Days</option>
                      </select>
                    </div>
                  </div>

                  <div className="sales-order-form-group">
                    <label>Order Remarks</label>

                    <textarea
                      name="remarks"
                      rows="3"
                      placeholder="Production instructions, delivery requirements..."
                      value={formData.remarks}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="sales-order-preview">
                    <span>Final Order Value</span>

                    <strong>₹{calculateAmount().toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              )}

              <div className="sales-order-modal-footer">
                {step > 0 ? (
                  <button type="button" className="sales-order-back" onClick={goBack}>
                    <ArrowLeft size={16} />
                    Back
                  </button>
                ) : (
                  <button type="button" className="sales-order-cancel" onClick={closeForm}>
                    Cancel
                  </button>
                )}

                {step < FORM_STEPS.length - 1 ? (
                  <button type="button" className="sales-order-next" onClick={goNext}>
                    Next
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button type="submit" className="sales-order-save">
                    <ShoppingCart size={16} />
                    Create Sales Order
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SalesOrders;