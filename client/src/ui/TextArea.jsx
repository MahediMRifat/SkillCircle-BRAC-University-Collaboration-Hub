import React from 'react';

export default function TextArea({ label, hint, ...props }) {
  return (
    <label style={{ display: 'grid', gap: 6 }}>
      {label && <div style={{ fontWeight: 600 }}>{label}</div>}
      <textarea className="textarea" {...props} />
      {hint && <small style={{ color: 'var(--muted)' }}>{hint}</small>}
    </label>
  );
}
