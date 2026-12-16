import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { MainLayout } from './components/Layout/MainLayout';
import { PageSkeleton } from './components/Common/LoadingSpinner';
import { ErrorBoundary } from './components/Common/ErrorBoundary';

// Vercel Best Practice: Route-based Code Splitting with React.lazy
const LoginPage = lazy(() => import('./pages/Auth/LoginPage').then(m => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import('./pages/Dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const PacientesListPage = lazy(() => import('./pages/Pacientes/PacientesListPage').then(m => ({ default: m.PacientesListPage })));
const HistoriaClinicaPage = lazy(() => import('./pages/Pacientes/HistoriaClinicaPage').then(m => ({ default: m.HistoriaClinicaPage })));
const MedicosListPage = lazy(() => import('./pages/Medicos/MedicosListPage').then(m => ({ default: m.MedicosListPage })));
const TurnosListPage = lazy(() => import('./pages/Turnos/TurnosListPage').then(m => ({ default: m.TurnosListPage })));
const AgendaConfigPage = lazy(() => import('./pages/Turnos/AgendaConfigPage').then(m => ({ default: m.AgendaConfigPage })));
const CalendarioPage = lazy(() => import('./pages/Calendario/CalendarioPage').then(m => ({ default: m.CalendarioPage })));
const AtencionConsultaPage = lazy(() => import('./pages/Consultas/AtencionConsultaPage').then(m => ({ default: m.AtencionConsultaPage })));
const ObrasSocialesListPage = lazy(() => import('./pages/ObrasSociales/ObrasSocialesListPage').then(m => ({ default: m.ObrasSocialesListPage })));
const UsuariosListPage = lazy(() => import('./pages/Usuarios/UsuariosListPage').then(m => ({ default: m.UsuariosListPage })));
const BitacoraListPage = lazy(() => import('./pages/Bitacora/BitacoraListPage').then(m => ({ default: m.BitacoraListPage })));

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <Suspense fallback={<PageSkeleton />}>
            <Routes>
              {/* Ruta pública */}
              <Route path="/login" element={<LoginPage />} />

              {/* Rutas protegidas dentro del Layout */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />

                {/* Pacientes */}
                <Route
                  path="pacientes"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'Recepcionista', 'RecursosHumanos', 'Medico']}>
                      <PacientesListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="pacientes/:id/historia-clinica"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'Recepcionista', 'RecursosHumanos', 'Medico']}>
                      <HistoriaClinicaPage />
                    </ProtectedRoute>
                  }
                />

                {/* Médicos */}
                <Route
                  path="medicos"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'RecursosHumanos']}>
                      <MedicosListPage />
                    </ProtectedRoute>
                  }
                />

                {/* Calendario y Turnos */}
                <Route
                  path="calendario"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'Medico', 'Recepcionista']}>
                      <CalendarioPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="turnos"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'Recepcionista', 'RecursosHumanos']}>
                      <TurnosListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="turnos/agenda"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'RecursosHumanos']}>
                      <AgendaConfigPage />
                    </ProtectedRoute>
                  }
                />

                {/* Consultas / Atención Médica */}
                <Route
                  path="consultas/atender/:turnoId"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'Medico']}>
                      <AtencionConsultaPage />
                    </ProtectedRoute>
                  }
                />

                {/* Obras Sociales */}
                <Route
                  path="obras-sociales"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'Recepcionista', 'RecursosHumanos']}>
                      <ObrasSocialesListPage />
                    </ProtectedRoute>
                  }
                />

                {/* Usuarios y Permisos */}
                <Route
                  path="usuarios"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador', 'RecursosHumanos']}>
                      <UsuariosListPage />
                    </ProtectedRoute>
                  }
                />

                {/* Bitácora de Auditoría */}
                <Route
                  path="bitacora"
                  element={
                    <ProtectedRoute allowedRoles={['Administrador']}>
                      <BitacoraListPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Redirección por defecto */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          </ErrorBoundary>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};
