import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Eye,
  Pencil,
  MoreVertical,
  CheckCircle,
  AlertTriangle,
  XCircle,
  X,
  Trash2,
  Building2,
  Phone,
  IndianRupee,
  MapPin,
} from "lucide-react";

import "./Customers.css";

const initialCustomers = [
  {
    id: 1,
    code: "CUS-001",
    company: "ITC Limited",
    customerType: "Distributor",
    contact: "Rahul Sharma",
    designation: "Procurement Manager",
    mobile: "9876543210",
    email: "rahul@itc.in",
    gst: "29AAACI1234A1Z5",
    pan: "AAACI1234A",
    address: "ITC Campus, Marathahalli",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560037",
    credit: 1000000,
    outstanding: 250000,
    payment: "30 Days",
    orderDate: "02 Aug 2026",
    status: "Active",
  },
  {
    id: 2,
    code: "CUS-002",
    company: "Nestle India",
    customerType: "Manufacturer",
    contact: "Priya Mehta",
    designation: "Supply Chain Head",
    mobile: "9988776655",
    email: "priya.mehta@in.nestle.com",
    gst: "27AAACN9876M1Z2",
    pan: "AAACN9876M",
    address: "Nestle House, Andheri East",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400093",
    credit: 1500000,
    outstanding: 120000,
    payment: "45 Days",
    orderDate: "25 Jul 2026",
    status: "Active",
  },
  {
    id: 3,
    code: "CUS-003",
    company: "Britannia Industries",
    customerType: "Distributor",
    contact: "Kiran Reddy",
    designation: "Purchasing Officer",
    mobile: "9871234567",
    email: "kiran.reddy@britannia.co.in",
    gst: "36AACCB1122P1Z9",
    pan: "AACCB1122P",
    address: "Britannia IT Park, Madhapur",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500081",
    credit: 800000,
    outstanding: 450000,
    payment: "15 Days",
    orderDate: "20 Jul 2026",
    status: "Pending",
  },
  {
    id: 4,
    code: "CUS-004",
    company: "Balaji Wafers",
    customerType: "Retailer",
    contact: "Nilesh Patel",
    designation: "Owner",
    mobile: "9001122334",
    email: "nilesh@balajiwafers.com",
    gst: "24AACCB8899D1Z6",
    pan: "AACCB8899D",
    address: "GIDC Industrial Estate",
    city: "Rajkot",
    state: "Gujarat",
    pincode: "360003",
    credit: 1200000,
    outstanding: 0,
    payment: "Advance",
    orderDate: "15 Jul 2026",
    status: "Active",
  },
  {
    id: 5,
    code: "CUS-005",
    company: "Varkala Coffee Roasters",
    customerType: "Exporter",
    contact: "Ramya Nair",
    designation: "Operations Manager",
    mobile: "9988998877",
    email: "ramya@varkalacoffee.com",
    gst: "37ABCDE1234F1Z5",
    pan: "ABCDE1234F",
    address: "Beach Road",
    city: "Visakhapatnam",
    state: "Andhra Pradesh",
    pincode: "530003",
    credit: 500000,
    outstanding: 75000,
    payment: "30 Days",
    orderDate: "10 Jul 2026",
    status: "Inactive",
  },
];

const CUSTOMER_TYPES = ["Manufacturer", "Distributor", "Retailer", "Exporter"];
const PAYMENT_TERMS = ["Advance", "15 Days", "30 Days", "45 Days", "60 Days"];
const STATUSES = ["Active", "Pending", "Inactive"];

const emptyForm = {
  company: "",
  code: "",
  customerType: "Retailer",
  gst: "",
  pan: "",
  contact: "",
  designation: "",
  mobile: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  credit: "",
  payment: "30 Days",
  status: "Active",
};

