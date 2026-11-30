import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface NavbarProps {
  title?: string;
}

export const Navbar: React.FC<NavbarProps> = React.memo(({ title = 'Sistema de Gestión Clínica' }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <header className="app-header py-2 px-3 px-md-4 d-flex justify-content-between align-items-center">
      <div className="d-flex align-items-center gap-2">
        <span className="badge badge-soft-primary px-2 py-1 rounded-pill small fw-semibold">
          Clínica Anahí
        </span>
        <h6 className="mb-0 fw-semibold d-none d-md-inline text-secondary fs-6">
          / {title}
        </h6>
      </div>

      <div className="d-flex align-items-center gap-2 gap-md-3">
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          type="button"
          className="btn btn-sm btn-outline-secondary rounded-pill px-3 py-1 d-flex align-items-center gap-2"
          title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          <i className={`bi ${darkMode ? 'bi-sun-fill text-warning' : 'bi-moon-stars-fill text-primary'}`}></i>
          <span className="d-none d-lg-inline small fw-medium">
            {darkMode ? 'Modo Claro' : 'Modo Oscuro'}
          </span>
        </button>

        {user ? (
          <>
            <div className="d-none d-sm-flex flex-column text-end lh-sm">
              <span className="fw-semibold small">{user.email}</span>
              <div className="d-flex gap-1 justify-content-end mt-1">
                {user.roles?.map((r) => (
                  <span
                    key={r}
                    className="badge badge-soft-primary px-2 py-0"
                    style={{ fontSize: '0.68rem', fontWeight: 600 }}
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={logout}
              type="button"
              className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 rounded-pill px-3 shadow-xs"
              title="Cerrar sesión"
            >
              <i className="bi bi-box-arrow-right"></i>
              <span className="d-none d-md-inline small">Cerrar sesión</span>
            </button>
          </>
        ) : null}
      </div>
    </header>
  );
});

Navbar.displayName = 'Navbar';
