import { Menu, Search, Bell, ChevronDown, UserRound } from "lucide-react";
import "./Topbar.css";

export default function Topbar({ onMenuClick }) {
  return (
    <header className="topbar">
      <button className="topbar-menu" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={20} />
      </button>

      <div className="topbar-search">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search jobs, customers, materials, invoices..."
        />
      </div>

      <div className="topbar-actions">
        <button className="icon-btn" aria-label="Notifications">
          <Bell size={18} />
          <span className="dot" />
        </button>

        <div className="user-chip">
          <span className="avatar">
            <UserRound size={16} />
          </span>
          <div className="user-meta">
            <strong>Admin</strong>
            <span>Managing Director</span>
          </div>
          <ChevronDown size={15} />
        </div>
      </div>
    </header>
  );
}