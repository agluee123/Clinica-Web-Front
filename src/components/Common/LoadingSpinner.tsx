import React from 'react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Cargando datos...' }) => {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary mb-2" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
        <span className="visually-hidden">Cargando...</span>
      </div>
      <span className="text-muted small">{message}</span>
    </div>
  );
};
