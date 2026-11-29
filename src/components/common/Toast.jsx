import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import './Toast.css';

/**
 * Transient Toast notification
 * @param {'success' | 'warning' | 'error' | 'info'} type
 */
export default function Toast({
  message,
  type = 'success',
  duration = 3000,
  onClose
}) {
  useEffect(() => {
    if (duration > 0 && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const icons = {
    success: CheckCircle2,
    warning: AlertCircle,
    error: AlertCircle,
    info: Info
  };

  const IconComponent = icons[type] || Info;

  return (
    <div className={`toast toast-${type}`} role="alert">
      <IconComponent size={18} className="toast-icon" />
      <span className="toast-message">{message}</span>
      {onClose && (
        <button type="button" className="toast-close" onClick={onClose} aria-label="Dismiss toast">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
