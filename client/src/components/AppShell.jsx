import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTracker } from "../context/TrackerContext.jsx";

const navItems = [
  { to: "/", label: "Dashboard", mark: "D", end: true },
  { to: "/services", label: "Services", mark: "S", count: "services" },
  { to: "/deployments", label: "Deployments", mark: "↗", count: "deployments" },
  { to: "/incidents", label: "Incidents", mark: "!", count: "incidents" },
];

function AppShell({ children }) {
  const { records, error, refresh } = useTracker();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const pageTitle = navItems.find((item) => item.to !== "/" && pathname.startsWith(item.to))?.label
    ?? (pathname === "/" ? "Dashboard" : "Incident detail");

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className={`app-frame${menuOpen ? " menu-open" : ""}`}>
      {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className="sidebar">
        <NavLink className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">W</span>
          <span className="brand-name">WhatChanged<small>OPERATIONS</small></span>
        </NavLink>

        <div className="workspace">
          <span className="workspace-icon">W</span>
          <span>Workspace<small>Deployment tracker</small></span>
        </div>

        <p className="nav-caption">WORKSPACE</p>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <span className="nav-mark" aria-hidden="true">{item.mark}</span>
              <span>{item.label}</span>
              {item.count && <span className="nav-count">{records[item.count].length}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <span className="avatar">{user?.displayName?.slice(0, 1).toUpperCase()}</span>
            <span className="profile-copy">{user?.displayName}<small>{user?.role === "admin" ? "Administrator" : "Account"}</small></span>
            <button className="logout-button" onClick={handleLogout} type="button">Log out</button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <div className="topbar">
          <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle navigation">
            <span /><span /><span />
          </button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            <span className="topbar-date">{new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date())}</span>
            <span className="topbar-divider" />
            <button className="refresh-button" onClick={refresh} title="Refresh data" aria-label="Refresh data">↻</button>
          </div>
        </div>
        <main className="page-content">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button onClick={refresh} type="button">Retry</button>
            </div>
          )}
          {children}
          <footer className="app-footer">WhatChanged <span>·</span> Deployment and incident activity in one place</footer>
        </main>
      </div>
    </div>
  );
}

export default AppShell;
