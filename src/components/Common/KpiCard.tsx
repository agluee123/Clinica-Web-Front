import React from 'react';
import { Link } from 'react-router-dom';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: string;
  gradientClass: string;
  to?: string;
  subtitle?: string;
}

export const KpiCard: React.FC<KpiCardProps> = React.memo(({ title, value, icon, gradientClass, to, subtitle }) => {
  const content = (
    <div className={`kpi-card text-white p-3 p-md-4 shadow-sm h-100 ${gradientClass}`}>
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <span className="text-white text-opacity-75 small fw-semibold text-uppercase letter-spacing mb-1 d-block">
            {title}
          </span>
          <h2 className="display-6 fw-bold mb-1 text-white">{value}</h2>
          {subtitle && (
            <span className="text-white text-opacity-75 small d-flex align-items-center gap-1">
              <i className="bi bi-clock-history"></i> {subtitle}
            </span>
          )}
        </div>
        <div className="kpi-icon-glow">
          <i className={`bi ${icon} fs-4 text-white`}></i>
        </div>
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="text-decoration-none">
        {content}
      </Link>
    );
  }

  return content;
});

KpiCard.displayName = 'KpiCard';
