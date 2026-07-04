import React from 'react';

export default function Stat({ label, value, hint }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 28, fontWeight: 800 }}>{value}</div>
      <div style={{ color: 'var(--muted)' }}>{label}</div>
      {hint && <div style={{ marginTop: 6, fontSize: 12, color: 'var(--muted)' }}>{hint}</div>}
    </div>
  );
}
