// client/src/pages/Messages.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import "../styles/Messages.css";

const SOCKET_SERVER =
  process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

export default function Messages() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);

  const scrollToBottom = () =>
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    const userRaw = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (!userRaw || !token) {
      navigate("/login");
      return;
    }
    const u = JSON.parse(userRaw);
    setMe(u);

    const s = io(SOCKET_SERVER, { auth: { token: `Bearer ${token}` } });
    setSocket(s);
    s.emit("me", u._id || u.id);

    s.on("message", (msg) => setMessages((prev) => [...prev, msg]));

    return () => s.disconnect();
  }, [navigate]);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        const r = await fetch("/api/users/all", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const d = await r.json();
        if (r.ok && d.success) setUsers(d.users || []);
      } catch (e) {
        console.error("Users load error:", e);
      }
    };
    load();
  }, []);

  const send = () => {
    if (!draft.trim() || !selected || !socket || !me) return;
    const msg = {
      from: me._id || me.id,
      to: selected._id,
      text: draft.trim(),
      createdAt: new Date().toISOString(),
    };
    socket.emit("message", msg);
    setMessages((prev) => [...prev, msg]);
    setDraft("");
  };

  if (!me) return <div className="loading">Loading…</div>;

  return (
    <div className="messages-container">
      {/* Sidebar with users */}
      <div className="conversations">
        <h3>All Users</h3>
        {users.map((u) => (
          <div
            key={u._id}
            className={`conversation-item ${
              selected?._id === u._id ? "active" : ""
            }`}
            onClick={() => {
              setSelected(u);
              setMessages([]);
            }}
          >
            <div className="avatar">
              {u.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <div style={{ fontWeight: 600 }}>{u.name}</div>
              <small style={{ color: "#666" }}>{u.email}</small>
            </div>
          </div>
        ))}
      </div>

      {/* Chat panel */}
      <div className="chat-panel">
        <div className="chat-header">
          {selected ? (
            <h3 style={{ margin: 0 }}>Chat with {selected.name}</h3>
          ) : (
            <h3 style={{ margin: 0 }}>Select a user</h3>
          )}
        </div>

        <div className="chat-list">
          {messages.map((m, i) => {
            const mine = (me._id || me.id) === m.from;
            return (
              <div key={i} className={`msg ${mine ? "mine" : ""}`}>
                <div className="bubble">{m.text}</div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {selected && (
          <div className="chat-input">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type a message…"
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button onClick={send} className="btn-primary">
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
