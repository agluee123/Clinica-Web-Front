import React from 'react';
import { Link } from 'react-router-dom';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: string;
  gradientClass: string;
  to?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({ title, value, icon, gradientClass, to }) => {
  const content = (
    <div className={`card border-0 shadow-sm h-100 ${gradientClass}`} style={{ borderRadius: '12px' }}>
      <div className="card-body text-white p-3 p-md-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h6 className="card-subtitle mb-1 opacity-75 fw-normal text-white">{title}</h6>
            <h2 className="card-title mb-0 fw-bold">{value}</h2>
          </div>
          <i className={`bi ${icon} fs-1 opacity-50`}></i>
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
};
