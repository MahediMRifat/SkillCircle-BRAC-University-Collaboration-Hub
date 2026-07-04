// client/src/pages/ProjectsPage.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import "../styles/Projects.css";

export default function ProjectsPage() {
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const me = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
  }, []);
  const myId = me?.id || me?._id || "";

  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const [mine, setMine] = useState([]);
  const [all, setAll]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [busyMap, setBusyMap] = useState({}); // id -> true while sending join request

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const [rMine, rAll] = await Promise.all([
        fetch("/api/projects/mine", { headers: authHeaders }),
        fetch("/api/projects",     { headers: authHeaders }),
      ]);

      const dMine = await rMine.json().catch(() => ({}));
      const dAll  = await rAll.json().catch(() => ({}));

      if (rMine.ok && dMine?.success) setMine(dMine.projects || []);
      if (rAll.ok  && dAll?.success)  setAll(dAll.projects  || []);

      if (!rMine.ok && dMine?.message) console.warn("mine:", dMine.message);
      if (!rAll.ok  && dAll?.message)  console.warn("all:",  dAll.message);
    } catch (e) {
      setErr(e.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => { load(); }, [load]);

  const isOwner = (p) => String(p.creator_id) === String(myId);
  const isMember = (p) => Array.isArray(p.members) && p.members.some(m => String(m) === String(myId));

  const requestJoin = async (projectId) => {
    if (busyMap[projectId]) return;
    setBusyMap(m => ({ ...m, [projectId]: true }));
    try {
      const r = await fetch(`/api/projects/${projectId}/request`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        alert("Join request sent.");
      } else {
        alert(d?.message || "Could not send request.");
      }
    } catch {
      alert("Network error");
    } finally {
      setBusyMap(m => ({ ...m, [projectId]: false }));
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading…</div>;
  if (err) return <div className="error-message">{err}</div>;

  const others = all.filter(p => !mine.some(m => m._id === p._id));

  return (
    <div className="projects-container">
      <div className="projects-header">
        <h1>Your Projects</h1>
        <div className="header-stats">
          <span>{mine.length} mine</span>
          <span>{all.length} public</span>
        </div>
      </div>

      <div className="projects-grid">
        {/* Create project card */}
        <Link to="/create-project" className="create-project-card">
          <div className="create-card-content">
            <div className="create-icon">＋</div>
            <h3>Create a new project</h3>
            <p>Kick off something awesome.</p>
          </div>
        </Link>

        {/* My projects */}
        {mine.map((p) => (
          <div className="project-card" key={p._id}>
            <div className="project-header">
              <h3>{p.title}</h3>
              <span className={`status-badge ${
                p.status === 'completed' ? 'status-completed'
                : p.status === 'active' ? 'status-active'
                : 'status-archived'
              }`}>
                {p.status}
              </span>
            </div>
            <div className="project-description">
              {p.description || "No description."}
            </div>
            <div className="project-actions">
              <Link className="btn-view" to={`/project/${p._id}`}>View</Link>
            </div>
          </div>
        ))}

        {/* Others (public) with Request Join (hidden for owner or existing members) */}
        {others.map((p) => (
          <div className="project-card" key={`all-${p._id}`}>
            <div className="project-header">
              <h3>{p.title}</h3>
              <span className="status-badge status-active">{p.status || 'active'}</span>
            </div>
            <div className="project-description">
              {p.description || "No description."}
            </div>
            <div className="project-actions">
              <Link className="btn-view" to={`/project/${p._id}`}>View</Link>
              {(!isOwner(p) && !isMember(p)) && (
                <button
                  className="btn-secondary"
                  onClick={() => requestJoin(p._id)}
                  disabled={!!busyMap[p._id]}
                >
                  {busyMap[p._id] ? "Requesting…" : "Request to Join"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {mine.length === 0 && all.length === 0 && (
        <div className="empty-state">
          <h3>No projects yet</h3>
          <p>Create your first project to get started.</p>
          <Link to="/create-project" className="btn-primary">Create Project</Link>
        </div>
      )}
    </div>
  );
}
