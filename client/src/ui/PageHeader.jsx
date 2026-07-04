import React from 'react';

export default function PageHeader({ title, actions }) {
  return (
    <div className="page-header">
      <div className="page-title">{title}</div>
      <div>{actions}</div>
    </div>
  );
}
