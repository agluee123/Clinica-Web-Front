import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../api/dashboardService';
import { DashboardData } from '../../types';
import { KpiCard } from '../../components/Common/KpiCard';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await dashboardService.getDashboard();
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setError(res.message || 'Error al cargar los datos del panel.');
      }
    } catch {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Cargando panel de control..." />;
  }

  if (error || !data) {
    return (
      <div>
        <AlertMessage type="danger" message={error || 'Error al cargar el panel.'} />
        <button onClick={fetchDashboard} className="btn btn-outline-primary btn-sm">
          <i className="bi bi-arrow-clockwise me-1"></i> Reintentar
        </button>
      </div>
    );
  }

  const turnosPendientes = Math.max(
    0,
    data.turnosHoyAsignados - data.turnosHoyAtendidos - data.turnosHoyCancelados - data.turnosHoyAusentes
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Panel de control</h2>
          <p className="text-muted small mb-0">Resumen y métricas de la jornada clínica</p>
        </div>
        <button onClick={fetchDashboard} className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
          <i className="bi bi-arrow-clockwise"></i> Actualizar
        </button>
      </div>

      {/* KPIs principales con los gradientes solicitados */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Pacientes"
            value={data.totalPacientes}
            icon="bi-people"
            gradientClass="kpi-gradient-pacientes"
            to="/pacientes"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Médicos"
            value={data.totalMedicos}
            icon="bi-person-badge"
            gradientClass="kpi-gradient-medicos"
            to="/medicos"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Turnos hoy"
            value={`${data.turnosHoyAsignados} / ${data.turnosHoyTotal}`}
            icon="bi-calendar-check"
            gradientClass="kpi-gradient-turnos"
            to="/calendario"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Obras Sociales"
            value={data.totalObrasSociales}
            icon="bi-shield-check"
            gradientClass="kpi-gradient-obras"
            to="/obras-sociales"
          />
        </div>
      </div>

      {/* Ocupación y estados del día */}
      {data.turnosHoyTotal > 0 && (
        <div className="row g-3 mb-4">
          <div className="col-12 col-lg-4">
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h6 className="card-subtitle mb-3 text-muted">Ocupación del día</h6>
                <div className="d-flex align-items-center mb-2">
                  <div className="progress flex-grow-1" style={{ height: '14px', borderRadius: '7px' }}>
                    <div
                      className="progress-bar bg-success progress-bar-striped progress-bar-animated"
                      role="progressbar"
                      style={{ width: `${data.porcentajeOcupacion}%` }}
                      aria-valuenow={data.porcentajeOcupacion}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    ></div>
                  </div>
                  <span className="ms-3 fw-bold fs-5">{data.porcentajeOcupacion}%</span>
                </div>
                <small className="text-muted">
                  {data.turnosHoyAsignados} asignados de {data.turnosHoyTotal} turnos totales
                </small>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-8">
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h6 className="card-subtitle mb-3 text-muted">Resumen de Turnos de Hoy</h6>
                <div className="row text-center g-2">
                  <div className="col">
                    <span className="badge bg-secondary fs-6 mb-1 px-3 py-2">{data.turnosHoyLibres}</span>
                    <br />
                    <small className="text-muted">Libres</small>
                  </div>
                  <div className="col">
                    <span className="badge bg-warning text-dark fs-6 mb-1 px-3 py-2">{turnosPendientes}</span>
                    <br />
                    <small className="text-muted">Pendientes</small>
                  </div>
                  <div className="col">
                    <span className="badge bg-success fs-6 mb-1 px-3 py-2">{data.turnosHoyAtendidos}</span>
                    <br />
                    <small className="text-muted">Atendidos</small>
                  </div>
                  <div className="col">
                    <span className="badge bg-danger fs-6 mb-1 px-3 py-2">{data.turnosHoyCancelados}</span>
                    <br />
                    <small className="text-muted">Cancelados</small>
                  </div>
                  <div className="col">
                    <span className="badge bg-dark fs-6 mb-1 px-3 py-2">{data.turnosHoyAusentes}</span>
                    <br />
                    <small className="text-muted">Ausentes</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Próximos turnos */}
      <div className="row g-3">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-transparent d-flex justify-content-between align-items-center py-3">
              <span className="fw-semibold">
                <i className="bi bi-clock me-2 text-primary"></i> Próximos turnos del día
              </span>
              <Link to="/calendario" className="btn btn-sm btn-link text-decoration-none">
                Ver calendario completo &rarr;
              </Link>
            </div>
            {data.proximosTurnos && data.proximosTurnos.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Horario</th>
                      <th>Paciente</th>
                      <th>Médico</th>
                      <th>Estado</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.proximosTurnos.map((t) => (
                      <tr key={t.turnoId}>
                        <td className="fw-bold text-primary">
                          {new Date(t.fechaHoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td>
                          {t.pacienteNombre ? (
                            <div>
                              <span className="fw-medium">{t.pacienteNombre}</span>
                              {t.pacienteDocumento && (
                                <small className="text-muted d-block">DNI: {t.pacienteDocumento}</small>
                              )}
                            </div>
                          ) : (
                            <span className="badge bg-secondary">Sin asignar</span>
                          )}
                        </td>
                        <td>
                          <span>{t.medicoNombre || 'Médico'}</span>
                          {t.especialidadNombre && (
                            <small className="text-muted d-block">{t.especialidadNombre}</small>
                          )}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              t.estado === 'Atendido'
                                ? 'bg-success'
                                : t.estado === 'Confirmado'
                                ? 'bg-primary'
                                : t.estado === 'Pendiente'
                                ? 'bg-warning text-dark'
                                : t.estado === 'Cancelado'
                                ? 'bg-danger'
                                : 'bg-secondary'
                            }`}
                          >
                            {t.estado}
                          </span>
                        </td>
                        <td className="text-end">
                          <Link to={`/consultas/atender/${t.turnoId}`} className="btn btn-sm btn-outline-primary">
                            <i className="bi bi-clipboard-pulse me-1"></i> Atender
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-4 text-center text-muted">
                <i className="bi bi-calendar-check fs-2 d-block mb-2 opacity-50"></i>
                No hay turnos pendientes para lo que resta de la jornada.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
