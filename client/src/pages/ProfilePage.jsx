import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import "../styles/Profile.css";

export default function ProfilePage() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [followStatus, setFollowStatus] = useState("none"); // 👈 track follow state
  const [busy, setBusy] = useState(false);

  const token = useMemo(() => localStorage.getItem("token") || "", []);
  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  // Load profile + projects
  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoading(true);
      setErr("");
      try {
        const userUrl = userId ? `/api/users/${userId}` : `/api/users/me`;
        const r1 = await fetch(userUrl, { headers: authHeaders });
        const d1 = await r1.json();
        if (!r1.ok || !d1?.success) throw new Error(d1?.message || "Failed to load user");
        if (!isMounted) return;
        setProfile(d1.user);

        const projUrl = userId ? `/api/projects/by-user/${userId}` : `/api/projects/mine`;
        const r2 = await fetch(projUrl, { headers: authHeaders });
        const d2 = await r2.json();
        if (r2.ok && d2?.success && isMounted) {
          setProjects(Array.isArray(d2.projects) ? d2.projects : []);
        }

        // 👇 also check follow status
        if (userId && token) {
          const rs = await fetch(`/api/follows/status/${userId}`, { headers: authHeaders });
          const ds = await rs.json();
          if (rs.ok && ds?.success && isMounted) setFollowStatus(ds.status);
        }
      } catch (e) {
        if (isMounted) setErr(e.message || "Error loading profile");
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, [userId, authHeaders, token]);

  const isOwnProfile = !userId;

  const requestToJoin = async (projectId) => {
    try {
      const r = await fetch(`/api/projects/${projectId}/request`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const d = await r.json();
      if (r.ok && d?.success) {
        alert("Request sent to join this project.");
      } else {
        alert(d?.message || "Could not send request.");
      }
    } catch {
      alert("Network error while sending request.");
    }
  };

  // 👇 Follow/unfollow logic
  const toggleFollow = async () => {
    if (!userId || busy) return;
    setBusy(true);
    try {
      if (followStatus === "accepted") {
        // unfollow
        const r = await fetch(`/api/follows/${userId}`, {
          method: "DELETE",
          headers: authHeaders,
        });
        const d = await r.json();
        if (r.ok && d?.success) setFollowStatus("none");
      } else {
        // follow
        const r = await fetch(`/api/follows/${userId}`, {
          method: "POST",
          headers: authHeaders,
        });
        const d = await r.json();
        if (r.ok && d?.success) setFollowStatus("accepted");
      }
    } catch (e) {
      console.error("toggleFollow error:", e);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="loading">Loading…</div>;
  if (err) return <div className="error">{err}</div>;
  if (!profile) return <div className="not-found">User not found.</div>;

  return (
    <div className="profile-page">
      {/* Header */}
      <div className="card profile-header">
        <div className="avatar">
          {profile.profile_picture ? (
            <img src={profile.profile_picture} alt={profile.name} />
          ) : (
            <div className="avatar-placeholder">
              {profile.name?.[0]?.toUpperCase() || "U"}
            </div>
          )}
        </div>

        <div className="profile-info">
          <h2>{profile.name}</h2>
          <p className="email">{profile.email}</p>
          {profile.location && <p className="location">📍 {profile.location}</p>}
          {Array.isArray(profile.interests) && profile.interests.length > 0 && (
            <div className="interests">
              {profile.interests.map((tag, i) => (
                <span key={`${tag}-${i}`} className="tag">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="profile-actions">
          <Link to="/dashboard">
            <button className="btn-secondary">🏠 Dashboard</button>
          </Link>
          {isOwnProfile ? (
            <Link to="/projects">
              <button className="btn-secondary">📁 My Projects</button>
            </Link>
          ) : (
            <>
              <Link to={`/messages?to=${profile._id}`}>
                <button className="btn-secondary">💬 Message</button>
              </Link>
              <button
                className="btn-primary"
                onClick={toggleFollow}
                disabled={busy}
              >
                {followStatus === "accepted" ? "Unfollow" : "Follow"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bio */}
      {profile.bio && (
        <div className="card profile-bio">
          <h3>About</h3>
          <p>{profile.bio}</p>
        </div>
      )}

      {/* Projects */}
      <div className="card project-section">
        <h3>
          {isOwnProfile ? "My Projects" : `${profile.name.split(" ")[0]}'s Projects`}
        </h3>

        {projects.length === 0 ? (
          <div className="no-projects">No projects yet.</div>
        ) : (
          <div className="project-list">
            {projects.map((p) => (
              <div key={p._id} className="project-card">
                <Link to={`/project/${p._id}`}>
                  <h4>{p.title}</h4>
                </Link>
                {p.description && (
                  <p>
                    {p.description.length > 140
                      ? p.description.slice(0, 140) + "…"
                      : p.description}
                  </p>
                )}
                <div className="card-actions">
                  <Link to={`/project/${p._id}`}>
                    <button className="btn-primary">View</button>
                  </Link>
                  {!isOwnProfile && (
                    <button
                      className="btn-secondary"
                      onClick={() => requestToJoin(p._id)}
                    >
                      Request to Join
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
