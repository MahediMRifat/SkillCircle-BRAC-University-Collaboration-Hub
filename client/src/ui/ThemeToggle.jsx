import React from 'react';

export default function ThemeToggle() {
  const [dark, setDark] = React.useState(
    typeof document !== 'undefined' && document.body.classList.contains('theme-dark')
  );

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) document.body.classList.add('theme-dark');
    else document.body.classList.remove('theme-dark');
  };

  return (
    <button className="btn btn-secondary" onClick={toggle} style={{ width: '100%' }}>
      {dark ? '🌙 Dark' : '☀️ Light'} mode
    </button>
  );
}