function Customers() {
  const [customerList, setCustomerList] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Form & Modal States
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);

  const cities = [
    "All",
    ...new Set(customerList.map((customer) => customer.city)),
  ];

  const filteredCustomers = useMemo(() => {
    return customerList.filter((customer) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        customer.company.toLowerCase().includes(searchValue) ||
        customer.code.toLowerCase().includes(searchValue) ||
        customer.contact.toLowerCase().includes(searchValue) ||
        customer.gst.toLowerCase().includes(searchValue);

      const matchesCity =
        cityFilter === "All" || customer.city === cityFilter;

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      return matchesSearch && matchesCity && matchesStatus;
    });
  }, [customerList, search, cityFilter, statusFilter]);

  const activeCount = customerList.filter((c) => c.status === "Active").length;
  const pendingCount = customerList.filter((c) => c.status === "Pending").length;
  const inactiveCount = customerList.filter((c) => c.status === "Inactive").length;

  const getStatusIcon = (status) => {
    if (status === "Active") return <CheckCircle size={15} />;
    if (status === "Pending") return <AlertTriangle size={15} />;
    return <XCircle size={15} />;
  };

  // Form Handlers
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    if (!formData.company.trim()) errors.company = "Enter company name";
    if (!formData.code.trim()) errors.code = "Enter customer code";
    if (!formData.contact.trim()) errors.contact = "Enter contact person";
    if (!formData.mobile.trim()) errors.mobile = "Enter mobile number";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openCreateForm = () => {
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = (customer) => {
    setMenuOpenId(null);
    setEditId(customer.id);
    setFormData({
      company: customer.company,
      code: customer.code,
      customerType: customer.customerType,
      gst: customer.gst,
      pan: customer.pan,
      contact: customer.contact,
      designation: customer.designation,
      mobile: customer.mobile,
      email: customer.email,
      address: customer.address,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
      credit: customer.credit,
      payment: customer.payment,
      status: customer.status,
    });
    setFormErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setFormData(emptyForm);
    setFormErrors({});
  };

  const submitForm = (event) => {
    event.preventDefault();
    if (!validate()) return;

    if (editId) {
      setCustomerList((prev) =>
        prev.map((c) =>
          c.id === editId
            ? {
                ...c,
                ...formData,
                credit: Number(formData.credit || 0),
              }
            : c,
        ),
      );
    } else {
      const newCustomer = {
        id: Date.now(),
        ...formData,
        credit: Number(formData.credit || 0),
        outstanding: 0,
        orderDate: "New",
      };
      setCustomerList((prev) => [newCustomer, ...prev]);
    }
    closeForm();
  };

  const itemToDelete = customerList.find((c) => c.id === deleteId);

  const confirmDelete = () => {
    setCustomerList((prev) => prev.filter((c) => c.id !== deleteId));
    setDeleteId(null);
  };

  const toggleStatus = (id, currentStatus) => {
    const newStatus = currentStatus === "Inactive" ? "Active" : "Inactive";
    setCustomerList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c)),
    );
    setMenuOpenId(null);
  };

  return (
    <div className="customers-page">
      {/* Header */}
      <div className="customers-header">
        <div className="customers-title">
          <div className="customers-title-icon">
            <Users size={26} />
          </div>

          <div>
            <h1>Customer Master</h1>
            <p>Manage customer information, credit limits and business partners</p>
          </div>
        </div>

        <button className="add-customer-btn" onClick={openCreateForm}>
          <UserPlus size={18} />
          Add Customer
        </button>
      </div>

      {/* Statistics */}
      <div className="customer-stats">
        <div className="customer-stat-card blue">
          <div className="stat-icon">
            <Users size={21} />
          </div>
          <div>
            <span>Total Customers</span>
            <strong>{customerList.length}</strong>
            <small>Registered partners</small>
          </div>
        </div>

        <div className="customer-stat-card green">
          <div className="stat-icon">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Active</span>
            <strong>{activeCount}</strong>
            <small>Ordering regularly</small>
          </div>
        </div>

        <div className="customer-stat-card orange">
          <div className="stat-icon">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
            <small>Awaiting approval</small>
          </div>
        </div>

        <div className="customer-stat-card red">
          <div className="stat-icon">
            <XCircle size={21} />
          </div>
          <div>
            <span>Inactive</span>
            <strong>{inactiveCount}</strong>
            <small>No recent orders</small>
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="customers-table-card">
        <div className="customers-toolbar">
          <div>
            <h2>Customers Map</h2>
            <p>{filteredCustomers.length} records displayed</p>
          </div>

          <div className="customers-actions">
            <div className="customer-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by name, GST..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="customer-filter">
              <Filter size={17} />
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              >
                {cities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <select
              className="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="customers-table-wrapper">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Contact Person</th>
                <th>City</th>
                <th>GST / Tax ID</th>
                <th>Credit Limit</th>
                <th>Outstanding</th>
                <th>Last Order</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <div className="company-cell">
                      <div className="company-mini-icon">
                        <Building2 size={18} />
                      </div>
                      <div>
                        <strong>{customer.company}</strong>
                        <span>{customer.code}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="contact-cell">
                      <strong>{customer.contact}</strong>
                      <span>{customer.mobile}</span>
                    </div>
                  </td>

                  <td>
                    <span className="location-text">
                      <MapPin size={12} />
                      {customer.city}
                    </span>
                  </td>

                  <td>
                    <span className="gst-badge">{customer.gst || "-"}</span>
                  </td>

                  <td>
                    <strong className="money-text">
                      ₹{customer.credit.toLocaleString("en-IN")}
                    </strong>
                  </td>

                  <td>
                    <strong
                      className={`money-text ${
                        customer.outstanding > 0 ? "due" : ""
                      }`}
                    >
                      ₹{customer.outstanding.toLocaleString("en-IN")}
                    </strong>
                  </td>

                  <td>
                    <span className="date-text">{customer.orderDate}</span>
                  </td>

                  <td>
                    <span
                      className={`customer-status ${customer.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {getStatusIcon(customer.status)}
                      {customer.status}
                    </span>
                  </td>

                  <td>
                    <div className="customer-row-actions">
                      <button
                        title="View Customer"
                        className="row-action view"
                        onClick={() => setViewItem(customer)}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title="Edit Customer"
                        className="row-action edit"
                        onClick={() => openEditForm(customer)}
                      >
                        <Pencil size={17} />
                      </button>

                      <div className="customer-more-wrap">
                        <button
                          title="More"
                          className="row-action more"
                          onClick={() =>
                            setMenuOpenId(
                              menuOpenId === customer.id ? null : customer.id,
                            )
                          }
                        >
                          <MoreVertical size={17} />
                        </button>

                        {menuOpenId === customer.id && (
                          <>
                            <div
                              className="customer-menu-backdrop"
                              onClick={() => setMenuOpenId(null)}
                            />
                            <div className="customer-menu">
                              <button
                                onClick={() =>
                                  toggleStatus(customer.id, customer.status)
                                }
                              >
                                {customer.status === "Inactive" ? (
                                  <CheckCircle size={13} />
                                ) : (
                                  <XCircle size={13} />
                                )}
                                Mark as{" "}
                                {customer.status === "Inactive"
                                  ? "Active"
                                  : "Inactive"}
                              </button>
                              <button
                                className="danger"
                                onClick={() => {
                                  setDeleteId(customer.id);
                                  setMenuOpenId(null);
                                }}
                              >
                                <Trash2 size={13} />
                                Delete Customer
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredCustomers.length === 0 && (
            <div className="customers-empty">
              <Users size={42} />
              <h3>No customers found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showForm &&
        createPortal(
          <div className="customer-modal-overlay" onClick={closeForm}>
            <div
              className="customer-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="customer-modal-header">
                <div>
                  <h2>{editId ? "Edit Customer" : "Add New Customer"}</h2>
                  <p>Register business partners and financial terms.</p>
                </div>
                <button className="customer-modal-close" onClick={closeForm}>
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={submitForm} noValidate>
                <div className="customer-form-section">
                  <h3>Company Information</h3>
                  <div className="customer-form-grid">
                    <div className="customer-form-group">
                      <label>
                        Company Name <span>*</span>
                      </label>
                      <input
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="e.g. Balaji Wafers"
                        className={formErrors.company ? "field-error" : ""}
                      />
                      {formErrors.company && (
                        <small className="error-text">
                          {formErrors.company}
                        </small>
                      )}
                    </div>

                    <div className="customer-form-group">
                      <label>
                        Customer Code <span>*</span>
                      </label>
                      <input
                        name="code"
                        value={formData.code}
                        onChange={handleChange}
                        placeholder="e.g. CUS-009"
                        className={formErrors.code ? "field-error" : ""}
                      />
                      {formErrors.code && (
                        <small className="error-text">{formErrors.code}</small>
                      )}
                    </div>

                    <div className="customer-form-group">
                      <label>Customer Type</label>
                      <select
                        name="customerType"
                        value={formData.customerType}
                        onChange={handleChange}
                      >
                        {CUSTOMER_TYPES.map((cat) => (
                          <option key={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div className="customer-form-group">
                      <label>GST Number</label>
                      <input
                        name="gst"
                        value={formData.gst}
                        onChange={handleChange}
                        placeholder="29AAAAA0000A1Z5"
                      />
                    </div>
                  </div>
                </div>

                <div className="customer-form-section">
                  <h3>Contact & Address</h3>
                  <div className="customer-form-grid">
                    <div className="customer-form-group">
                      <label>
                        Contact Person <span>*</span>
                      </label>
                      <input
                        name="contact"
                        value={formData.contact}
                        onChange={handleChange}
                        placeholder="Full Name"
                        className={formErrors.contact ? "field-error" : ""}
                      />
                      {formErrors.contact && (
                        <small className="error-text">
                          {formErrors.contact}
                        </small>
                      )}
                    </div>

                    <div className="customer-form-group">
                      <label>
                        Mobile Number <span>*</span>
                      </label>
                      <input
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        placeholder="10-digit mobile"
                        className={formErrors.mobile ? "field-error" : ""}
                      />
                      {formErrors.mobile && (
                        <small className="error-text">
                          {formErrors.mobile}
                        </small>
                      )}
                    </div>

                    <div className="customer-form-group">
                      <label>Email Address</label>
                      <input
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="contact@company.com"
                      />
                    </div>

                    <div className="customer-form-group">
                      <label>City</label>
                      <input
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="e.g. Mumbai"
                      />
                    </div>
                  </div>
                </div>

                <div className="customer-form-section">
                  <h3>Financial Settings</h3>
                  <div className="customer-form-grid">
                    <div className="customer-form-group">
                      <label>Credit Limit (₹)</label>
                      <input
                        type="number"
                        name="credit"
                        min="0"
                        value={formData.credit}
                        onChange={handleChange}
                        placeholder="0"
                      />
                    </div>

                    <div className="customer-form-group">
                      <label>Payment Terms</label>
                      <select
                        name="payment"
                        value={formData.payment}
                        onChange={handleChange}
                      >
                        {PAYMENT_TERMS.map((pt) => (
                          <option key={pt}>{pt}</option>
                        ))}
                      </select>
                    </div>

                    <div className="customer-form-group">
                      <label>Account Status</label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="customer-modal-footer">
                  <button
                    type="button"
                    className="customer-cancel"
                    onClick={closeForm}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="customer-save">
                    <Users size={16} />
                    {editId ? "Save Changes" : "Add Customer"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* VIEW MODAL */}
      {viewItem &&
        createPortal(
          <div
            className="customer-modal-overlay"
            onClick={() => setViewItem(null)}
          >
            <div
              className="customer-modal customer-view-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="customer-modal-header">
                <div>
                  <h2>{viewItem.company}</h2>
                  <p>{viewItem.code}</p>
                </div>
                <button
                  className="customer-modal-close"
                  onClick={() => setViewItem(null)}
                >
                  <X size={19} />
                </button>
              </div>

              <div className="customer-view-grid">
                <div className="customer-view-row">
                  <span>Type</span>
                  <strong>{viewItem.customerType}</strong>
                </div>
                <div className="customer-view-row">
                  <span>GST Number</span>
                  <strong>{viewItem.gst || "-"}</strong>
                </div>
                <div className="customer-view-row">
                  <span>Contact Person</span>
                  <strong>
                    {viewItem.contact} ({viewItem.designation || "N/A"})
                  </strong>
                </div>
                <div className="customer-view-row">
                  <span>Contact Details</span>
                  <strong>
                    <Phone size={12} style={{ marginRight: 4 }} />
                    {viewItem.mobile}
                  </strong>
                </div>
                <div className="customer-view-row">
                  <span>Location</span>
                  <strong>
                    {viewItem.city}, {viewItem.state}
                  </strong>
                </div>
                <div className="customer-view-row">
                  <span>Payment Terms</span>
                  <strong>{viewItem.payment}</strong>
                </div>
                <div className="customer-view-row">
                  <span>Credit Limit</span>
                  <strong style={{ color: "var(--cu-blue-2)" }}>
                    ₹{Number(viewItem.credit).toLocaleString("en-IN")}
                  </strong>
                </div>
                <div className="customer-view-row">
                  <span>Outstanding Balance</span>
                  <strong
                    style={{
                      color:
                        viewItem.outstanding > 0 ? "var(--cu-rose-2)" : "inherit",
                    }}
                  >
                    ₹{Number(viewItem.outstanding).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <div className="customer-modal-footer">
                <button
                  className="customer-cancel"
                  onClick={() => setViewItem(null)}
                >
                  Close
                </button>
                <button
                  className="customer-save"
                  onClick={() => {
                    openEditForm(viewItem);
                    setViewItem(null);
                  }}
                >
                  <Pencil size={16} />
                  Edit Customer
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* DELETE CONFIRM MODAL */}
      {deleteId &&
        createPortal(
          <div
            className="customer-modal-overlay"
            onClick={() => setDeleteId(null)}
          >
            <div
              className="customer-modal customer-confirm-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="customer-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <h3>Delete this customer?</h3>
              <p>
                {itemToDelete?.code} — {itemToDelete?.company} will be
                permanently removed. This can&rsquo;t be undone.
              </p>
              <div className="customer-modal-footer center">
                <button
                  className="customer-cancel"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </button>
                <button className="customer-danger" onClick={confirmDelete}>
                  <Trash2 size={16} />
                  Delete Customer
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default Customers;