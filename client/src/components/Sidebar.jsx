import React, { useMemo } from "react";
import { NavLink, useNavigate } from "react-router-dom";
// ⬇️ use your existing layout stylesheet
import "../layout/Layout.css";

export default function Sidebar() {
  const me = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
  }, []);
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <aside className="sc-sidebar">
      <div className="sc-brand">SkillCircle</div>

      <nav className="sc-nav">
        <NavLink to="/dashboard" className="sc-link">🏠 Dashboard</NavLink>
        <NavLink to="/discover" className="sc-link">🔍 Discover</NavLink>
        <NavLink to="/projects" className="sc-link">📁 Projects</NavLink>
        <NavLink to="/create-project" className="sc-link">➕ Create Project</NavLink>
        <NavLink to="/skill-matches" className="sc-link">🧩 Skill Matches</NavLink>
        <NavLink to="/messages" className="sc-link">💬 Messages</NavLink>
        <NavLink to="/leaderboard" className="sc-link">🏆 Leaderboard</NavLink>
        <NavLink to="/planner" className="sc-link">🗓️ Routine</NavLink>
        <NavLink to="/profile" className="sc-link">👤 My Profile</NavLink>
      </nav>

      <div className="sc-footer">
        <div className="sc-user">
          <div className="sc-avatar">{(me?.name?.[0] || "U").toUpperCase()}</div>
          <div className="sc-user-info">
            <div className="sc-user-name">{me?.name || "User"}</div>
            <div className="sc-user-email">{me?.email || ""}</div>
          </div>
        </div>
        <button className="sc-logout" onClick={logout}>Logout</button>
      </div>
    </aside>
  );
}
