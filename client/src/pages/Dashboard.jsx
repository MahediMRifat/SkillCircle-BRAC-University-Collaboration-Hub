import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import "../styles/Dashboard.css"; // ✅ updated to new stylesheet

export default function Dashboard() {
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const [myProjects, setMyProjects] = useState([]);
  const [followingFeed, setFollowingFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const [rMine, rFeed] = await Promise.all([
        fetch("/api/projects/mine", { headers: authHeaders }),
        fetch("/api/projects/feed/following", { headers: authHeaders }),
      ]);

      const dMine = await rMine.json().catch(() => ({}));
      const dFeed = await rFeed.json().catch(() => ({}));

      if (rMine.ok && dMine?.success) setMyProjects(dMine.projects || []);
      if (rFeed.ok && dFeed?.success) setFollowingFeed(dFeed.projects || []);

      if (!rFeed.ok && dFeed?.message) console.warn("feed:", dFeed.message);
    } catch (e) {
      console.error("dashboard load error", e);
      setErr(e.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <div className="loading">Loading…</div>;
  if (err) return <div className="error-message">{err}</div>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>📊 Dashboard</h1>
          <p>Overview of your projects & those you follow</p>
        </div>
      </header>

      <main className="dashboard-content">
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <h3>{myProjects.length}</h3>
            <p>My Projects</p>
          </div>
          <div className="stat-card">
            <h3>{followingFeed.length}</h3>
            <p>From People I Follow</p>
          </div>
        </div>

        {/* My Projects */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>My Projects</h2>
            {myProjects.length > 0 && (
              <Link to="/projects" className="view-all">
                View All →
              </Link>
            )}
          </div>
          <div className="projects-grid">
            {myProjects.length === 0 ? (
              <div className="empty-state">
                <h3>No projects yet</h3>
                <p>Create your first project to get started.</p>
                <Link to="/create-project" className="btn-primary">
                  ➕ Create Project
                </Link>
              </div>
            ) : (
              myProjects.map((p) => (
                <Link
                  to={`/project/${p._id}`}
                  key={`mine-${p._id}`}
                  className="project-item"
                >
                  <h3>{p.title}</h3>
                  <p>
                    {p.description?.length > 120
                      ? p.description.slice(0, 120) + "…"
                      : p.description || "No description."}
                  </p>
                  <span className="status-badge">
                    {p.status || "active"}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* From People You Follow */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>From People You Follow</h2>
            {followingFeed.length > 0 && (
              <Link to="/discover" className="view-all">
                Discover More →
              </Link>
            )}
          </div>
          <div className="projects-grid">
            {followingFeed.length === 0 ? (
              <div className="empty-state">
                <h3>Nothing yet</h3>
                <p>Follow people to see their latest projects here.</p>
                <Link to="/discover" className="btn-primary">
                  🔍 Discover People
                </Link>
              </div>
            ) : (
              followingFeed.map((p) => (
                <Link
                  to={`/project/${p._id}`}
                  key={`feed-${p._id}`}
                  className="project-item"
                >
                  <h3>{p.title}</h3>
                  <p>
                    {p.description?.length > 120
                      ? p.description.slice(0, 120) + "…"
                      : p.description || "No description."}
                  </p>
                  <span className="status-badge">
                    {p.status || "active"}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
