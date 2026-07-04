import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Discover.css";

export default function Discover() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }
        const res = await fetch("/api/users/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setUsers(data.users || []);
        } else {
          console.error("Failed to load users:", data.message);
        }
      } catch (err) {
        console.error("Error loading users:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div className="discover-container">
      <header className="discover-header">
        <h1>🌍 Discover People</h1>
        <p>Find and connect with collaborators who share your interests</p>
      </header>

      {users.length === 0 ? (
        <div className="empty-state">
          <h3>No users found</h3>
          <p>Looks like no one is around yet. Be the first to invite friends!</p>
        </div>
      ) : (
        <div className="user-grid">
          {users.map((u) => (
            <div key={u._id} className="user-card">
              <div className="user-avatar">
                {u.profile_picture ? (
                  <img src={u.profile_picture} alt={u.name} />
                ) : (
                  <span>{u.name?.[0]?.toUpperCase() || "U"}</span>
                )}
              </div>

              <h3>
                <Link to={`/profile/${u._id}`} className="user-name">
                  {u.name}
                </Link>
              </h3>

              {u.interests?.length > 0 && (
                <div className="user-interests">
                  {u.interests.map((i, idx) => (
                    <span key={idx} className="tag">
                      #{i}
                    </span>
                  ))}
                </div>
              )}

              <div className="user-actions">
                <Link to={`/messages?to=${u._id}`} className="btn-primary">
                  💬 Message
                </Link>
                <Link to={`/profile/${u._id}`} className="btn-secondary">
                  👤 View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
