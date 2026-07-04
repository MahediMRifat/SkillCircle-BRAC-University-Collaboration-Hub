// client/src/components/Comments.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';

export default function Comments({ referenceType, referenceId }) {
  const [list, setList] = useState([]);
  const [text, setText] = useState('');
  const token = useMemo(() => localStorage.getItem('token') || '', []);

  const load = useCallback(async () => {
    if (!referenceType || !referenceId) return;
    try {
      const r = await fetch(`/api/comments?reference_type=${referenceType}&reference_id=${referenceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await r.json();
      if (d?.success && Array.isArray(d.comments)) setList(d.comments);
    } catch {
      // ignore
    }
  }, [referenceType, referenceId, token]);

  useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!text.trim()) return;
    try {
      const r = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          reference_type: referenceType,
          reference_id: referenceId,
          content: text,
        }),
      });
      const d = await r.json();
      if (d?.success) {
        setText('');
        load();
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="comments-container">
      {list.map((c) => (
        <div className="comment" key={c._id}>
          <div className="comment-header">
            <span>{c.user_id?.name || 'User'}</span>
            <span>{new Date(c.timestamp).toLocaleString()}</span>
          </div>
          <div className="comment-content">{c.content}</div>
        </div>
      ))}

      <div className="add-comment">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
        />
        <button onClick={add}>Post</button>
      </div>
    </div>
  );
}
