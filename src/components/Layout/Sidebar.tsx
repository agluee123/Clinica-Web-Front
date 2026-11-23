import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface SidebarProps {
  expanded: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ expanded, onToggle }) => {
  const { hasRole } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <nav className={`sidebar bg-dark text-white d-flex flex-column ${expanded ? 'expanded' : ''}`}>
      <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom border-secondary">
        <div className="d-flex align-items-center overflow-hidden">
          <i className="bi bi-hospital fs-4 text-primary me-2"></i>
          {expanded && <span className="sidebar-brand-text fw-bold fs-6">Clinica.Web</span>}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="btn btn-sm btn-outline-light border-0"
          title={expanded ? 'Colapsar barra' : 'Expandir barra'}
        >
          <i className="bi bi-list fs-5"></i>
        </button>
      </div>

      <ul className="nav nav-pills flex-column mt-3 mb-auto px-2">
        <li className="nav-item">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-speedometer2 fs-5"></i>
            <span className="sidebar-text">Inicio</span>
          </NavLink>
        </li>

        {hasRole('Administrador', 'Recepcionista', 'RecursosHumanos', 'Medico') && (
          <li className="nav-item">
            <NavLink to="/pacientes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-people fs-5"></i>
              <span className="sidebar-text">Pacientes</span>
            </NavLink>
          </li>
        )}

        {hasRole('Administrador', 'RecursosHumanos') && (
          <li className="nav-item">
            <NavLink to="/medicos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-person-badge fs-5"></i>
              <span className="sidebar-text">Médicos</span>
            </NavLink>
          </li>
        )}

        {hasRole('Administrador', 'Medico', 'Recepcionista') && (
          <li className="nav-item">
            <NavLink to="/calendario" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-calendar3 fs-5"></i>
              <span className="sidebar-text">Calendario</span>
            </NavLink>
          </li>
        )}

        {hasRole('Administrador', 'Recepcionista', 'RecursosHumanos') && (
          <>
            <li className="nav-item">
              <NavLink to="/turnos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <i className="bi bi-table fs-5"></i>
                <span className="sidebar-text">Turnos</span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/obras-sociales" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <i className="bi bi-shield-check fs-5"></i>
                <span className="sidebar-text">Obras Sociales</span>
              </NavLink>
            </li>
          </>
        )}

        {hasRole('Administrador', 'RecursosHumanos') && (
          <li className="nav-item">
            <NavLink to="/usuarios" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-people-fill fs-5"></i>
              <span className="sidebar-text">Usuarios</span>
            </NavLink>
          </li>
        )}

        {hasRole('Administrador') && (
          <li className="nav-item">
            <NavLink to="/bitacora" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <i className="bi bi-journal-text fs-5"></i>
              <span className="sidebar-text">Bitácora</span>
            </NavLink>
          </li>
        )}
      </ul>

      <div className="mt-auto px-3 pb-3">
        <button
          type="button"
          onClick={toggleDarkMode}
          className="btn btn-sm btn-outline-light w-100 d-flex align-items-center justify-content-center py-2"
          title="Alternar modo oscuro"
        >
          <i className={`bi ${darkMode ? 'bi-sun-fill text-warning' : 'bi-moon-stars'} fs-6`}></i>
          {expanded && <span className="ms-2 sidebar-text">{darkMode ? 'Modo claro' : 'Modo oscuro'}</span>}
        </button>
      </div>
    </nav>
  );
};
