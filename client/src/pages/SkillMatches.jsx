import React, { useEffect, useState } from "react";
import "../styles/SkillMatches.css";

export default function SkillMatches() {
  const token = localStorage.getItem("token");
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function safeJson(res) {
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const r1 = await fetch("/api/skills/matches", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const d1 = await safeJson(r1);
        const arr =
          d1 && d1.success && Array.isArray(d1.matches) ? d1.matches : [];
        setMatches(arr);
      } catch {
        setError("Failed to load matches");
        setMatches([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  if (loading)
    return (
      <div className="skill-matches-container loading">Loading matches...</div>
    );
  if (error)
    return <div className="skill-matches-container error">{error}</div>;

  return (
    <div className="skill-matches-container">
      <div className="skill-matches-header">
        <h2>✨ Top Collaborator Matches</h2>
      </div>

      <div className="matches-list">
        {matches.length === 0 && (
          <div className="empty-state">
            No matches yet. Add skills to your profile to get recommendations.
          </div>
        )}

        {matches.map((m) => (
          <div className="match-card" key={m?.user?._id || Math.random()}>
            <div className="avatar">
              <img
                alt=""
                src={m?.user?.profile_picture || "/avatar.png"}
              />
            </div>
            <h4>{m?.user?.name || "Unknown"}</h4>
            <p>
              {m?.user?.bio
                ? m.user.bio.length > 140
                  ? m.user.bio.slice(0, 140) + "…"
                  : m.user.bio
                : ""}
            </p>

            <div className="skills">
              {(m?.matchingSkills || []).slice(0, 6).map((s) => (
                <span key={s} className="chip">
                  #{s}
                </span>
              ))}
            </div>

            <div className="match-score">
              Match Score:{" "}
              {typeof m?.score === "number" ? m.score : 0}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
