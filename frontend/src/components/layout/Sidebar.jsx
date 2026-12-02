import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import logo from "../../assets/logo.png"; // change the extension if your logo is .svg / .jpg
import { navigation } from "../../data/navigation";
import { moduleColor } from "../../data/moduleColors";
import "./Sidebar.css";

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? "show" : ""}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <img src={logo} alt="Company logo" className="sidebar-logo" />
          <div className="sidebar-brand-text">
            <span className="brand-name">Urmila Bhupathi Raju</span>
            <span className="brand-sub">Flexible Roto Print&Pack</span>
          </div>
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navigation.map((group) => (
            <div className="nav-group" key={group.section}>
              <p className="nav-section">{group.section}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={item.description}
                    end={item.path === "/"}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                  >
                    <span
                      className={`nav-ico grad-${moduleColor[item.path] || "indigo"}`}
                    >
                      <Icon size={15} strokeWidth={2} />
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
