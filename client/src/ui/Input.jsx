import React from 'react';

export default function Input({ label, hint, ...props }) {
  return (
    <label style={{ display: 'grid', gap: 6 }}>
      {label && <div style={{ fontWeight: 600 }}>{label}</div>}
      <input className="input" {...props} />
      {hint && <small style={{ color: 'var(--muted)' }}>{hint}</small>}
    </label>
  );
}
