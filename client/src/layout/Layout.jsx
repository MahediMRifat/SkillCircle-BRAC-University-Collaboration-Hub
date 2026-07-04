// client/src/layout/Layout.jsx
import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./Layout.css";
import { ThemeToggle } from "../ui"; // ⬅️ uses the UI kit toggle (safe to keep even if you don’t use dark mode yet)

export default function Layout() {
  const navigate = useNavigate();
  const userRaw = localStorage.getItem("user");
  const user = userRaw ? JSON.parse(userRaw) : null;

  const [collapsed, setCollapsed] = React.useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `nav-link${isActive ? " active" : ""}`;

  return (
    <div className={`app-shell${collapsed ? " sidebar-collapsed" : ""}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand" onClick={() => navigate("/dashboard")} style={{ cursor: "pointer" }}>
          <div className="brand-logo">SC</div>
          <div className="brand-name">SkillCircle</div>
          <button
            className="collapse-btn"
            title={collapsed ? "Expand" : "Collapse"}
            onClick={(e) => {
              e.stopPropagation();
              setCollapsed((v) => !v);
            }}
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        <nav className="nav">
          <NavLink to="/dashboard" className={linkClass}>
            <span className="nav-emoji">🏠</span>
            <span className="nav-label">Dashboard</span>
          </NavLink>

          <NavLink to="/discover" className={linkClass}>
            <span className="nav-emoji">🔍</span>
            <span className="nav-label">Discover</span>
          </NavLink>

          <NavLink to="/projects" className={linkClass}>
            <span className="nav-emoji">🗂️</span>
            <span className="nav-label">Projects</span>
          </NavLink>

          <NavLink to="/create-project" className={linkClass}>
            <span className="nav-emoji">➕</span>
            <span className="nav-label">Create Project</span>
          </NavLink>

          {/* kept for future – hidden */}
          <NavLink to="/project/new" className={linkClass} style={{ display: "none" }}>
            <span className="nav-emoji">🆕</span>
            <span className="nav-label">New</span>
          </NavLink>

          <NavLink to="/skill-matches" className={linkClass}>
            <span className="nav-emoji">🎯</span>
            <span className="nav-label">Skill Matches</span>
          </NavLink>

          <NavLink to="/messages" className={linkClass}>
            <span className="nav-emoji">💬</span>
            <span className="nav-label">Messages</span>
          </NavLink>

          <NavLink to="/notifications" className={linkClass}>
            <span className="nav-emoji">🔔</span>
            <span className="nav-label">Notifications</span>
          </NavLink>

          <NavLink to="/leaderboard" className={linkClass}>
            <span className="nav-emoji">🏆</span>
            <span className="nav-label">Leaderboard</span>
          </NavLink>

          {/* ✅ Routine in the sidebar */}
          <NavLink to="/planner" className={linkClass}>
            <span className="nav-emoji">📅</span>
            <span className="nav-label">Routine</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          {/* Theme toggle (safe even if you don’t use dark mode yet) */}
          <div style={{ marginBottom: 8 }}>
            <ThemeToggle />
          </div>

          <NavLink to="/profile" className={linkClass}>
            <span className="nav-emoji">👤</span>
            <span className="nav-label">My Profile</span>
          </NavLink>

          <button className="nav-link as-button" onClick={logout}>
            <span className="nav-emoji">🚪</span>
            <span className="nav-label">Logout</span>
          </button>

          {user && (
            <div className="me-card">
              <div className="me-avatar">
                {user.profile_picture ? (
                  <img src={user.profile_picture} alt={user.name} />
                ) : (
                  <span>{(user.name || "U")?.[0]?.toUpperCase()}</span>
                )}
              </div>
              <div className="me-meta">
                <div className="me-name">{user.name}</div>
                <div className="me-email">{user.email}</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main content area */}
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
