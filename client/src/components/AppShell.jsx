import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTracker } from "../context/TrackerContext.jsx";
import { initials } from "../utils/format.js";

const navItems = [
  { to: "/", label: "Dashboard", mark: "D", end: true },
  { to: "/services", label: "Services", mark: "S", count: "services" },
  { to: "/deployments", label: "Deployments", mark: "↗", count: "deployments" },
  { to: "/incidents", label: "Incidents", mark: "!", count: "incidents" },
];

function AppShell({ children }) {
  const { records, error, refresh } = useTracker();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const pageTitle = navItems.find((item) => item.to !== "/" && pathname.startsWith(item.to))?.label
    ?? (pathname === "/" ? "Dashboard" : "Incident detail");

  return (
    <div className={`app-frame${menuOpen ? " menu-open" : ""}`}>
      {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className="sidebar">
        <NavLink className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">W</span>
          <span className="brand-name">WhatChanged<small>OPERATIONS</small></span>
        </NavLink>

        <div className="workspace">
          <span className="workspace-icon">A</span>
          <span>Acme workspace<small>Production</small></span>
          <span className="workspace-chevron" aria-hidden="true">⌄</span>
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
          <div className="sidebar-status"><span className="status-dot" /> All systems operational</div>
          <button className="profile" type="button" aria-label="Current user">
            <span className="avatar">{initials("Alex Morgan")}</span>
            <span className="profile-copy">Alex Morgan<small>Platform team</small></span>
            <span className="profile-more">···</span>
          </button>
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
            <span className="connection-indicator"><i /> Connected</span>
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
