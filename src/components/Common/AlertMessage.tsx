import React from 'react';

interface AlertMessageProps {
  type?: 'success' | 'danger' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
}

export const AlertMessage: React.FC<AlertMessageProps> = ({ type = 'info', message, onClose }) => {
  if (!message) return null;

  return (
    <div className={`alert alert-${type} alert-dismissible fade show d-flex align-items-center mb-3`} role="alert">
      <i
        className={`bi me-2 ${
          type === 'success'
            ? 'bi-check-circle-fill'
            : type === 'danger'
            ? 'bi-exclamation-triangle-fill'
            : type === 'warning'
            ? 'bi-exclamation-circle-fill'
            : 'bi-info-circle-fill'
        }`}
      ></i>
      <div className="flex-grow-1">{message}</div>
      {onClose && (
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
      )}
    </div>
  );
};
