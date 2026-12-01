import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  expanded: boolean;
  mobileOpen?: boolean;
  onToggle: () => void;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({ expanded, mobileOpen = false, onToggle, onCloseMobile }) => {
  const { user, hasRole } = useAuth();

  const getInitials = (email?: string) => {
    if (!email) return 'U';
    return email.substring(0, 2).toUpperCase();
  };

  return (
    <nav className={`sidebar bg-dark text-white d-flex flex-column ${expanded ? 'expanded' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      {/* Floating Collapse/Expand Toggle on Sidebar Edge */}
      <button
        type="button"
        onClick={onToggle}
        className="sidebar-toggle-btn"
        title={expanded ? 'Colapsar barra' : 'Expandir barra'}
        aria-label={expanded ? 'Colapsar barra' : 'Expandir barra'}
      >
        <i className={`bi ${expanded ? 'bi-chevron-left' : 'bi-chevron-right'}`}></i>
      </button>

      {/* Brand Header */}
      <div
        className={`d-flex align-items-center py-3 border-bottom border-dark-subtle ${
          expanded ? 'justify-content-start px-3' : 'justify-content-center px-2'
        }`}
      >
        <div className="d-flex align-items-center overflow-hidden gap-2">
          <div
            className="d-flex align-items-center justify-content-center rounded-3 bg-primary text-white shadow-sm flex-shrink-0"
            style={{ width: '38px', height: '38px' }}
          >
            <i className="bi bi-hospital fs-5"></i>
          </div>
          {expanded && (
            <div className="d-flex flex-column lh-sm overflow-hidden">
              <span className="fw-bold fs-6 text-white text-truncate">Clinica.Web</span>
              <span className="text-secondary small" style={{ fontSize: '0.72rem' }}>
                Gestión Médica
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-grow-1 overflow-y-auto py-3 px-2" onClick={onCloseMobile}>
        {/* Section: Principal */}
        <div className="nav flex-column gap-1">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Inicio">
            <i className="bi bi-grid-1x2 fs-5 flex-shrink-0"></i>
            <span className="sidebar-text">Panel Principal</span>
          </NavLink>

          {/* Section: Asistencia Clínica */}
          {hasRole('Administrador', 'Recepcionista', 'RecursosHumanos', 'Medico') && (
            <NavLink to="/pacientes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Pacientes">
              <i className="bi bi-people fs-5 flex-shrink-0"></i>
              <span className="sidebar-text">Pacientes</span>
            </NavLink>
          )}

          {hasRole('Administrador', 'Medico', 'Recepcionista') && (
            <NavLink to="/calendario" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Calendario">
              <i className="bi bi-calendar3 fs-5 flex-shrink-0"></i>
              <span className="sidebar-text">Calendario Agenda</span>
            </NavLink>
          )}

          {hasRole('Administrador', 'Recepcionista', 'RecursosHumanos') && (
            <NavLink to="/turnos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Turnos">
              <i className="bi bi-table fs-5 flex-shrink-0"></i>
              <span className="sidebar-text">Lista de Turnos</span>
            </NavLink>
          )}

          {/* Section: Gestión Médica y Staff */}
          {hasRole('Administrador', 'RecursosHumanos') && (
            <NavLink to="/medicos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Médicos">
              <i className="bi bi-person-badge fs-5 flex-shrink-0"></i>
              <span className="sidebar-text">Cuerpo Médico</span>
            </NavLink>
          )}

          {hasRole('Administrador', 'Recepcionista', 'RecursosHumanos') && (
            <NavLink to="/obras-sociales" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Obras Sociales">
              <i className="bi bi-shield-check fs-5 flex-shrink-0"></i>
              <span className="sidebar-text">Obras Sociales</span>
            </NavLink>
          )}

          {/* Section: Administración */}
          {hasRole('Administrador', 'RecursosHumanos') && (
            <NavLink to="/usuarios" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Usuarios">
              <i className="bi bi-person-gear fs-5 flex-shrink-0"></i>
              <span className="sidebar-text">Usuarios y Roles</span>
            </NavLink>
          )}

          {hasRole('Administrador') && (
            <NavLink to="/bitacora" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title="Bitácora">
              <i className="bi bi-journal-text fs-5 flex-shrink-0"></i>
              <span className="sidebar-text">Bitácora / Auditoría</span>
            </NavLink>
          )}
        </div>
      </div>

      {/* User Footer in Sidebar */}
      {user && (
        <div className={`p-3 border-top border-dark-subtle mt-auto ${expanded ? '' : 'd-flex justify-content-center px-2'}`}>
          <div className="d-flex align-items-center gap-2">
            <div className="avatar-initials flex-shrink-0">
              {getInitials(user.email)}
            </div>
            {expanded && (
              <div className="d-flex flex-column overflow-hidden lh-sm">
                <span className="text-white small fw-semibold text-truncate" style={{ maxWidth: '150px' }}>
                  {user.email}
                </span>
                <span className="text-secondary" style={{ fontSize: '0.7rem' }}>
                  {user.roles?.[0] ?? 'Usuario'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
});

Sidebar.displayName = 'Sidebar';
