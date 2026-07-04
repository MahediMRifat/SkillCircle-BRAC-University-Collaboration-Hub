import React from 'react';
import Button from './Button';

export default function EmptyState({ title = 'Nothing here yet', description, ctaText, onCta }) {
  return (
    <div className="empty">
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {description && <p style={{ color: 'var(--muted)' }}>{description}</p>}
      {ctaText && <Button onClick={onCta}>{ctaText}</Button>}
    </div>
  );
}
