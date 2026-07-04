// client/src/components/Chat.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import socket, { joinProjectRoom, joinUserRoom } from '../utils/socket';

export default function Chat({ projectId, recipientId }) {
  // If projectId is passed → project room chat
  // If recipientId is passed → DM chat
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const me = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('user')) || null; } catch { return null; }
  }, []);
  const token = localStorage.getItem('token') || '';
  const listRef = useRef(null);

  // join appropriate room(s)
  useEffect(() => {
    if (me?._id) joinUserRoom(me._id);
    if (projectId) joinProjectRoom(projectId);
  }, [me?._id, projectId]);

  // scroll to bottom on new message
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  // listen for socket messages
  useEffect(() => {
    const onDM = (msg) => {
      // DM messages from server: { from, to, text, createdAt }
      if (recipientId) {
        const relevant =
          (String(msg.from) === String(me?._id) && String(msg.to) === String(recipientId)) ||
          (String(msg.to) === String(me?._id) && String(msg.from) === String(recipientId));
        if (relevant) setMessages((prev) => [...prev, msg]);
      }
    };

    const onProject = (payload) => {
      // Project messages from server: { projectId, user, content, timestamp }
      if (projectId && String(payload.projectId) === String(projectId)) {
        setMessages((prev) => [
          ...prev,
          {
            from: payload.user?._id || 'system',
            text: payload.content,
            createdAt: payload.timestamp || new Date().toISOString(),
            _kind: 'project',
          },
        ]);
      }
    };

    socket.on('message', onDM);
    socket.on('project:message', onProject);
    return () => {
      socket.off('message', onDM);
      socket.off('project:message', onProject);
    };
  }, [recipientId, projectId, me?._id]);

  // initial load for DMs from REST if recipientId provided
  useEffect(() => {
    (async () => {
      if (!recipientId || !token) return;
      try {
        const r = await fetch(`/api/messages/${recipientId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const d = await r.json();
        if (d?.success && Array.isArray(d.messages)) {
          // normalize fields to { from, to, text, createdAt }
          setMessages(
            d.messages.map((m) => ({
              from: m.sender,
              to: m.recipient,
              text: m.text,
              createdAt: m.createdAt,
            }))
          );
        }
      } catch {
        // ignore
      }
    })();
  }, [recipientId, token]);

  const send = async () => {
    if (!text.trim()) return;

    if (recipientId) {
      // DM: send through REST and reflect via socket echo (server does both)
      try {
        const r = await fetch('/api/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ recipientId, text }),
        });
        const d = await r.json();
        if (d?.success) {
          // optimistic update (server also emits)
          setMessages((prev) => [
            ...prev,
            { from: me?._id, to: recipientId, text, createdAt: new Date().toISOString() },
          ]);
          setText('');
        }
      } catch {
        // noop
      }
      return;
    }

    if (projectId) {
      // Project room message through socket only
      socket.emit('project:message', {
        projectId,
        message: {
          user: { _id: me?._id, name: me?.name },
          content: text,
          timestamp: new Date().toISOString(),
        },
      });
      setMessages((prev) => [
        ...prev,
        { from: me?._id, text, createdAt: new Date().toISOString(), _kind: 'project' },
      ]);
      setText('');
    }
  };

  return (
    <div className="chat-container" style={{ display: 'flex', flexDirection: 'column', height: 420 }}>
      <div
        ref={listRef}
        className="chat-messages"
        style={{ flex: 1, overflowY: 'auto', padding: 12, background: '#f7f7fb', borderRadius: 8 }}
      >
        {messages.map((m, i) => {
          const mine = String(m.from) === String(me?._id);
          return (
            <div key={i} className={`chat-message ${mine ? 'me' : ''}`}>
              <div className="bubble">
                <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 2 }}>
                  {mine ? 'You' : m._kind === 'project' ? 'Project' : 'Them'}
                </div>
                <div>{m.text}</div>
                <div style={{ fontSize: 11, opacity: 0.5, marginTop: 4 }}>
                  {new Date(m.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="chat-input" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
        />
        <button onClick={send}>Send</button>
      </div>
    </div>
  );
}
