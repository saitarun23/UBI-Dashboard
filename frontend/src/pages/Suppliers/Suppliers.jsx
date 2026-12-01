import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  Layers,
  Package,
  Settings,
  Truck,
  Building2,
  CheckCircle,
  Clock,
  IndianRupee,
  Star,
  Award,
  TrendingUp,
  Eye,
  Pencil,
  Trash2,
  MapPin,
  BrainCircuit,
  X,
  AlertTriangle,
  Check,
} from "lucide-react";

import "./Suppliers.css";

// --- DATA ---
const overviewData = [
  {
    title: "Total Vendors",
    value: "180",
    icon: <Building2 size={26} />,
    description: "Registered suppliers",
    colorClass: "blue",
  },
  {
    title: "Active Vendors",
    value: "160",
    icon: <CheckCircle size={26} />,
    description: "Currently supplying",
    colorClass: "green",
  },
  {
    title: "Pending",
    value: "12",
    icon: <Clock size={26} />,
    description: "Awaiting verification",
    colorClass: "orange",
  },
  {
    title: "Outstanding",
    value: "₹25L",
    icon: <IndianRupee size={26} />,
    description: "Supplier payable",
    colorClass: "red",
  },
  {
    title: "Avg Rating",
    value: "4.6",
    icon: <Star size={26} />,
    description: "Vendor performance",
    colorClass: "violet",
  },
];

const categoriesData = [
  {
    title: "Raw Material",
    count: "85 Vendors",
    items: "PET Film • BOPP • Ink",
    icon: <Package size={25} />,
  },
  {
    title: "Packaging",
    count: "35 Vendors",
    items: "Pouches • Labels • Covers",
    icon: <Layers size={25} />,
  },
  {
    title: "Machinery",
    count: "25 Vendors",
    items: "Parts • Rollers • Tools",
    icon: <Settings size={25} />,
  },
  {
    title: "Services",
    count: "35 Vendors",
    items: "Transport • Maintenance",
    icon: <Truck size={25} />,
  },
];

const performanceData = [
  {
    name: "UFlex Packaging",
    category: "PET Film Supplier",
    delivery: 90,
    quality: 95,
    payment: 85,
    rating: "4.8",
  },
  {
    name: "Cosmo Films",
    category: "BOPP Film Supplier",
    delivery: 85,
    quality: 92,
    payment: 90,
    rating: "4.6",
  },
  {
    name: "Ester Industries",
    category: "Lamination Material",
    delivery: 78,
    quality: 88,
    payment: 80,
    rating: "4.2",
  },
];

const initialSuppliers = [
  {
    id: 1,
    name: "UFlex Packaging",
    material: "PET Film",
    location: "Mumbai",
    rating: "4.8",
    credit: "30 Days",
    payment: "₹5.5L",
    status: "Active",
  },
  {
    id: 2,
    name: "Cosmo Films",
    material: "BOPP Film",
    location: "Delhi",
    rating: "4.6",
    credit: "45 Days",
    payment: "₹3.2L",
    status: "Active",
  },
  {
    id: 3,
    name: "Ester Industries",
    material: "Lamination Film",
    location: "Hyderabad",
    rating: "4.2",
    credit: "30 Days",
    payment: "₹1.5L",
    status: "Pending",
  },
  {
    id: 4,
    name: "Jindal Poly Films",
    material: "Polyester Film",
    location: "Pune",
    rating: "4.5",
    credit: "60 Days",
    payment: "₹2.1L",
    status: "Active",
  },
];

const wizardSteps = [
  "Company Details",
  "Contact Details",
  "Material Supply",
  "Payment Details",
  "Review",
];

const emptyForm = {
  company: "",
  gst: "",
  category: "Raw Material",
  contact: "",
  mobile: "",
  email: "",
  material: "",
  city: "",
  credit: "",
  bank: "",
};

