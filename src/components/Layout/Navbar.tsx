import React from 'react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  title?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ title = 'Clinica.Web' }) => {
  const { user, logout } = useAuth();

  return (
    <header className="app-header py-2 px-4 shadow-sm d-flex justify-content-between align-items-center">
      <div className="d-flex align-items-center">
        <h5 className="mb-0 fw-semibold">{title}</h5>
      </div>

      <div className="d-flex align-items-center gap-3">
        {user ? (
          <>
            <div className="d-flex flex-column text-end">
              <span className="fw-medium small">{user.email}</span>
              <div className="d-flex gap-1 justify-content-end">
                {user.roles?.map((r) => (
                  <span key={r} className="badge bg-primary-subtle text-primary border border-primary-subtle" style={{ fontSize: '0.7rem' }}>
                    {r}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={logout}
              type="button"
              className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
              title="Cerrar sesión"
            >
              <i className="bi bi-box-arrow-right"></i>
              <span className="d-none d-sm-inline">Salir</span>
            </button>
          </>
        ) : null}
      </div>
    </header>
  );
};
