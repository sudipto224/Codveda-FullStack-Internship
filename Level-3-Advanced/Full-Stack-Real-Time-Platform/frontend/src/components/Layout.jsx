import { useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout({ user, onShowToast }) {
  const { logout, isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    onShowToast("Logged out successfully", "success");
    navigate("/login");
  };

  const adminItems = [
    { to: "/admin", label: "Dashboard", icon: "📊" },
    { to: "/admin/products", label: "Products", icon: "📦" },
    { to: "/admin/categories", label: "Categories", icon: "🗂️" },
    { to: "/admin/users", label: "Users", icon: "👥" },
    { to: "/admin/notifications", label: "Send Notification", icon: "🔔" },
  ];

  const userItems = [
    { to: "/user", label: "Dashboard", icon: "📊" },
    { to: "/user/products", label: "Products", icon: "📦" },
    { to: "/user/notifications", label: "Notifications", icon: "🔔" },
  ];

  const items = isAdmin ? adminItems : userItems;

  const isActive = (item) => {
    if (item.to === "/admin") {
      return location.pathname === "/admin" || location.pathname === "/admin/";
    }
    if (item.to === "/user") {
      return location.pathname === "/user" || location.pathname === "/user/";
    }
    return location.pathname === item.to || location.pathname.startsWith(item.to + "/");
  };

  const activeItem = items.find(isActive);
  const activeLabel = activeItem ? activeItem.label : "Dashboard";

  return (
    <div className="app">
      <div className={`sidebar ${sidebarOpen ? "visible" : "hidden"}`}>
        <div className="sidebar-header">
          <div className="brand">Codveda<span>L3</span></div>
        </div>
        <nav className="nav">
          {items.map((item) => (
            <button
              key={item.to}
              className={`nav-item ${isActive(item) ? "active" : ""}`}
              onClick={() => {
                navigate(item.to);
                setSidebarOpen(false);
              }}
            >
              <span className="icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user.name ? user.name[0].toUpperCase() : "?"}</div>
            <div className="user-meta">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role}</span>
            </div>
            <span className={`role-badge ${user.role}`}>{user.role}</span>
          </div>
          <button
            className="btn btn-outline btn-sm"
            onClick={handleLogout}
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            Logout
          </button>
        </div>
      </div>
      <main className="main-content">
        <header className="header">
          <div className="header-left">
            <button className="menu-toggle" onClick={() => setSidebarOpen((o) => !o)}>☰</button>
            <div>
              <div style={{ fontWeight: 600, color: "var(--text)" }}>{activeLabel}</div>
            </div>
          </div>
        </header>
        <Outlet context={{ onShowToast }} />
      </main>
    </div>
  );
}
