import React from 'react';

interface AlertMessageProps {
  type?: 'success' | 'danger' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
}

export const AlertMessage: React.FC<AlertMessageProps> = React.memo(({ type = 'info', message, onClose }) => {
  if (!message) return null;

  const config = {
    success: { icon: 'bi-check-circle-fill', bg: 'badge-soft-success', text: 'text-success' },
    danger: { icon: 'bi-exclamation-octagon-fill', bg: 'badge-soft-danger', text: 'text-danger' },
    warning: { icon: 'bi-exclamation-triangle-fill', bg: 'badge-soft-warning', text: 'text-warning' },
    info: { icon: 'bi-info-circle-fill', bg: 'badge-soft-primary', text: 'text-primary' },
  }[type];

  return (
    <div
      className={`d-flex align-items-center justify-content-between p-3 rounded-3 mb-3 border shadow-xs ${config.bg}`}
      role="alert"
    >
      <div className="d-flex align-items-center gap-2">
        <i className={`bi ${config.icon} fs-5 ${config.text}`}></i>
        <span className="fw-medium small text-primary-emphasis">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          className="btn-close ms-2"
          aria-label="Cerrar"
          onClick={onClose}
          style={{ fontSize: '0.75rem' }}
        ></button>
      )}
    </div>
  );
});

AlertMessage.displayName = 'AlertMessage';
