import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../Common/LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading, hasRole } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <LoadingSpinner message="Verificando sesión..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasRole(...allowedRoles)) {
    return (
      <div className="text-center py-5">
        <div className="display-1 text-warning mb-3">
          <i className="bi bi-shield-lock-fill"></i>
        </div>
        <h3 className="fw-bold">Acceso Denegado</h3>
        <p className="text-muted">No tiene los permisos requeridos para acceder a esta sección.</p>
        <a href="/" className="btn btn-outline-primary btn-sm mt-2">
          Volver al Inicio
        </a>
      </div>
    );
  }

  return <>{children}</>;
};
