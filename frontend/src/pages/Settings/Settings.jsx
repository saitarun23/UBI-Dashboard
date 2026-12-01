import React, { useState } from "react";

import {
  Building2,
  Users,
  Bell,
  Factory,
  Boxes,
  Truck,
  ShieldCheck,
  Settings as SettingsIcon,
  Save,
  RotateCcw,
  Mail,
  Phone,
  MapPin,
  UserRound,
  Lock,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import "./Settings.css";

const settingSections = [
  {
    id: "company",
    title: "Company Profile",
    description: "Manage your company information",
    icon: <Building2 />,
  },
  {
    id: "users",
    title: "Users & Roles",
    description: "Manage users and access permissions",
    icon: <Users />,
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Configure system notifications",
    icon: <Bell />,
  },
  {
    id: "production",
    title: "Production",
    description: "Production workflow settings",
    icon: <Factory />,
  },
  {
    id: "inventory",
    title: "Inventory",
    description: "Stock and material settings",
    icon: <Boxes />,
  },
  {
    id: "dispatch",
    title: "Dispatch",
    description: "Delivery and shipment settings",
    icon: <Truck />,
  },
  {
    id: "quality",
    title: "Quality Control",
    description: "Inspection and quality settings",
    icon: <ShieldCheck />,
  },
];

const users = [
  {
    name: "Urmila Bhupathiraju",
    email: "admin@ubindustries.com",
    role: "Administrator",
    status: "Active",
    initials: "ST",
  },
  {
    name: "Management User",
    email: "user@ubindustries.com",
    role: "Management",
    status: "Active",
    initials: "RB",
  },
  {
    name: "Production Manager",
    email: "production@ubindustries.com",
    role: "Production Manager",
    status: "Active",
    initials: "PM",
  },
  {
    name: "Dispatch Manager",
    email: "dispatch@ubindustries.com",
    role: "Dispatch Manager",
    status: "Active",
    initials: "DM",
  },
];

function Settings() {
  const [activeSection, setActiveSection] = useState("company");

  const [company, setCompany] = useState({
    name: "UB Industries",
    legalName: "Urmila Bhupathiraju Industries",
    industry: "Flexible Roto Print & Pack",
    email: "info@ubindustries.com",
    phone: "+91 98765 43210",
    address: "Industrial Area, Andhra Pradesh, India",
    gst: "37AAAAA0000A1Z5",
    website: "www.ubindustries.com",
  });

  const [notifications, setNotifications] = useState({
    lowStock: true,
    productionDelay: true,
    qualityAlert: true,
    dispatchDelay: true,
    maintenance: true,
    emailReports: false,
  });

  const [productionSettings, setProductionSettings] = useState({
    autoJobNumber: true,
    qualityRequired: true,
    machineTracking: true,
    wastageTracking: true,
  });

  const [inventorySettings, setInventorySettings] = useState({
    lowStockAlert: true,
    negativeStock: false,
    autoReorder: true,
    batchTracking: true,
  });

  const [dispatchSettings, setDispatchSettings] = useState({
    deliveryTracking: true,
    proofRequired: true,
    vehicleTracking: true,
    delayAlerts: true,
  });

  const [qualitySettings, setQualitySettings] = useState({
    inspectionRequired: true,
    defectTracking: true,
    rejectionApproval: true,
    qualityAlerts: true,
  });

  const [saved, setSaved] = useState(false);

  const handleCompanyChange = (event) => {
    const { name, value } = event.target;

    setCompany((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const toggleSetting = (setter, key) => {
    setter((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleSave = () => {
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  const renderToggle = (label, description, value, setter, key) => {
    return (
      <div className="setting-toggle-row">
        <div className="toggle-information">
          <strong>{label}</strong>

          <span>{description}</span>
        </div>

        <button
          type="button"
          className={`toggle-switch ${value ? "enabled" : ""}`}
          onClick={() => toggleSetting(setter, key)}
          aria-label={label}
        >
          <span />
        </button>
      </div>
    );
  };

  return (
    <div className="settings-page">
      {/* HEADER */}

      <div className="settings-header">
        <div>
          <div className="settings-label">
            <SettingsIcon size={15} />
            SYSTEM CONFIGURATION
          </div>

          <h1>Settings</h1>

          <p>
            Configure your UBI Industries ERP system and operational
            preferences.
          </p>
        </div>

        <div className="settings-header-status">
          <CheckCircle size={15} />
          System Operational
        </div>
      </div>

      {/* MAIN SETTINGS */}

      <div className="settings-layout">
        {/* LEFT NAVIGATION */}

        <aside className="settings-sidebar">
          <div className="settings-sidebar-title">Settings</div>

          {settingSections.map((section) => (
            <button
              type="button"
              key={section.id}
              className={`settings-nav-item ${
                activeSection === section.id ? "active" : ""
              }`}
              onClick={() => setActiveSection(section.id)}
            >
              <div className="settings-nav-icon">{section.icon}</div>

              <div>
                <strong>{section.title}</strong>

                <span>{section.description}</span>
              </div>
            </button>
          ))}

          <div className="settings-security-box">
            <div className="security-icon">
              <Lock size={17} />
            </div>

            <div>
              <strong>Secure System</strong>

              <span>Your settings are protected.</span>
            </div>
          </div>
        </aside>

        {/* CONTENT */}

        <main className="settings-content">
          {/* COMPANY */}

          {activeSection === "company" && (
            <section className="settings-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon blue">
                  <Building2 />
                </div>

                <div>
                  <h2>Company Profile</h2>

                  <p>Basic information about your organization.</p>
                </div>
              </div>

              <div className="company-overview">
                <div className="company-logo">UBI</div>

                <div>
                  <h3>UB Industries</h3>

                  <p>Flexible Roto Print & Pack</p>

                  <button type="button" className="small-outline-btn">
                    Change Logo
                  </button>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="form-group">
                  <label>Company Name</label>

                  <input
                    name="name"
                    value={company.name}
                    onChange={handleCompanyChange}
                  />
                </div>

                <div className="form-group">
                  <label>Legal Name</label>

                  <input
                    name="legalName"
                    value={company.legalName}
                    onChange={handleCompanyChange}
                  />
                </div>

                <div className="form-group">
                  <label>Industry</label>

                  <input
                    name="industry"
                    value={company.industry}
                    onChange={handleCompanyChange}
                  />
                </div>

                <div className="form-group">
                  <label>GST Number</label>

                  <input
                    name="gst"
                    value={company.gst}
                    onChange={handleCompanyChange}
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Mail size={13} />
                    Email Address
                  </label>

                  <input
                    name="email"
                    value={company.email}
                    onChange={handleCompanyChange}
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Phone size={13} />
                    Phone Number
                  </label>

                  <input
                    name="phone"
                    value={company.phone}
                    onChange={handleCompanyChange}
                  />
                </div>

                <div className="form-group">
                  <label>Website</label>

                  <input
                    name="website"
                    value={company.website}
                    onChange={handleCompanyChange}
                  />
                </div>

                <div className="form-group full">
                  <label>
                    <MapPin size={13} />
                    Company Address
                  </label>

                  <textarea
                    name="address"
                    value={company.address}
                    onChange={handleCompanyChange}
                    rows="3"
                  />
                </div>
              </div>
            </section>
          )}

          {/* USERS */}

          {activeSection === "users" && (
            <section className="settings-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon green">
                  <Users />
                </div>

                <div>
                  <h2>Users & Roles</h2>

                  <p>Manage users who can access the ERP system.</p>
                </div>

                <button className="primary-action">+ Add User</button>
              </div>

              <div className="users-list">
                {users.map((user) => (
                  <div className="user-row" key={user.email}>
                    <div className="user-avatar">{user.initials}</div>

                    <div className="user-details">
                      <strong>{user.name}</strong>

                      <span>{user.email}</span>
                    </div>

                    <span className="role-badge">{user.role}</span>

                    <span className="active-badge">
                      <CheckCircle size={12} />
                      {user.status}
                    </span>

                    <button className="user-action">Edit</button>
                  </div>
                ))}
              </div>

              <div className="permission-info">
                <ShieldCheck size={18} />

                <div>
                  <strong>Role-based access control</strong>

                  <span>
                    Users only see the modules and actions assigned to their
                    role.
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS */}

          {activeSection === "notifications" && (
            <section className="settings-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon orange">
                  <Bell />
                </div>

                <div>
                  <h2>Notifications</h2>

                  <p>
                    Choose which operational alerts the system should generate.
                  </p>
                </div>
              </div>

              <div className="toggle-list">
                {renderToggle(
                  "Low Stock Alerts",
                  "Notify when raw materials fall below reorder level.",
                  notifications.lowStock,
                  setNotifications,
                  "lowStock",
                )}

                {renderToggle(
                  "Production Delay",
                  "Alert managers when production exceeds planned completion time.",
                  notifications.productionDelay,
                  setNotifications,
                  "productionDelay",
                )}

                {renderToggle(
                  "Quality Alerts",
                  "Notify quality managers when inspections fail.",
                  notifications.qualityAlert,
                  setNotifications,
                  "qualityAlert",
                )}

                {renderToggle(
                  "Dispatch Delay",
                  "Alert when shipments are not dispatched on schedule.",
                  notifications.dispatchDelay,
                  setNotifications,
                  "dispatchDelay",
                )}

                {renderToggle(
                  "Maintenance Alerts",
                  "Notify when machines require scheduled maintenance.",
                  notifications.maintenance,
                  setNotifications,
                  "maintenance",
                )}

                {renderToggle(
                  "Email Reports",
                  "Send scheduled management reports through email.",
                  notifications.emailReports,
                  setNotifications,
                  "emailReports",
                )}
              </div>
            </section>
          )}

          {/* PRODUCTION */}

          {activeSection === "production" && (
            <section className="settings-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon purple">
                  <Factory />
                </div>

                <div>
                  <h2>Production Settings</h2>

                  <p>Configure production workflow and tracking.</p>
                </div>
              </div>

              <div className="toggle-list">
                {renderToggle(
                  "Automatic Job Card Number",
                  "Generate job card numbers automatically.",
                  productionSettings.autoJobNumber,
                  setProductionSettings,
                  "autoJobNumber",
                )}

                {renderToggle(
                  "Quality Inspection Required",
                  "Require QC inspection before production completion.",
                  productionSettings.qualityRequired,
                  setProductionSettings,
                  "qualityRequired",
                )}

                {renderToggle(
                  "Machine Tracking",
                  "Track machine usage and production time.",
                  productionSettings.machineTracking,
                  setProductionSettings,
                  "machineTracking",
                )}

                {renderToggle(
                  "Wastage Tracking",
                  "Record production wastage and material losses.",
                  productionSettings.wastageTracking,
                  setProductionSettings,
                  "wastageTracking",
                )}
              </div>

              <div className="info-box">
                <Factory size={18} />

                <div>
                  <strong>Production workflow</strong>

                  <span>
                    Job Cards → Printing → Lamination → Slitting → Pouch Making
                    → Quality Control → Finished Goods
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* INVENTORY */}

          {activeSection === "inventory" && (
            <section className="settings-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon purple">
                  <Boxes />
                </div>

                <div>
                  <h2>Inventory Settings</h2>

                  <p>Configure stock and material management behavior.</p>
                </div>
              </div>

              <div className="toggle-list">
                {renderToggle(
                  "Low Stock Alert",
                  "Show alerts when stock reaches the reorder level.",
                  inventorySettings.lowStockAlert,
                  setInventorySettings,
                  "lowStockAlert",
                )}

                {renderToggle(
                  "Allow Negative Stock",
                  "Allow transactions when available stock is zero.",
                  inventorySettings.negativeStock,
                  setInventorySettings,
                  "negativeStock",
                )}

                {renderToggle(
                  "Automatic Reorder",
                  "Flag materials that need purchase planning.",
                  inventorySettings.autoReorder,
                  setInventorySettings,
                  "autoReorder",
                )}

                {renderToggle(
                  "Batch Tracking",
                  "Track raw material and finished goods batches.",
                  inventorySettings.batchTracking,
                  setInventorySettings,
                  "batchTracking",
                )}
              </div>

              <div className="warning-box">
                <AlertTriangle size={18} />

                <div>
                  <strong>Negative stock is disabled</strong>

                  <span>
                    This prevents inventory quantities from becoming negative.
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* DISPATCH */}

          {activeSection === "dispatch" && (
            <section className="settings-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon orange">
                  <Truck />
                </div>

                <div>
                  <h2>Dispatch Settings</h2>

                  <p>Configure shipment and delivery tracking.</p>
                </div>
              </div>

              <div className="toggle-list">
                {renderToggle(
                  "Delivery Tracking",
                  "Track shipment progress from dispatch to destination.",
                  dispatchSettings.deliveryTracking,
                  setDispatchSettings,
                  "deliveryTracking",
                )}

                {renderToggle(
                  "Delivery Proof Required",
                  "Require proof of delivery before completing an order.",
                  dispatchSettings.proofRequired,
                  setDispatchSettings,
                  "proofRequired",
                )}

                {renderToggle(
                  "Vehicle Tracking",
                  "Track vehicles assigned to dispatch orders.",
                  dispatchSettings.vehicleTracking,
                  setDispatchSettings,
                  "vehicleTracking",
                )}

                {renderToggle(
                  "Delivery Delay Alerts",
                  "Notify dispatch managers about delayed shipments.",
                  dispatchSettings.delayAlerts,
                  setDispatchSettings,
                  "delayAlerts",
                )}
              </div>

              <div className="info-box">
                <Truck size={18} />

                <div>
                  <strong>Dispatch workflow</strong>

                  <span>
                    Sales Order → Dispatch Order → Vehicle Assignment → In
                    Transit → Delivery Proof → Delivered
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* QUALITY */}

          {activeSection === "quality" && (
            <section className="settings-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon red">
                  <ShieldCheck />
                </div>

                <div>
                  <h2>Quality Control</h2>

                  <p>Configure inspection and defect management.</p>
                </div>
              </div>

              <div className="toggle-list">
                {renderToggle(
                  "Inspection Required",
                  "Require inspection before a production batch is approved.",
                  qualitySettings.inspectionRequired,
                  setQualitySettings,
                  "inspectionRequired",
                )}

                {renderToggle(
                  "Defect Tracking",
                  "Record defects and their quantities during inspection.",
                  qualitySettings.defectTracking,
                  setQualitySettings,
                  "defectTracking",
                )}

                {renderToggle(
                  "Rejection Approval",
                  "Require manager approval for rejected batches.",
                  qualitySettings.rejectionApproval,
                  setQualitySettings,
                  "rejectionApproval",
                )}

                {renderToggle(
                  "Quality Alerts",
                  "Generate alerts for failed quality inspections.",
                  qualitySettings.qualityAlerts,
                  setQualitySettings,
                  "qualityAlerts",
                )}
              </div>

              <div className="quality-summary">
                <div>
                  <span>Current Quality Rate</span>

                  <strong>93.9%</strong>
                </div>

                <div>
                  <span>Inspections This Month</span>

                  <strong>428</strong>
                </div>

                <div>
                  <span>Rejected Batches</span>

                  <strong>17</strong>
                </div>
              </div>
            </section>
          )}

          {/* ACTION BAR */}

          <div className="settings-action-bar">
            <button
              type="button"
              className="reset-btn"
              onClick={() => window.location.reload()}
            >
              <RotateCcw size={15} />
              Reset
            </button>

            <button type="button" className="save-btn" onClick={handleSave}>
              {saved ? (
                <>
                  <CheckCircle size={15} />
                  Saved Successfully
                </>
              ) : (
                <>
                  <Save size={15} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Settings;
