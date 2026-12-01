import React, { useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  CalendarDays,
  User,
  Package,
  X,
  ClipboardList,
  ArrowRight,
  ArrowLeft,
  FileText,
} from "lucide-react";

import SalesJourney from "./SalesJourney";
import FormStepper from "./FormStepper";
import "./Enquiry.css";

const initialEnquiries = [
  {
    id: "ENQ-2026-0145",
    customer: "ABC Foods",
    product: "Printed Stand-up Pouch",
    quantity: "50,000",
    unit: "pcs",
    material: "PET / PE",
    size: "180 × 260 mm",
    date: "10 Aug 2026",
    delivery: "20 Aug 2026",
    status: "New",
  },
  {
    id: "ENQ-2026-0144",
    customer: "ITC Manufacturing",
    product: "Laminated Film",
    quantity: "12,000",
    unit: "kg",
    material: "PET / PE",
    size: "520 mm",
    date: "09 Aug 2026",
    delivery: "18 Aug 2026",
    status: "Quotation",
  },
  {
    id: "ENQ-2026-0143",
    customer: "Fresh Foods",
    product: "Center Seal Pouch",
    quantity: "35,000",
    unit: "pcs",
    material: "BOPP / PE",
    size: "160 × 240 mm",
    date: "08 Aug 2026",
    delivery: "16 Aug 2026",
    status: "Negotiation",
  },
  {
    id: "ENQ-2026-0142",
    customer: "Global Foods",
    product: "Printed Roll Film",
    quantity: "8,500",
    unit: "kg",
    material: "PET / PE",
    size: "800 mm",
    date: "07 Aug 2026",
    delivery: "22 Aug 2026",
    status: "Quotation",
  },
  {
    id: "ENQ-2026-0141",
    customer: "Sunrise Agro",
    product: "Agriculture Film",
    quantity: "5,000",
    unit: "kg",
    material: "LDPE",
    size: "1200 mm",
    date: "06 Aug 2026",
    delivery: "25 Aug 2026",
    status: "Converted",
  },
];

const emptyForm = {
  customer: "",
  product: "",
  quantity: "",
  unit: "pcs",
  material: "",
  size: "",
  enquiryDate: "10 Aug 2026",
  deliveryDate: "",
  printing: "4 Color",
  remarks: "",
};

const FORM_STEPS = [
  { label: "Customer & Product" },
  { label: "Specifications" },
  { label: "Review & Create" },
];

