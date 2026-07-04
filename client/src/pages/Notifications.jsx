import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API = process.env.REACT_APP_SERVER_URL || "";

export default function Notifications() {
  const navigate = useNavigate();
  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setErr("");
      const r = await fetch(`${API}/api/notifications/mine`, { headers: authHeaders });
      const d = await r.json();
      if (!r.ok || !d?.success) throw new Error(d?.message || "Failed to load notifications");
      setItems(Array.isArray(d.notifications) ? d.notifications : []);
    } catch (e) {
      setErr(e.message || "Load error");
    } finally {
      setLoading(false);
    }
  };

  // run once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const markReadAndGo = async (n) => {
    try {
      await fetch(`${API}/api/notifications/${n._id}/read`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
      });
    } catch (_) {}

    // Navigate based on type
    if (n.type === "project_join_request" && n.ref_type === "project" && n.ref_id) {
      navigate(`/project/${n.ref_id}`);
    } else if (n.type === "project_join_accepted" && n.ref_type === "project" && n.ref_id) {
      navigate(`/project/${n.ref_id}`);
    } else if ((n.type === "follow_request" || n.type === "follow_accepted") && n.ref_type === "user" && n.ref_id) {
      navigate(`/profile/${n.ref_id}`);
    } else if (n.type === "message" && n.meta?.conversationId) {
      navigate(`/messages?open=${n.meta.conversationId}`);
    }
  };

  if (!token) return <div style={{ padding: 20 }}>Please log in.</div>;
  if (loading) return <div style={{ padding: 20 }}>Loading…</div>;
  if (err) return <div style={{ padding: 20, color: "crimson" }}>{err}</div>;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Notifications</h1>
          <p>Tap a notification to view details.</p>
        </div>
        <div className="header-right">
          <Link to="/dashboard"><button className="profile-btn">Dashboard</button></Link>
        </div>
      </div>

      <div className="dashboard-content">
        <section className="dashboard-section">
          {items.length === 0 ? (
            <div className="empty-state">
              <h3>No notifications</h3>
              <p>We’ll show updates for follows, messages, and project activity.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {items.map((n) => (
                <div
                  key={n._id}
                  onClick={() => markReadAndGo(n)}
                  style={{
                    cursor: "pointer",
                    padding: 14,
                    background: "#fff",
                    border: "1px solid #eee",
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div style={{ fontSize: 22 }}>
                    {n.type === "follow_request" && "👤"}
                    {n.type === "follow_accepted" && "✅"}
                    {n.type === "message" && "💬"}
                    {n.type === "project_join_request" && "📩"}
                    {n.type === "project_join_accepted" && "🎉"}
                    {n.type === "task_due" && "⏰"}
                    {(!["follow_request", "follow_accepted", "message", "project_join_request", "project_join_accepted", "task_due"].includes(n.type)) && "🔔"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: n.is_read ? 500 : 700 }}>
                      {n.actor_id?.name ? <b>{n.actor_id.name}</b> : null} {n.message || n.type}
                    </div>
                    <div style={{ fontSize: 12, color: "#777" }}>
                      {(new Date(n.created_at)).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ color: "#3b82f6", fontWeight: 600 }}>View</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
