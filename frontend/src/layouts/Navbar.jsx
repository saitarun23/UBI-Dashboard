// Navbar.jsx
import React, { useState } from "react";
import { useLocation } from "react-router-dom";

import {
  Menu,
  Search,
  Bell,
  MessageSquare,
  ChevronDown,
  CircleUserRound,
  Settings,
  LogOut,
} from "lucide-react";

import {
  AppBar,
  Toolbar,
  IconButton,
  Avatar,
  Menu as MuiMenu,
  MenuItem,
} from "@mui/material";

import "./Navbar.css";

// Mirrors the sidebar's module colors so the navbar always shows
// which section you're in, in the matching color.
const pageMeta = [
  { prefix: "/dashboard", title: "Dashboard", color: "#6366f1" },
  { prefix: "/enquiry", title: "Sales · Enquiry", color: "#22c55e" },
  { prefix: "/quotation", title: "Sales · Quotation", color: "#22c55e" },
  { prefix: "/sales-orders", title: "Sales · Orders", color: "#22c55e" },
  { prefix: "/sales", title: "Sales", color: "#22c55e" },
  { prefix: "/customers", title: "Masters · Customers", color: "#a855f7" },
  { prefix: "/suppliers", title: "Masters · Suppliers", color: "#a855f7" },
  { prefix: "/products", title: "Masters · Products", color: "#a855f7" },
  { prefix: "/machines", title: "Masters · Machines", color: "#a855f7" },
  { prefix: "/purchase-request", title: "Purchase · Request", color: "#f59e0b" },
  { prefix: "/purchase-orders", title: "Purchase · Orders", color: "#f59e0b" },
  { prefix: "/inventory", title: "Inventory", color: "#0ea5e9" },
  { prefix: "/job-cards", title: "Production · Job Cards", color: "#f97316" },
  { prefix: "/printing", title: "Production · Printing", color: "#f97316" },
  { prefix: "/lamination", title: "Production · Lamination", color: "#f97316" },
  { prefix: "/slitting", title: "Production · Slitting", color: "#f97316" },
  { prefix: "/pouch-making", title: "Production · Pouch Making", color: "#f97316" },
  { prefix: "/production-control", title: "Production · Control", color: "#f97316" },
  { prefix: "/production-reports", title: "Production · Reports", color: "#f97316" },
  { prefix: "/production", title: "Production", color: "#f97316" },
  { prefix: "/dispatch", title: "Dispatch", color: "#14b8a6" },
  { prefix: "/quality", title: "Quality Control", color: "#ec4899" },
  { prefix: "/maintenance", title: "Maintenance", color: "#84cc16" },
  { prefix: "/reports", title: "Reports", color: "#d946ef" },
  { prefix: "/settings", title: "Settings", color: "#64748b" },
];

function getPageMeta(pathname) {
  return (
    pageMeta.find((m) => pathname.startsWith(m.prefix)) || {
      title: "Dashboard",
      color: "#6366f1",
    }
  );
}

function Navbar({ setMobileOpen }) {
  const location = useLocation();
  const meta = getPageMeta(location.pathname);

  const [anchorEl, setAnchorEl] = useState(null);
  const handleProfile = (event) => setAnchorEl(event.currentTarget);
  const closeProfile = () => setAnchorEl(null);

  return (
    <AppBar position="fixed" className="navbar">
      <Toolbar>
        <div className="navbar-left">
          <IconButton className="mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </IconButton>

          <div className="page-badge" style={{ "--badge-color": meta.color }}>
            <span className="page-dot" />
            <span>{meta.title}</span>
          </div>

          <span className="nav-divider" />

          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search customers, orders, products..." />
          </div>
        </div>

        <div className="navbar-actions">
          <IconButton className="nav-icon">
            <MessageSquare size={20} />
          </IconButton>

          <IconButton className="nav-icon notification">
            <Bell size={20} />
            <span></span>
          </IconButton>

          <span className="nav-divider" />

          <div className="profile" onClick={handleProfile}>
            <Avatar className="avatar">
              <CircleUserRound />
            </Avatar>

            <div className="profile-text">
              <h4>Urmila</h4>
              <p>Administrator</p>
            </div>

            <ChevronDown size={16} className="profile-chevron" />
          </div>

          <MuiMenu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={closeProfile}
            PaperProps={{ className: "profile-menu" }}
          >
            <MenuItem className="profile-item">
              <CircleUserRound size={18} /> Profile
            </MenuItem>
            <MenuItem className="profile-item">
              <Settings size={18} /> Settings
            </MenuItem>
            <MenuItem className="profile-item">
              <LogOut size={18} /> Logout
            </MenuItem>
          </MuiMenu>
        </div>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;