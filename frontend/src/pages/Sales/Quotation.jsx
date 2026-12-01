import React, { useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  FileText,
  User,
  Package,
  CalendarDays,
  X,
  CheckCircle,
  Clock,
  ArrowRight,
  ArrowLeft,
  ShoppingCart,
} from "lucide-react";

import SalesJourney from "./SalesJourney";
import FormStepper from "./FormStepper";
import "./Quotation.css";

const initialQuotations = [
  {
    id: "QT-2026-0087",
    customer: "ABC Foods",
    enquiry: "ENQ-2026-0145",
    product: "Printed Stand-up Pouch",
    quantity: "50,000",
    unit: "pcs",
    amount: 485000,
    date: "10 Aug 2026",
    validUntil: "20 Aug 2026",
    status: "Sent",
  },
  {
    id: "QT-2026-0086",
    customer: "ITC Manufacturing",
    enquiry: "ENQ-2026-0144",
    product: "Laminated Film",
    quantity: "12,000",
    unit: "kg",
    amount: 2160000,
    date: "09 Aug 2026",
    validUntil: "19 Aug 2026",
    status: "Accepted",
  },
  {
    id: "QT-2026-0085",
    customer: "Fresh Foods",
    enquiry: "ENQ-2026-0143",
    product: "Center Seal Pouch",
    quantity: "35,000",
    unit: "pcs",
    amount: 297500,
    date: "08 Aug 2026",
    validUntil: "18 Aug 2026",
    status: "Negotiation",
  },
  {
    id: "QT-2026-0084",
    customer: "Global Foods",
    enquiry: "ENQ-2026-0142",
    product: "Printed Roll Film",
    quantity: "8,500",
    unit: "kg",
    amount: 1530000,
    date: "07 Aug 2026",
    validUntil: "17 Aug 2026",
    status: "Draft",
  },
  {
    id: "QT-2026-0083",
    customer: "Sunrise Agro",
    enquiry: "ENQ-2026-0141",
    product: "Agriculture Film",
    quantity: "5,000",
    unit: "kg",
    amount: 425000,
    date: "06 Aug 2026",
    validUntil: "16 Aug 2026",
    status: "Accepted",
  },
];

const emptyForm = {
  customer: "",
  enquiry: "",
  product: "",
  quantity: "",
  unit: "pcs",
  rate: "",
  discount: "0",
  gst: "18",
  validUntil: "",
  deliveryTerms: "Ex-Works",
  paymentTerms: "30 Days",
  remarks: "",
};

const FORM_STEPS = [
  { label: "Customer & Enquiry" },
  { label: "Product & Pricing" },
  { label: "Terms & Review" },
];

