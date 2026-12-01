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

const getAccentStyle = (gradientClass: string) => {
  switch (gradientClass) {
    case 'kpi-gradient-pacientes':
      return { card: 'kpi-accent-teal', icon: 'badge-soft-primary' };
    case 'kpi-gradient-medicos':
      return { card: 'kpi-accent-navy', icon: 'badge-soft-indigo' };
    case 'kpi-gradient-turnos':
      return { card: 'kpi-accent-blue', icon: 'badge-soft-amber' };
    case 'kpi-gradient-obras':
      return { card: 'kpi-accent-cyan', icon: 'badge-soft-cyan' };
    default:
      return { card: 'kpi-accent-teal', icon: 'badge-soft-primary' };
  }
};

export const KpiCard: React.FC<KpiCardProps> = React.memo(({ title, value, icon, gradientClass, to, subtitle }) => {
  const accent = getAccentStyle(gradientClass);

  const content = (
    <div className={`kpi-card ${accent.card} p-3 p-md-4 h-100`}>
      <div className="d-flex justify-content-between align-items-start gap-2">
        <div className="min-w-0">
          <span className="text-secondary small fw-semibold text-uppercase d-block mb-1" style={{ fontSize: '0.73rem', letterSpacing: '0.04em' }}>
            {title}
          </span>
          <h2 className="h2 fw-bold mb-1 tabular-nums text-body">{value}</h2>
          {subtitle && (
            <span className="text-muted small d-flex align-items-center gap-1 text-truncate">
              <i className="bi bi-dot"></i> {subtitle}
            </span>
          )}
        </div>
        <div className={`kpi-icon-box ${accent.icon}`}>
          <i className={`bi ${icon}`}></i>
        </div>
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="text-decoration-none d-block h-100">
        {content}
      </Link>
    );
  }

  return content;
});

KpiCard.displayName = 'KpiCard';
