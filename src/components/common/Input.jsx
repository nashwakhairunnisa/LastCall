import React from 'react';
import './Input.css';

/**
 * Reusable Input / Select / Textarea component with label and error handling
 */
export default function Input({
  label,
  id,
  type = 'text',
  error,
  helperText,
  required = false,
  className = '',
  as = 'input', // 'input' | 'textarea' | 'select'
  children,
  ...props
}) {
  const Component = as;
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`form-group ${error ? 'has-error' : ''} ${className}`}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label} {required && <span className="required-star">*</span>}
        </label>
      )}

      <Component
        id={inputId}
        type={as === 'input' ? type : undefined}
        className={`form-control ${as === 'textarea' ? 'form-textarea' : ''}`}
        aria-invalid={!!error}
        {...props}
      >
        {children}
      </Component>

      {error ? (
        <p className="form-feedback error-text">{error}</p>
      ) : helperText ? (
        <p className="form-feedback helper-text">{helperText}</p>
      ) : null}
    </div>
  );
}