function Suppliers() {
  const [suppliers, setSuppliers] = useState(initialSuppliers);

  // Modals
  const [wizardOpen, setWizardOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  
  // Selected Data
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [editId, setEditId] = useState(null);
  
  // Wizard Form State
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  // Filters
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const cities = [
    "All",
    ...new Set(suppliers.map((supplier) => supplier.location)),
  ];

  const filteredSuppliers = suppliers.filter((supplier) => {
    const searchValue = search.toLowerCase();
    const matchesSearch =
      supplier.name.toLowerCase().includes(searchValue) ||
      supplier.material.toLowerCase().includes(searchValue);
    const matchesCity =
      cityFilter === "All" || supplier.location === cityFilter;
    const matchesStatus =
      statusFilter === "All" || supplier.status === statusFilter;

    return matchesSearch && matchesCity && matchesStatus;
  });

  // Handlers
  const openAddWizard = () => {
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
    setActiveStep(0);
    setWizardOpen(true);
  };

  const openEditWizard = (supplier) => {
    setEditId(supplier.id);
    setFormData({
      company: supplier.name,
      gst: "",
      category: "Raw Material",
      contact: "",
      mobile: "",
      email: "",
      material: supplier.material,
      city: supplier.location,
      credit: supplier.credit,
      bank: "",
    });
    setFormErrors({});
    setActiveStep(0);
    setWizardOpen(true);
  };

  const closeWizard = () => {
    setWizardOpen(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const nextStep = () => setActiveStep((prev) => prev + 1);
  const backStep = () => setActiveStep((prev) => prev - 1);

  const saveSupplier = () => {
    if (editId) {
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === editId
            ? { ...s, name: formData.company, material: formData.material, location: formData.city, credit: formData.credit }
            : s
        )
      );
    } else {
      setSuppliers((prev) => [
        {
          id: Date.now(),
          name: formData.company,
          material: formData.material,
          location: formData.city,
          rating: "New",
          credit: formData.credit || "30 Days",
          payment: "₹0",
          status: "Pending",
        },
        ...prev,
      ]);
    }
    closeWizard();
  };

  const confirmDelete = () => {
    setSuppliers((prev) => prev.filter((s) => s.id !== selectedSupplier.id));
    setDeleteOpen(false);
  };

  return (
    <div className="supplier-page">
      {/* HEADER */}
      <div className="supplier-top">
        <div className="supplier-title-wrap">
          <div className="supplier-title-icon">
            <Truck size={26} />
          </div>
          <div>
            <h1>Supplier Management</h1>
            <p>Manage vendors, materials and supplier performance</p>
          </div>
        </div>

        <button className="add-supplier-btn" onClick={openAddWizard}>
          <Plus size={18} />
          Add Supplier
        </button>
      </div>

      {/* OVERVIEW (Redesigned matching Customers) */}
      <div className="supplier-overview">
        {overviewData.map((item, index) => (
          <div className={`overview-card ${item.colorClass}`} key={index}>
            <div className="overview-icon">{item.icon}</div>
            <div>
              <span>{item.title}</span>
              <h2>{item.value}</h2>
              <small>{item.description}</small>
            </div>
          </div>
        ))}
      </div>

      {/* MIDDLE SECTION */}
      <div className="supplier-middle">
        {/* Categories */}
        <div className="supplier-category-panel">
          <h3>Supplier Categories</h3>
          {categoriesData.map((item, index) => (
            <div className="category-card" key={index}>
              <div className="category-icon">{item.icon}</div>
              <div>
                <h4>{item.title}</h4>
                <p>{item.count}</p>
                <span>{item.items}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Performance */}
        <div className="supplier-performance">
          <div className="performance-header">
            <h3>Supplier Performance</h3>
            <TrendingUp size={22} className="trend-icon" />
          </div>

          {performanceData.map((supplier, index) => (
            <div className="performance-card" key={index}>
              <div className="supplier-name">
                <div>
                  <h4>{supplier.name}</h4>
                  <p>{supplier.category}</p>
                </div>
                <div className="rating">
                  <Award size={18} />
                  {supplier.rating}
                </div>
              </div>

              {/* Progress Bars with individual colors */}
              <div className="performance-progress">
                <div className="progress-label">
                  <span>Delivery</span>
                  <strong>{supplier.delivery}%</strong>
                </div>
                <div className="progress-background">
                  <div className="progress-fill delivery" style={{ width: `${supplier.delivery}%` }} />
                </div>
              </div>

              <div className="performance-progress">
                <div className="progress-label">
                  <span>Quality</span>
                  <strong>{supplier.quality}%</strong>
                </div>
                <div className="progress-background">
                  <div className="progress-fill quality" style={{ width: `${supplier.quality}%` }} />
                </div>
              </div>

              <div className="performance-progress">
                <div className="progress-label">
                  <span>Payment</span>
                  <strong>{supplier.payment}%</strong>
                </div>
                <div className="progress-background">
                  <div className="progress-fill payment" style={{ width: `${supplier.payment}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DIRECTORY GRID */}
      <div className="supplier-directory">
        <div className="directory-header">
          <h3>Supplier Directory</h3>
          <p>{filteredSuppliers.length} registered vendors</p>
        </div>

        <div className="supplier-grid">
          {filteredSuppliers.map((supplier) => (
            <div className="vendor-card" key={supplier.id}>
              <div className="vendor-top">
                <div>
                  <h4>{supplier.name}</h4>
                  <span className={`status-badge ${supplier.status.toLowerCase()}`}>
                    {supplier.status}
                  </span>
                </div>
                <div className="rating-box">
                  <Star size={14} />
                  {supplier.rating}
                </div>
              </div>

              <div className="vendor-info">
                <p>
                  <Package size={16} />
                  {supplier.material}
                </p>
                <p>
                  <MapPin size={16} />
                  {supplier.location}
                </p>
              </div>

              <div className="vendor-finance">
                <div>
                  <label>Credit Terms</label>
                  <strong>{supplier.credit}</strong>
                </div>
                <div>
                  <label>Payments</label>
                  <strong>{supplier.payment}</strong>
                </div>
              </div>

              <div className="vendor-actions">
                <button
                  className="v-btn view"
                  onClick={() => {
                    setSelectedSupplier(supplier);
                    setProfileOpen(true);
                  }}
                >
                  <Eye size={17} />
                </button>
                <button
                  className="v-btn edit"
                  onClick={() => openEditWizard(supplier)}
                >
                  <Pencil size={17} />
                </button>
                <button
                  className="v-btn delete"
                  onClick={() => {
                    setSelectedSupplier(supplier);
                    setDeleteOpen(true);
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* WIZARD MODAL */}
      {wizardOpen &&
        createPortal(
          <div className="sup-modal-overlay" onClick={closeWizard}>
            <div className="sup-modal wizard-modal" onClick={(e) => e.stopPropagation()}>
              <div className="sup-modal-header">
                <div>
                  <h2>{editId ? "Edit Supplier" : "Add New Supplier"}</h2>
                  <p>Register vendor materials, contact, and financial details.</p>
                </div>
                <button className="sup-modal-close" onClick={closeWizard}>
                  <X size={19} />
                </button>
              </div>

              <div className="wizard-stepper">
                {wizardSteps.map((step, idx) => (
                  <div
                    key={step}
                    className={`step ${idx === activeStep ? "active" : ""} ${
                      idx < activeStep ? "completed" : ""
                    }`}
                  >
                    <div className="step-circle">
                      {idx < activeStep ? <Check size={14} /> : idx + 1}
                    </div>
                    <span>{step}</span>
                  </div>
                ))}
              </div>

              <div className="wizard-content">
                {activeStep === 0 && (
                  <div className="step-panel">
                    <h3>Company Details</h3>
                    <div className="sup-form-grid">
                      <div className="sup-form-group">
                        <label>Company Name <span>*</span></label>
                        <input
                          name="company"
                          value={formData.company}
                          onChange={handleFormChange}
                          placeholder="e.g. UFlex Packaging"
                        />
                      </div>
                      <div className="sup-form-group">
                        <label>GST Number</label>
                        <input
                          name="gst"
                          value={formData.gst}
                          onChange={handleFormChange}
                          placeholder="29AAAAA0000A1Z5"
                        />
                      </div>
                      <div className="sup-form-group">
                        <label>Category</label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleFormChange}
                        >
                          <option>Raw Material</option>
                          <option>Packaging</option>
                          <option>Machinery</option>
                          <option>Services</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="step-panel">
                    <h3>Contact Details</h3>
                    <div className="sup-form-grid">
                      <div className="sup-form-group">
                        <label>Contact Person</label>
                        <input
                          name="contact"
                          value={formData.contact}
                          onChange={handleFormChange}
                          placeholder="Full Name"
                        />
                      </div>
                      <div className="sup-form-group">
                        <label>Mobile Number</label>
                        <input
                          name="mobile"
                          value={formData.mobile}
                          onChange={handleFormChange}
                          placeholder="10-digit mobile"
                        />
                      </div>
                      <div className="sup-form-group">
                        <label>Email Address</label>
                        <input
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleFormChange}
                          placeholder="contact@company.com"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="step-panel">
                    <h3>Material Supply</h3>
                    <div className="sup-form-grid">
                      <div className="sup-form-group">
                        <label>Material Supplied</label>
                        <input
                          name="material"
                          value={formData.material}
                          onChange={handleFormChange}
                          placeholder="e.g. PET Film, BOPP"
                        />
                      </div>
                      <div className="sup-form-group">
                        <label>City / Location</label>
                        <input
                          name="city"
                          value={formData.city}
                          onChange={handleFormChange}
                          placeholder="e.g. Mumbai"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="step-panel">
                    <h3>Payment Details</h3>
                    <div className="sup-form-grid">
                      <div className="sup-form-group">
                        <label>Credit Terms</label>
                        <select
                          name="credit"
                          value={formData.credit}
                          onChange={handleFormChange}
                        >
                          <option>Advance</option>
                          <option>15 Days</option>
                          <option>30 Days</option>
                          <option>45 Days</option>
                          <option>60 Days</option>
                        </select>
                      </div>
                      <div className="sup-form-group">
                        <label>Bank Name</label>
                        <input
                          name="bank"
                          value={formData.bank}
                          onChange={handleFormChange}
                          placeholder="e.g. HDFC Bank"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 4 && (
                  <div className="step-panel">
                    <h3>Review Information</h3>
                    <div className="review-box">
                      <div className="review-row">
                        <span>Company</span>
                        <strong>{formData.company || "-"}</strong>
                      </div>
                      <div className="review-row">
                        <span>Material</span>
                        <strong>{formData.material || "-"}</strong>
                      </div>
                      <div className="review-row">
                        <span>City</span>
                        <strong>{formData.city || "-"}</strong>
                      </div>
                      <div className="review-row">
                        <span>Credit Terms</span>
                        <strong>{formData.credit || "-"}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="sup-modal-footer">
                <button className="sup-cancel" onClick={closeWizard}>
                  Cancel
                </button>
                <div className="wizard-actions">
                  {activeStep > 0 && (
                    <button className="sup-cancel" onClick={backStep}>
                      Back
                    </button>
                  )}
                  {activeStep < wizardSteps.length - 1 ? (
                    <button className="sup-save" onClick={nextStep}>
                      Next Step
                    </button>
                  ) : (
                    <button className="sup-save" onClick={saveSupplier}>
                      {editId ? "Update Supplier" : "Save Supplier"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* PROFILE MODAL */}
      {profileOpen && selectedSupplier &&
        createPortal(
          <div className="sup-modal-overlay" onClick={() => setProfileOpen(false)}>
            <div className="sup-modal profile-modal" onClick={(e) => e.stopPropagation()}>
              <div className="profile-header">
                <div>
                  <h2>{selectedSupplier.name}</h2>
                  <p>{selectedSupplier.material} Supplier | {selectedSupplier.location}</p>
                </div>
                <div className="supplier-rating-badge">
                  <Star size={18} />
                  {selectedSupplier.rating}
                </div>
              </div>

              <div className="profile-cards">
                <div className="p-card">
                  <Building2 size={22} />
                  <h3>Company</h3>
                  <p>{selectedSupplier.name}</p>
                </div>
                <div className="p-card">
                  <Package size={22} />
                  <h3>Materials</h3>
                  <p>{selectedSupplier.material}</p>
                </div>
                <div className="p-card">
                  <IndianRupee size={22} />
                  <h3>Outstanding</h3>
                  <p>{selectedSupplier.payment}</p>
                </div>
                <div className="p-card">
                  <Truck size={22} />
                  <h3>Delivery</h3>
                  <p>90% On Time</p>
                </div>
              </div>

              <div className="ai-insight-box">
                <div className="ai-title">
                  <BrainCircuit size={22} />
                  <h3>AI Supplier Insights</h3>
                </div>
                <div className="ai-grid">
                  <div>
                    <h4>Demand Prediction</h4>
                    <p>Material requirement will increase by 15% next month.</p>
                  </div>
                  <div>
                    <h4>Supplier Risk</h4>
                    <p>Low risk. Delivery performance is stable.</p>
                  </div>
                  <div>
                    <h4>Recommendation</h4>
                    <p>Increase purchase allocation by 10%.</p>
                  </div>
                </div>
              </div>

              <div className="purchase-section">
                <h3>Recent Purchases</h3>
                <div className="table-responsive">
                  <table className="profile-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Material</th>
                        <th>Quantity</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>06 Aug 2026</td>
                        <td>{selectedSupplier.material}</td>
                        <td>5 Tons</td>
                        <td>₹8,50,000</td>
                      </tr>
                      <tr>
                        <td>28 July 2026</td>
                        <td>{selectedSupplier.material}</td>
                        <td>3 Tons</td>
                        <td>₹4,20,000</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="sup-modal-footer">
                <button className="sup-cancel" onClick={() => setProfileOpen(false)}>
                  Close
                </button>
                <button className="sup-save" onClick={() => {
                  setProfileOpen(false);
                  openEditWizard(selectedSupplier);
                }}>
                  <Pencil size={16} />
                  Edit Profile
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* DELETE MODAL */}
      {deleteOpen && selectedSupplier &&
        createPortal(
          <div className="sup-modal-overlay" onClick={() => setDeleteOpen(false)}>
            <div className="sup-modal delete-modal" onClick={(e) => e.stopPropagation()}>
              <div className="sup-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <h3>Delete this supplier?</h3>
              <p>
                <b>{selectedSupplier.name}</b> will be permanently removed from the vendor directory. This cannot be undone.
              </p>
              <div className="sup-modal-footer center">
                <button className="sup-cancel" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </button>
                <button className="sup-danger" onClick={confirmDelete}>
                  <Trash2 size={16} />
                  Delete Supplier
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default Suppliers;