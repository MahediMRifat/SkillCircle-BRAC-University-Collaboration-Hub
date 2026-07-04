// client/src/pages/ProjectDetails.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import "../styles/Projects.css"; // keep your existing styles (or swap to Projects.css if you prefer)

export default function ProjectDetails() {
  const { projectId } = useParams();

  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const me = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; }
  }, []);
  const myId = me?.id || me?._id || "";

  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const [project, setProject] = useState(null);
  const [requests, setRequests] = useState([]); // pending join requests (owner only)
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState({}); // requestId -> true while accepting/rejecting

  const isOwner = project && String(project.creator_id?._id || project.creator_id) === String(myId);
  const isMember = project && Array.isArray(project.members) && project.members.some(m => String(m?._id || m) === String(myId));

  const loadProject = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const r = await fetch(`/api/projects/${projectId}`, { headers: authHeaders });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        setProject(d.project);
      } else {
        setErr(d?.message || "Failed to load project");
      }
    } catch (e) {
      setErr(e.message || "Failed to load project");
    } finally {
      setLoading(false);
    }
  }, [projectId, authHeaders]);

  const loadRequests = useCallback(async () => {
    if (!isOwner) return;
    try {
      const r = await fetch(`/api/projects/${projectId}/requests`, { headers: authHeaders });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        setRequests(d.requests || []);
      } else {
        console.warn(d?.message || "Could not load requests");
      }
    } catch {
      // ignore
    }
  }, [projectId, authHeaders, isOwner]);

  useEffect(() => { loadProject(); }, [loadProject]);
  useEffect(() => { loadRequests(); }, [loadRequests]);

  const handleRespond = async (requestId, action) => {
    if (busy[requestId]) return;
    setBusy(m => ({ ...m, [requestId]: true }));
    try {
      const r = await fetch(`/api/projects/requests/${requestId}/${action}`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d?.success) {
        // Refresh project members (so collaborators update)
        await loadProject();
        // Remove handled request from list
        setRequests(reqs => reqs.filter(x => x._id !== requestId));
      } else {
        alert(d?.message || `Failed to ${action} request`);
      }
    } catch {
      alert("Network error");
    } finally {
      setBusy(m => ({ ...m, [requestId]: false }));
    }
  };

  const requestToJoin = async () => {
    if (!project) return;
    try {
      const r = await fetch(`/api/projects/${project._id}/request`, {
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
    }
  };

  if (loading) return <div style={{ padding: 20 }}>Loading…</div>;
  if (err) return <div className="error-message" style={{ margin: 20 }}>{err}</div>;
  if (!project) return <div style={{ padding: 20 }}>Project not found.</div>;

  return (
    <div className="projects-container" style={{ paddingTop: 24 }}>
      <div className="projects-header">
        <h1>{project.title}</h1>
        <div className="header-stats">
          <span>Status: {project.status}</span>
          <span>Visibility: {project.visibility}</span>
        </div>
      </div>

      <div className="projects-grid">
        {/* LEFT: main info */}
        <div className="project-card" style={{ gridColumn: "1 / -1" }}>
          {project.photo ? (
            <div className="project-image">
              <img src={project.photo} alt={project.title} />
            </div>
          ) : null}

          <div className="project-header" style={{ alignItems: "center" }}>
            <h3 style={{ marginBottom: 0 }}>{project.title}</h3>
            <span className="status-badge status-active">{project.status}</span>
          </div>

          <div style={{ marginBottom: 10, color: "#555" }}>
            Owner:&nbsp;
            {project.creator_id?._id ? (
              <Link to={`/profile/${project.creator_id._id}`}>
                {project.creator_id.name}
              </Link>
            ) : (
              <span>{String(project.creator_id)}</span>
            )}
          </div>

          {project.description && (
            <div className="project-description" style={{ marginBottom: 16 }}>
              {project.description}
            </div>
          )}

          {(project.githubLink || (project.otherLinks && project.otherLinks.length > 0)) && (
            <div className="project-meta" style={{ marginBottom: 16 }}>
              {project.githubLink && (
                <a href={project.githubLink} target="_blank" rel="noreferrer" className="btn-secondary">
                  GitHub
                </a>
              )}
              {Array.isArray(project.otherLinks) && project.otherLinks.map((u, i) => (
                <a key={i} href={u} target="_blank" rel="noreferrer" className="btn-secondary">
                  Link {i + 1}
                </a>
              ))}
            </div>
          )}

          {/* Members */}
          <div style={{ marginTop: 8 }}>
            <h3 style={{ marginBottom: 8 }}>Members</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {(project.members || []).map((m) => {
                const id = m?._id || m;
                const name = m?.name || "Member";
                return (
                  <Link
                    key={id}
                    to={`/profile/${id}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "8px 12px",
                      border: "1px solid #eee",
                      borderRadius: 999,
                      textDecoration: "none",
                      color: "#333",
                      background: "#f8f9fe",
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "#e3e7ff",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <span>{name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Actions for non-owner/non-member */}
          {(!isOwner && !isMember) && (
            <div className="project-actions" style={{ marginTop: 16 }}>
              <button className="btn-secondary" onClick={requestToJoin}>
                Request to Join
              </button>
            </div>
          )}
        </div>

        {/* RIGHT: Join requests (owner only) */}
        {isOwner && (
          <div className="project-card" style={{ gridColumn: "1 / -1" }}>
            <h3 style={{ marginTop: 0, marginBottom: 12 }}>Join Requests</h3>
            {requests.length === 0 ? (
              <div style={{ color: "#666" }}>No pending requests.</div>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {requests.map((r) => (
                  <div
                    key={r._id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 12px",
                      border: "1px solid #eee",
                      borderRadius: 10,
                      background: "#fff",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: "#e3e7ff",
                          display: "grid",
                          placeItems: "center",
                          fontWeight: 700,
                        }}
                      >
                        {(r.requester?.name?.[0] || "U").toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>
                          {r.requester?.name || "User"}
                        </div>
                        <div style={{ fontSize: 12, color: "#666" }}>
                          {r.requester?.email || ""}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        className="btn-secondary"
                        disabled={!!busy[r._id]}
                        onClick={() => handleRespond(r._id, "accept")}
                      >
                        {busy[r._id] ? "Working…" : "Accept"}
                      </button>
                      <button
                        className="btn-secondary"
                        disabled={!!busy[r._id]}
                        onClick={() => handleRespond(r._id, "reject")}
                        style={{ borderColor: "#f87171", color: "#ef4444" }}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ marginTop: 24 }}>
        <Link to="/projects" className="btn-secondary">← Back to Projects</Link>
      </div>
    </div>
  );
}