function Enquiry() {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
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

  const isStepValid = (stepIndex) => {
    if (stepIndex === 0) {
      return formData.customer && formData.product && formData.quantity;
    }

    if (stepIndex === 1) {
      return Boolean(formData.deliveryDate);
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

    if (!isStepValid(0) || !isStepValid(1)) {
      alert("Please fill all required fields.");
      return;
    }

    const newNumber = enquiries.length + 146;

    const newEnquiry = {
      id: `ENQ-2026-${newNumber}`,
      customer: formData.customer,
      product: formData.product,
      quantity: formData.quantity,
      unit: formData.unit,
      material: formData.material || "Not specified",
      size: formData.size || "Not specified",
      date: formData.enquiryDate,
      delivery: formData.deliveryDate,
      status: "New",
    };

    setEnquiries((previous) => [newEnquiry, ...previous]);
    closeForm();
  };

  const deleteEnquiry = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this enquiry?",
    );

    if (!confirmed) return;

    setEnquiries((previous) => previous.filter((item) => item.id !== id));
  };

  const moveToQuotation = (item) => {
    alert(
      `Great — next step is to prepare a quotation for ${item.customer} based on ${item.id}. Head to the Quotation page and select this enquiry.`,
    );
  };

  const filteredEnquiries = enquiries.filter((item) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      item.id.toLowerCase().includes(searchValue) ||
      item.customer.toLowerCase().includes(searchValue) ||
      item.product.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="enquiry-page">
      {/* HEADER */}

      <div className="enquiry-header">
        <div>
          <div className="enquiry-label">
            <ClipboardList size={15} />
            SALES MANAGEMENT
          </div>

          <h1>Customer Enquiries</h1>

          <p>
            Capture and manage customer requirements before preparing
            quotations.
          </p>
        </div>

        <button className="add-enquiry-btn" onClick={openForm}>
          <Plus size={18} />
          New Enquiry
        </button>
      </div>

      {/* Where this stage sits in the overall journey */}

      <SalesJourney activeStage="enquiry" />

      {/* SUMMARY */}

      <div className="enquiry-summary">
        <div className="summary-card blue">
          <span>Total Enquiries</span>
          <strong>{enquiries.length}</strong>
          <small>This month</small>
        </div>

        <div className="summary-card green">
          <span>New Enquiries</span>
          <strong>{enquiries.filter((e) => e.status === "New").length}</strong>
          <small>Need quotation</small>
        </div>

        <div className="summary-card purple">
          <span>In Negotiation</span>
          <strong>
            {enquiries.filter((e) => e.status === "Negotiation").length}
          </strong>
          <small>Customer discussion</small>
        </div>

        <div className="summary-card orange">
          <span>Converted</span>
          <strong>
            {enquiries.filter((e) => e.status === "Converted").length}
          </strong>
          <small>Moved to order</small>
        </div>
      </div>

      {/* TABLE CARD */}

      <div className="enquiry-card">
        <div className="enquiry-toolbar">
          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search enquiry, customer or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-box">
            <Filter size={17} />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="New">New</option>
              <option value="Quotation">Quotation</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Converted">Converted</option>
            </select>
          </div>
        </div>

        <div className="enquiry-table-wrapper">
          <table className="enquiry-table">
            <thead>
              <tr>
                <th>Enquiry</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Material</th>
                <th>Enquiry Date</th>
                <th>Delivery</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredEnquiries.length > 0 ? (
                filteredEnquiries.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong className="enquiry-id">{item.id}</strong>
                    </td>

                    <td>
                      <div className="customer-cell">
                        <div className="customer-avatar">
                          <User size={16} />
                        </div>

                        <span>{item.customer}</span>
                      </div>
                    </td>

                    <td>
                      <div className="product-cell">
                        <Package size={15} />
                        {item.product}
                      </div>
                    </td>

                    <td>
                      <strong>
                        {Number(item.quantity).toLocaleString()} {item.unit}
                      </strong>
                    </td>

                    <td>
                      <div>
                        <strong>{item.material}</strong>
                        <small>{item.size}</small>
                      </div>
                    </td>

                    <td>{item.date}</td>

                    <td>
                      <div className="delivery-date">
                        <CalendarDays size={14} />
                        {item.delivery}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`enquiry-status ${item.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          title="View"
                          className="view"
                          onClick={() =>
                            alert(
                              `Viewing ${item.id}\nCustomer: ${item.customer}`,
                            )
                          }
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          className="edit"
                          onClick={() => alert(`Edit ${item.id}`)}
                        >
                          <Edit3 size={16} />
                        </button>

                        {item.status !== "Converted" && (
                          <button
                            title="Prepare quotation"
                            className="quote"
                            onClick={() => moveToQuotation(item)}
                          >
                            <FileText size={16} />
                          </button>
                        )}

                        <button
                          title="Delete"
                          className="delete"
                          onClick={() => deleteEnquiry(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9">
                    <div className="empty-state">
                      <Search size={30} />
                      <strong>No enquiries found</strong>
                      <span>Try changing your search or filter.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW ENQUIRY MODAL — 3-STEP WIZARD */}

      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="enquiry-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>New Customer Enquiry</h2>
                <p>Step {step + 1} of {FORM_STEPS.length} — enter the customer's requirement.</p>
              </div>

              <button className="close-modal" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <FormStepper steps={FORM_STEPS} currentStep={step} color="blue" />

            <form onSubmit={handleSubmit}>
              {step === 0 && (
                <div className="form-section">
                  <h3>Customer & Product</h3>

                  <div className="form-grid">
                    <div className="form-group">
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

                    <div className="form-group">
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

                    <div className="form-group">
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

                    <div className="form-group">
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
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="form-section">
                  <h3>Product Specifications</h3>

                  <div className="form-grid">
                    <div className="form-group">
                      <label>Material</label>

                      <input
                        type="text"
                        name="material"
                        placeholder="e.g. PET / PE"
                        value={formData.material}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-group">
                      <label>Size / Dimensions</label>

                      <input
                        type="text"
                        name="size"
                        placeholder="e.g. 180 × 260 mm"
                        value={formData.size}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="form-group">
                      <label>Printing</label>

                      <select
                        name="printing"
                        value={formData.printing}
                        onChange={handleChange}
                      >
                        <option>4 Color</option>
                        <option>6 Color</option>
                        <option>8 Color</option>
                        <option>Rotogravure</option>
                        <option>Flexographic</option>
                      </select>
                    </div>

                    <div className="form-group">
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
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="form-section">
                  <h3>Additional Requirements</h3>

                  <div className="form-group">
                    <label>Remarks</label>

                    <textarea
                      name="remarks"
                      rows="3"
                      placeholder="Enter customer requirements, special instructions or notes..."
                      value={formData.remarks}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="review-summary">
                    <h4>Review before creating</h4>

                    <div className="review-grid">
                      <div>
                        <span>Customer</span>
                        <strong>{formData.customer || "—"}</strong>
                      </div>
                      <div>
                        <span>Product</span>
                        <strong>{formData.product || "—"}</strong>
                      </div>
                      <div>
                        <span>Quantity</span>
                        <strong>
                          {formData.quantity
                            ? `${formData.quantity} ${formData.unit}`
                            : "—"}
                        </strong>
                      </div>
                      <div>
                        <span>Material</span>
                        <strong>{formData.material || "Not specified"}</strong>
                      </div>
                      <div>
                        <span>Size</span>
                        <strong>{formData.size || "Not specified"}</strong>
                      </div>
                      <div>
                        <span>Delivery Date</span>
                        <strong>{formData.deliveryDate || "—"}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="modal-footer">
                {step > 0 ? (
                  <button type="button" className="back-btn" onClick={goBack}>
                    <ArrowLeft size={16} />
                    Back
                  </button>
                ) : (
                  <button type="button" className="cancel-btn" onClick={closeForm}>
                    Cancel
                  </button>
                )}

                {step < FORM_STEPS.length - 1 ? (
                  <button type="button" className="next-btn" onClick={goNext}>
                    Next
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button type="submit" className="save-enquiry-btn">
                    <Plus size={17} />
                    Create Enquiry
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

export default Enquiry;