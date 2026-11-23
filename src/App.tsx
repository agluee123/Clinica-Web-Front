import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { MainLayout } from './components/Layout/MainLayout';

// Páginas
import { LoginPage } from './pages/Auth/LoginPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { PacientesListPage } from './pages/Pacientes/PacientesListPage';
import { HistoriaClinicaPage } from './pages/Pacientes/HistoriaClinicaPage';
import { MedicosListPage } from './pages/Medicos/MedicosListPage';
import { TurnosListPage } from './pages/Turnos/TurnosListPage';
import { CalendarioPage } from './pages/Calendario/CalendarioPage';
import { AtencionConsultaPage } from './pages/Consultas/AtencionConsultaPage';
import { ObrasSocialesListPage } from './pages/ObrasSociales/ObrasSocialesListPage';
import { UsuariosListPage } from './pages/Usuarios/UsuariosListPage';
import { BitacoraListPage } from './pages/Bitacora/BitacoraListPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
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

              {/* Usuarios */}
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
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
