import React from 'react';
import './MetricCard.css';

/**
 * Reusable MetricCard Component for the Dashboard
 *
 * @param {object} props
 * @param {string} props.title - Metric title (e.g. "Total Items")
 * @param {number} props.count - Number to display
 * @param {string} props.subtitle - Descriptive helper text
 * @param {React.ComponentType} props.icon - Lucide icon component
 * @param {'neutral' | 'warning' | 'danger' | 'safe'} [props.variant='neutral']
 * @param {boolean} [props.isActive=false] - Whether this metric is currently filtering the list
 * @param {() => void} [props.onClick] - Click handler
 */
export default function MetricCard({
  title,
  count,
  subtitle,
  icon: Icon,
  variant = 'neutral',
  isActive = false,
  onClick
}) {
  const handleKeyDown = (e) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`card metric-card metric-card-${variant} ${isActive ? 'is-active' : ''}`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      aria-pressed={isActive}
    >
      <div className="metric-card-header">
        <span className="metric-card-title">{title}</span>
        {Icon && (
          <div className="metric-card-icon-wrapper">
            <Icon size={20} className="metric-card-icon" />
          </div>
        )}
      </div>

      <div className="metric-card-count">{count}</div>

      <div className="metric-card-footer">
        <span className="metric-card-subtitle">{subtitle}</span>
        {isActive && <span className="metric-card-active-pill">Active Filter</span>}
      </div>
    </div>
  );
}
