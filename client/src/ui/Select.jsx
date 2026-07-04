import React from 'react';

export default function Select({ label, hint, children, ...props }) {
  return (
    <label style={{ display: 'grid', gap: 6 }}>
      {label && <div style={{ fontWeight: 600 }}>{label}</div>}
      <select className="select" {...props}>{children}</select>
      {hint && <small style={{ color: 'var(--muted)' }}>{hint}</small>}
    </label>
  );
}
