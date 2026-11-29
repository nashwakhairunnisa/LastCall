import React from 'react';
import './Badge.css';

/**
 * Reusable Badge / Chip component for categories and expiry statuses
 * @param {'safe' | 'warning' | 'expired' | 'neutral' | 'sage'} variant
 * @param {'sm' | 'md'} size
 */
export default function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  icon: Icon,
  className = '',
  ...props
}) {
  return (
    <span className={`badge badge-${variant} badge-${size} ${className}`} {...props}>
      {Icon && <Icon size={size === 'sm' ? 12 : 14} className="badge-icon" />}
      <span>{children}</span>
    </span>
  );
}
