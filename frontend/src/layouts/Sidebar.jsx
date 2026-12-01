// Sidebar.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  MapPinned,
  ClipboardCheck,
  Users,
  Factory,
  Package,
  ShoppingCart,
  ClipboardList,
  Boxes,
  FileText,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Warehouse,
  Truck,
  Wrench,
  ShieldCheck,
  BarChart3,
  Activity,
  ArrowLeftRight,
  BrainCircuit,
  Printer,
  Layers,
  Scissors,
  Handshake,
  History,
  X,
} from "lucide-react";

import {
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
} from "@mui/material";

import logo1 from "../assets/images/logo1.png"; // adjust relative path if Sidebar.jsx lives elsewhere

import "./Sidebar.css";

const menuItems = [
  { title: "Dashboard", icon: <LayoutDashboard />, path: "/dashboard", color: "#6366f1" },

  {
    title: "Sales",
    icon: <ShoppingCart />,
    color: "#22c55e",
    children: [
      { title: "Sales Dashboard", icon: <LayoutDashboard />, path: "/sales" },
      { title: "Enquiry", icon: <ClipboardList />, path: "/enquiry" },
      { title: "Quotation", icon: <FileText />, path: "/quotation" },
      { title: "Sales Orders", icon: <ShoppingCart />, path: "/sales-orders" },
    ],
  },
  {
    title: "Masters",
    icon: <Users />,
    color: "#a855f7",
    children: [
      { title: "Customers", icon: <Users />, path: "/customers" },
      { title: "Suppliers", icon: <Handshake />, path: "/suppliers" },
      { title: "Products", icon: <Package />, path: "/products" },
      { title: "Machines", icon: <Factory />, path: "/machines" },
    ],
  },
  {
    title: "Purchase",
    icon: <Boxes />,
    color: "#f59e0b",
    children: [
      { title: "Purchase Request", icon: <ClipboardList />, path: "/purchase-request" },
      { title: "Purchase Orders", icon: <FileText />, path: "/purchase-orders" },
    ],
  },
  { title: "Inventory", icon: <Warehouse />, path: "/inventory", color: "#0ea5e9" },
  {
    title: "Production",
    icon: <Factory />,
    color: "#f97316",
    children: [
      { title: "Production Dashboard", icon: <LayoutDashboard />, path: "/production" },
      { title: "Job Cards", icon: <ClipboardList />, path: "/job-cards" },
      { title: "Printing", icon: <Printer />, path: "/printing" },
      { title: "Lamination", icon: <Layers />, path: "/lamination" },
      { title: "Slitting", icon: <Scissors />, path: "/slitting" },
      { title: "Pouch Making", icon: <Package />, path: "/pouch-making" },
      { title: "Production Reports", icon: <BarChart3 />, path: "/production-reports" },
    ],
  },

  { title: "Quality Control", icon: <ShieldCheck />, path: "/quality", color: "#ec4899" },
  { title: "Dispatch", icon: <Truck />, path: "/dispatch", color: "#14b8a6" },
  { title: "Maintenance", icon: <Wrench />, path: "/maintenance", color: "#84cc16" },
  { title: "Reports", icon: <BarChart3 />, path: "/reports", color: "#d946ef" },
  { title: "Settings", icon: <Settings />, path: "/settings", color: "#64748b" },
];

function Sidebar({
  mobileOpen = false,
  setMobileOpen = () => {},
  collapsed = false,
  setCollapsed = () => {},
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState({});

  const toggleMenu = (title) => {
    setOpen({ ...open, [title]: !open[title] });
  };

  const goTo = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? "show" : ""}`}
        onClick={() => setMobileOpen(false)}
      />

      <div className={`sidebar ${mobileOpen ? "mobile-open" : ""} ${collapsed ? "collapsed" : ""}`}>
        <button className="collapse-toggle" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        <div className="sidebar-scroll">
          <div className="sidebar-logo">
            <img src={logo1} alt="UB Industries" className="logo-img" />

            <div className="logo-text">
              <h3>UB Industries</h3>
              <p>Flexible Roto Print&amp;Pack</p>
            </div>

            <button className="sidebar-close" onClick={() => setMobileOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="sidebar-menu">
            <List>
              {menuItems.map((item, index) => {
                const isChildActive = item.children?.some((c) => c.path === location.pathname);

                if (item.children) {
                  if (collapsed) {
                    // Icon-rail mode: hover reveals a flyout with the sub-items
                    return (
                      <div
                        key={index}
                        className="menu-group collapsed-group"
                        style={{ "--item-color": item.color }}
                      >
                        <ListItemButton className={`menu-item ${isChildActive ? "parent-active" : ""}`}>
                          <span
                            className="icon-chip"
                            style={{ "--chip-bg": `${item.color}22`, "--chip-color": item.color }}
                          >
                            {item.icon}
                          </span>
                        </ListItemButton>

                        <div className="flyout-panel">
                          <div className="flyout-title">{item.title}</div>
                          {item.children.map((child, i) => (
                            <button
                              key={i}
                              className={`flyout-item ${location.pathname === child.path ? "active" : ""}`}
                              onClick={() => goTo(child.path)}
                            >
                              {child.icon}
                              <span>{child.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  // Expanded mode: normal accordion
                  return (
                    <div key={index} className="menu-group" style={{ "--item-color": item.color }}>
                      <ListItemButton
                        className={`menu-item ${isChildActive ? "parent-active" : ""}`}
                        onClick={() => toggleMenu(item.title)}
                      >
                        <span
                          className="icon-chip"
                          style={{ "--chip-bg": `${item.color}22`, "--chip-color": item.color }}
                        >
                          {item.icon}
                        </span>

                        <ListItemText primary={item.title} />

                        {open[item.title] || isChildActive ? (
                          <ChevronDown size={18} className="chevron" />
                        ) : (
                          <ChevronRight size={18} className="chevron" />
                        )}
                      </ListItemButton>

                      <Collapse in={open[item.title] || isChildActive}>
                        {item.children.map((child, i) => (
                          <ListItemButton
                            key={i}
                            className={location.pathname === child.path ? "submenu active" : "submenu"}
                            onClick={() => goTo(child.path)}
                          >
                            <ListItemIcon>{child.icon}</ListItemIcon>
                            <ListItemText primary={child.title} />
                          </ListItemButton>
                        ))}
                      </Collapse>
                    </div>
                  );
                }

                return (
                  <div key={index} style={{ "--item-color": item.color }}>
                    <ListItemButton
                      className={location.pathname === item.path ? "menu-item active" : "menu-item"}
                      onClick={() => goTo(item.path)}
                    >
                      <span
                        className="icon-chip"
                        style={{ "--chip-bg": `${item.color}22`, "--chip-color": item.color }}
                      >
                        {item.icon}
                      </span>
                      <ListItemText primary={item.title} />
                    </ListItemButton>
                  </div>
                );
              })}
            </List>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;