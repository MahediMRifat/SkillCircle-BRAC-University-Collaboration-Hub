import React from 'react';

export default function Card({ title, actions, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-header">
          <div className="card-title">{title}</div>
          <div>{actions}</div>
        </div>
      )}
      {children}
    </div>
  );
}