function Quotation() {
  const [quotations, setQuotations] = useState(initialQuotations);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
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
      return Boolean(formData.customer && formData.enquiry);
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

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isStepValid(0) || !isStepValid(1) || !formData.validUntil) {
      alert("Please fill all required fields.");
      return;
    }

    const quotationNumber = quotations.length + 88;

    const newQuotation = {
      id: `QT-2026-${String(quotationNumber).padStart(4, "0")}`,
      customer: formData.customer,
      enquiry: formData.enquiry,
      product: formData.product,
      quantity: Number(formData.quantity).toLocaleString(),
      unit: formData.unit,
      amount: calculateAmount(),
      date: "10 Aug 2026",
      validUntil: formData.validUntil,
      status: "Draft",
    };

    setQuotations((previous) => [newQuotation, ...previous]);
    closeForm();
  };

  const deleteQuotation = (id) => {
    if (!window.confirm("Delete this quotation?")) return;

    setQuotations((previous) => previous.filter((item) => item.id !== id));
  };

  const moveToSalesOrder = (item) => {
    alert(
      `${item.customer} has accepted ${item.id} — next step is to raise a Sales Order. Head to the Sales Orders page and select this quotation.`,
    );
  };

  const filteredQuotations = quotations.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      item.id.toLowerCase().includes(searchText) ||
      item.customer.toLowerCase().includes(searchText) ||
      item.product.toLowerCase().includes(searchText) ||
      item.enquiry.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalValue = quotations.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="quotation-page">
      {/* HEADER */}

      <div className="quotation-header">
        <div>
          <div className="quotation-label">
            <FileText size={15} />
            SALES MANAGEMENT
          </div>

          <h1>Quotation Management</h1>

          <p>Prepare, track and manage customer quotations.</p>
        </div>

        <button className="new-quotation-btn" onClick={openForm}>
          <Plus size={18} />
          New Quotation
        </button>
      </div>

      {/* Where this stage sits in the overall journey */}

      <SalesJourney activeStage="quotation" />

      {/* SUMMARY */}

      <div className="quotation-summary">
        <div className="quotation-stat blue">
          <div className="stat-icon">
            <FileText />
          </div>

          <div>
            <span>Total Quotations</span>
            <strong>{quotations.length}</strong>
            <small>This month</small>
          </div>
        </div>

        <div className="quotation-stat orange">
          <div className="stat-icon">
            <Clock />
          </div>

          <div>
            <span>Pending Response</span>
            <strong>
              {
                quotations.filter(
                  (item) =>
                    item.status === "Sent" || item.status === "Negotiation",
                ).length
              }
            </strong>
            <small>Customer response</small>
          </div>
        </div>

        <div className="quotation-stat green">
          <div className="stat-icon">
            <CheckCircle />
          </div>

          <div>
            <span>Accepted</span>
            <strong>
              {quotations.filter((item) => item.status === "Accepted").length}
            </strong>
            <small>Ready for sales order</small>
          </div>
        </div>

        <div className="quotation-stat purple">
          <div className="stat-icon">
            <Package />
          </div>

          <div>
            <span>Quotation Value</span>
            <strong>₹{(totalValue / 100000).toFixed(1)}L</strong>
            <small>Total quotation value</small>
          </div>
        </div>
      </div>

      {/* TABLE */}

      <div className="quotation-card">
        <div className="quotation-toolbar">
          <div className="quotation-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search quotation, customer or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="quotation-filter">
            <Filter size={16} />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Accepted">Accepted</option>
            </select>
          </div>
        </div>

        <div className="quotation-table-wrapper">
          <table className="quotation-table">
            <thead>
              <tr>
                <th>Quotation</th>
                <th>Customer</th>
                <th>Enquiry</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Total Value</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredQuotations.length > 0 ? (
                filteredQuotations.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong className="quotation-id">{item.id}</strong>

                      <small>{item.date}</small>
                    </td>

                    <td>
                      <div className="customer-cell">
                        <div className="customer-avatar">
                          <User size={15} />
                        </div>

                        <strong>{item.customer}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="enquiry-reference">{item.enquiry}</span>
                    </td>

                    <td>
                      <div className="product-cell">
                        <Package size={15} />
                        {item.product}
                      </div>
                    </td>

                    <td>
                      <strong>
                        {item.quantity} {item.unit}
                      </strong>
                    </td>

                    <td>
                      <strong className="amount">
                        ₹{item.amount.toLocaleString("en-IN")}
                      </strong>
                    </td>

                    <td>
                      <div className="valid-date">
                        <CalendarDays size={14} />
                        {item.validUntil}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`quotation-status ${item.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="quotation-actions">
                        <button
                          className="view"
                          title="View quotation"
                          onClick={() =>
                            alert(
                              `Quotation: ${item.id}\nCustomer: ${item.customer}\nValue: ₹${item.amount.toLocaleString(
                                "en-IN",
                              )}`,
                            )
                          }
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          className="edit"
                          title="Edit quotation"
                          onClick={() => alert(`Edit ${item.id}`)}
                        >
                          <Edit3 size={15} />
                        </button>

                        {item.status === "Accepted" && (
                          <button
                            className="order"
                            title="Create sales order"
                            onClick={() => moveToSalesOrder(item)}
                          >
                            <ShoppingCart size={15} />
                          </button>
                        )}

                        <button
                          className="delete"
                          title="Delete quotation"
                          onClick={() => deleteQuotation(item.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9">
                    <div className="quotation-empty">
                      <FileText size={30} />
                      <strong>No quotations found</strong>
                      <span>Try another search or filter.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE QUOTATION MODAL — 3-STEP WIZARD */}

      {showForm && (
        <div className="quotation-modal-overlay" onClick={closeForm}>
          <div className="quotation-modal" onClick={(e) => e.stopPropagation()}>
            <div className="quotation-modal-header">
              <div>
                <h2>Create New Quotation</h2>

                <p>Step {step + 1} of {FORM_STEPS.length} — prepare pricing from a customer enquiry.</p>
              </div>

              <button className="close-quotation" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <FormStepper steps={FORM_STEPS} currentStep={step} color="purple" />

            <form onSubmit={handleSubmit}>
              {step === 0 && (
                <div className="quotation-form-section">
                  <h3>Customer & Enquiry</h3>

                  <div className="quotation-form-grid">
                    <div className="quotation-form-group">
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

                    <div className="quotation-form-group">
                      <label>
                        Enquiry <span>*</span>
                      </label>

                      <select
                        name="enquiry"
                        value={formData.enquiry}
                        onChange={handleChange}
                      >
                        <option value="">Select enquiry</option>
                        <option>ENQ-2026-0145</option>
                        <option>ENQ-2026-0144</option>
                        <option>ENQ-2026-0143</option>
                        <option>ENQ-2026-0142</option>
                        <option>ENQ-2026-0141</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="quotation-form-section">
                  <h3>Product & Pricing</h3>

                  <div className="quotation-form-grid">
                    <div className="quotation-form-group">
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

                    <div className="quotation-form-group">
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

                    <div className="quotation-form-group">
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

                    <div className="quotation-form-group">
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

                    <div className="quotation-form-group">
                      <label>Discount %</label>

                      <input
                        type="number"
                        name="discount"
                        value={formData.discount}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="quotation-form-group">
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

                  <div className="quotation-preview">
                    <span>Estimated Quotation Value</span>

                    <strong>₹{calculateAmount().toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="quotation-form-section">
                  <h3>Terms & Delivery</h3>

                  <div className="quotation-form-grid">
                    <div className="quotation-form-group">
                      <label>
                        Valid Until <span>*</span>
                      </label>

                      <input
                        type="date"
                        name="validUntil"
                        value={formData.validUntil}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="quotation-form-group">
                      <label>Delivery Terms</label>

                      <select
                        name="deliveryTerms"
                        value={formData.deliveryTerms}
                        onChange={handleChange}
                      >
                        <option>Ex-Works</option>
                        <option>Delivered</option>
                        <option>FOR Destination</option>
                      </select>
                    </div>

                    <div className="quotation-form-group">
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

                  <div className="quotation-form-group">
                    <label>Remarks</label>

                    <textarea
                      name="remarks"
                      rows="3"
                      placeholder="Special pricing, delivery instructions or customer requirements..."
                      value={formData.remarks}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="quotation-preview">
                    <span>Final Quotation Value</span>

                    <strong>₹{calculateAmount().toLocaleString("en-IN")}</strong>
                  </div>
                </div>
              )}

              <div className="quotation-modal-footer">
                {step > 0 ? (
                  <button type="button" className="quotation-back" onClick={goBack}>
                    <ArrowLeft size={16} />
                    Back
                  </button>
                ) : (
                  <button type="button" className="quotation-cancel" onClick={closeForm}>
                    Cancel
                  </button>
                )}

                {step < FORM_STEPS.length - 1 ? (
                  <button type="button" className="quotation-next" onClick={goNext}>
                    Next
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button type="submit" className="quotation-save">
                    <FileText size={16} />
                    Create Quotation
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

export default Quotation;