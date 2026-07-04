// client/src/pages/Leaderboard.jsx
import React, { useEffect, useState } from "react";
import "../styles/Leaderboard.css"; // ✅ add stylesheet

export default function Leaderboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const r = await fetch("/api/analytics/leaderboard", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const d = await r.json();
        if (d.success) setRows(d.leaderboard || []);
      } catch (e) {
        console.error("Failed to load leaderboard", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="loading">Loading leaderboard…</div>;

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h2>🏆 Leaderboard</h2>
        <p>Top contributors in projects & tasks</p>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">
          <h3>No data yet</h3>
          <p>Top contributors and badges will appear here once activity starts.</p>
        </div>
      ) : (
        <ol className="leaderboard-list">
          {rows.map((r, idx) => (
            <li key={r.user_id} className="leaderboard-item">
              <div className="rank-badge">{idx + 1}</div>
              <div className="user-info">
                <div className="user-name">{r.name || "Anonymous"}</div>
                <div className="user-meta">
                  Score: <strong>{r.score}</strong> • Tasks: {r.done} •
                  Projects: {r.pcount} • Badges: {r.bcount}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
