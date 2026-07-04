import React from 'react';

export default function Avatar({ src, name }) {
  const letter = (name || 'U')?.[0]?.toUpperCase();
  return (
    <div className="avatar">
      {src ? <img src={src} alt={name} /> : <span>{letter}</span>}
    </div>
  );
}
