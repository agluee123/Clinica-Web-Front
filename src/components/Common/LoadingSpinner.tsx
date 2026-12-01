import React from 'react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Cargando datos...' }) => {
  return (
    <div className="d-flex flex-column justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary mb-3" role="status" style={{ width: '2.5rem', height: '2.5rem', borderWidth: '0.2em' }}>
        <span className="visually-hidden">Cargando...</span>
      </div>
      <span className="text-secondary small fw-medium">{message}</span>
    </div>
  );
};

export const PageSkeleton: React.FC = () => {
  return (
    <div className="py-4">
      {/* Header Skeleton */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <div className="skeleton-shimmer mb-2" style={{ width: '220px', height: '28px' }}></div>
          <div className="skeleton-shimmer" style={{ width: '320px', height: '16px' }}></div>
        </div>
        <div className="skeleton-shimmer" style={{ width: '120px', height: '38px', borderRadius: '8px' }}></div>
      </div>

      {/* Cards Skeleton */}
      <div className="row g-3 mb-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="col-12 col-sm-6 col-xl-3">
            <div className="card border-0 p-3 shadow-sm">
              <div className="skeleton-shimmer mb-2" style={{ width: '60%', height: '18px' }}></div>
              <div className="skeleton-shimmer" style={{ width: '40%', height: '32px' }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Table Skeleton */}
      <div className="card border-0 shadow-sm p-4">
        <div className="skeleton-shimmer mb-4" style={{ width: '30%', height: '20px' }}></div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="d-flex justify-content-between py-3 border-bottom border-light">
            <div className="skeleton-shimmer" style={{ width: '25%', height: '16px' }}></div>
            <div className="skeleton-shimmer" style={{ width: '20%', height: '16px' }}></div>
            <div className="skeleton-shimmer" style={{ width: '15%', height: '16px' }}></div>
            <div className="skeleton-shimmer" style={{ width: '10%', height: '16px' }}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ rows = 5, columns: _columns = 4 }) => {
  return (
    <div className="py-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="d-flex align-items-center justify-content-between py-3 px-3 border-bottom border-subtle">
          <div className="skeleton-shimmer" style={{ width: '25%', height: '18px' }}></div>
          <div className="skeleton-shimmer" style={{ width: '20%', height: '18px' }}></div>
          <div className="skeleton-shimmer" style={{ width: '15%', height: '18px' }}></div>
          <div className="skeleton-shimmer" style={{ width: '12%', height: '18px' }}></div>
        </div>
      ))}
    </div>
  );
};
