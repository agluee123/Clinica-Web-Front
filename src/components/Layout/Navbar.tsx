import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface NavbarProps {
  title?: string;
  onOpenMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = React.memo(({ title = 'Sistema de Gestión Clínica', onOpenMobileMenu }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <header className="app-header py-2 px-3 px-md-4 d-flex justify-content-between align-items-center gap-2">
      <div className="d-flex align-items-center gap-2 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="btn btn-sm btn-outline-secondary d-md-none flex-shrink-0"
            aria-label="Abrir menú de navegación"
          >
            <i className="bi bi-list fs-5"></i>
          </button>
        )}
        <span className="badge badge-soft-primary px-2 py-1 small fw-semibold text-truncate">
          Clínica Anahí
        </span>
        <span className="mb-0 fw-medium d-none d-md-inline text-secondary small text-truncate">
          / {title}
        </span>
      </div>

      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        <button
          onClick={toggleDarkMode}
          type="button"
          className="btn btn-sm btn-outline-secondary px-2 px-md-3 py-1 d-flex align-items-center gap-2"
          title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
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
              className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 px-2 px-md-3"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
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
