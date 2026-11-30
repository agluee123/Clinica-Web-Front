import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Por favor complete su correo y contraseña.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const success = await login(email.trim(), password, rememberMe);
      if (success) {
        navigate('/');
      } else {
        setError('Credenciales incorrectas. Verifique su correo o contraseña.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error de conexión con el servidor. Intente nuevamente.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fillCredentials = (fillEmail: string, fillPass: string) => {
    setEmail(fillEmail);
    setPassword(fillPass);
    setError(null);
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100 p-3 position-relative"
      style={{
        backgroundColor: 'var(--bg-body)',
        backgroundImage: 'radial-gradient(circle at 50% 10%, rgba(79, 70, 229, 0.12), transparent 50%)',
      }}
    >
      {/* Dark/Light mode toggle */}
      <button
        onClick={toggleDarkMode}
        type="button"
        className="btn btn-sm btn-outline-secondary position-absolute top-0 end-0 m-3 m-md-4 rounded-pill px-3 py-1 shadow-xs"
      >
        <i className={`bi ${darkMode ? 'bi-sun-fill text-warning' : 'bi-moon-stars'} me-1`}></i>
        <span className="small">{darkMode ? 'Modo Claro' : 'Modo Oscuro'}</span>
      </button>

      <div
        className="card border shadow-lg p-4 p-md-5"
        style={{
          maxWidth: '440px',
          width: '100%',
          borderRadius: '24px',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* Clinic Logo & Brand */}
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-4 shadow-sm mb-3"
            style={{
              width: '64px',
              height: '64px',
              background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
              color: '#ffffff',
            }}
          >
            <i className="bi bi-hospital fs-1"></i>
          </div>
          <h3 className="fw-bold mb-1 tracking-tight">Clinica.Web</h3>
          <p className="text-secondary small mb-0">Sistema Integral de Gestión Clínica & Turnos</p>
        </div>

        {error && <AlertMessage type="danger" message={error} onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit}>
          {/* Email input */}
          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">Correo Electrónico</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 text-muted">
                <i className="bi bi-envelope"></i>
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

          {/* Password input */}
          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">Contraseña</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 text-muted">
                <i className="bi bi-lock"></i>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control border-start-0 border-end-0 ps-0"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="input-group-text bg-transparent border-start-0 text-muted"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          {/* Remember me checkbox */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="rememberMeCheck"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label className="form-check-label small text-secondary" htmlFor="rememberMeCheck">
                Recordar mi sesión
              </label>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2 rounded-3 shadow-sm mb-4"
          >
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Ingresando al sistema...</span>
              </>
            ) : (
              <>
                <span>Iniciar Sesión</span>
                <i className="bi bi-arrow-right"></i>
              </>
            )}
          </button>
        </form>

        {/* Demo Fast Access Pills */}
        <div className="border-top pt-3">
          <span className="d-block text-center text-muted small mb-2 fw-medium" style={{ fontSize: '0.78rem' }}>
            Acceso Rápido de Prueba (Demo)
          </span>
          <div className="d-flex flex-wrap gap-2 justify-content-center">
            <button
              type="button"
              onClick={() => fillCredentials('admin@clinica.local', 'Admin123!')}
              className="btn btn-sm badge-soft-primary rounded-pill px-3 py-1 border-0"
            >
              <i className="bi bi-shield-lock me-1"></i> Admin
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('medico@clinica.local', 'Medico123!')}
              className="btn btn-sm badge-soft-success rounded-pill px-3 py-1 border-0"
            >
              <i className="bi bi-heart-pulse me-1"></i> Médico
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('recepcion@clinica.local', 'Recepcion123!')}
              className="btn btn-sm badge-soft-warning rounded-pill px-3 py-1 border-0"
            >
              <i className="bi bi-calendar-check me-1"></i> Recepción
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
