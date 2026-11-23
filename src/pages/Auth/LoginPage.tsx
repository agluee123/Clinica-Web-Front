import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor complete todos los campos.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const success = await login(email, password, rememberMe);
      if (success) {
        navigate('/');
      } else {
        setError('Credenciales inválidas. Por favor verifique su correo y contraseña.');
      }
    } catch {
      setError('Ocurrió un error al intentar iniciar sesión. Intente nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 p-3 position-relative" style={{ backgroundColor: 'var(--bg-body)' }}>
      <button
        onClick={toggleDarkMode}
        type="button"
        className="btn btn-sm btn-outline-secondary position-absolute top-0 end-0 m-4 rounded-pill px-3"
      >
        <i className={`bi ${darkMode ? 'bi-sun-fill text-warning' : 'bi-moon-stars'} me-1`}></i>
        {darkMode ? 'Modo claro' : 'Modo oscuro'}
      </button>

      <div className="card shadow-lg border-0 p-4" style={{ maxWidth: '420px', width: '100%', borderRadius: '16px' }}>
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary mb-3"
            style={{ width: '64px', height: '64px' }}
          >
            <i className="bi bi-hospital fs-1"></i>
          </div>
          <h3 className="fw-bold mb-1">Clinica.Web</h3>
          <p className="text-muted small">Ingrese sus credenciales para acceder al sistema</p>
        </div>

        {error && <AlertMessage type="danger" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Correo Electrónico</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0">
                <i className="bi bi-envelope text-muted"></i>
              </span>
              <input
                type="email"
                className="form-control border-start-0 ps-0"
                placeholder="ejemplo@clinica.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Contraseña</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0">
                <i className="bi bi-lock text-muted"></i>
              </span>
              <input
                type="password"
                className="form-control border-start-0 ps-0"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label className="form-check-label small" htmlFor="rememberMe">
                Recordarme
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-100 py-2 fw-semibold rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
          >
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Ingresando...</span>
              </>
            ) : (
              <>
                <i className="bi bi-box-arrow-in-right"></i>
                <span>Iniciar Sesión</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
