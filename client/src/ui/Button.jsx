import React from 'react';

export default function Button({
  as: As = 'button',
  variant = 'primary', // primary | secondary | ghost | success | danger
  className = '',
  children,
  ...props
}) {
  return (
    <As className={`btn btn-${variant} ${className}`} {...props}>
      {children}
    </As>
  );
}
