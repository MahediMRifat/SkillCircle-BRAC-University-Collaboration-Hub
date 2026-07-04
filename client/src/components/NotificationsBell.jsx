import React, { useEffect, useState } from 'react';

export default function NotificationsBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const r = await fetch('/api/notifications/mine', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const d = await r.json();
        if (d.success) {
          const unread = (d.notifications || []).filter((n) => !n.is_read).length;
          setCount(unread);
        }
      } catch {
        // ignore
      }
    };
    load();
  }, []);

  return (
    <span title="Notifications">
      🔔{' '}
      <span
        style={{
          background: '#e74c3c',
          color: '#fff',
          padding: '2px 6px',
          borderRadius: 12,
          marginLeft: 6,
          fontSize: 12,
        }}
      >
        {count}
      </span>
    </span>
  );
}
