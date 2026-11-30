import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../api/dashboardService';
import { DashboardData, TurnoItem } from '../../types';
import { KpiCard } from '../../components/Common/KpiCard';
import { PageSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

// Sub-component for Next Turn Row (Vercel Rule 5.6: Extract to Memoized Component)
const TurnoDashboardRow: React.FC<{ turno: TurnoItem }> = React.memo(({ turno }) => {
  const getBadgeClass = (estado: string) => {
    switch (estado) {
      case 'Atendido':
        return 'badge-soft-success';
      case 'Confirmado':
        return 'badge-soft-primary';
      case 'Reservado':
      case 'Pendiente':
        return 'badge-soft-warning';
      case 'Cancelado':
        return 'badge-soft-danger';
      default:
        return 'badge-soft-secondary';
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'DR';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <tr>
      <td>
        <div className="d-flex align-items-center gap-2">
          <i className="bi bi-clock text-primary"></i>
          <span className="fw-bold text-primary">
            {new Date(turno.fechaHoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </td>
      <td>
        {turno.pacienteNombre ? (
          <div>
            <span className="fw-semibold text-primary-emphasis d-block">{turno.pacienteNombre}</span>
            {turno.pacienteDocumento && (
              <small className="text-secondary" style={{ fontSize: '0.78rem' }}>
                Doc: {turno.pacienteDocumento}
              </small>
            )}
          </div>
        ) : (
          <span className="badge badge-soft-secondary">Sin asignar</span>
        )}
      </td>
      <td>
        <div className="d-flex align-items-center gap-2">
          <div className="avatar-initials flex-shrink-0" style={{ width: '30px', height: '30px', fontSize: '0.75rem' }}>
            {getInitials(turno.medicoNombre)}
          </div>
          <div>
            <span className="fw-medium small d-block">{turno.medicoNombre || 'Médico'}</span>
            {turno.especialidadNombre && (
              <span className="text-secondary" style={{ fontSize: '0.75rem' }}>
                {turno.especialidadNombre}
              </span>
            )}
          </div>
        </div>
      </td>
      <td>
        <span className={`badge ${getBadgeClass(turno.estado)} px-2 py-1 rounded-pill small`}>
          <span className="badge-status-dot bg-current"></span>
          {turno.estado}
        </span>
      </td>
      <td className="text-end">
        <Link
          to={`/consultas/atender/${turno.turnoId}`}
          className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1 rounded-pill px-3 shadow-xs"
        >
          <i className="bi bi-clipboard2-pulse"></i>
          <span>Atender</span>
        </Link>
      </td>
    </tr>
  );
});

TurnoDashboardRow.displayName = 'TurnoDashboardRow';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const res = await dashboardService.getDashboard();
      const payload = (res.data ?? res) as DashboardData;
      if (payload && (payload.totalPacientes !== undefined || res.success)) {
        setData(payload);
      } else {
        setError(res.message || 'Error al cargar los datos del panel.');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'No se pudo conectar con el servidor para cargar el panel.';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(false);
  }, [fetchDashboard]);

  // Vercel Rule 5.1: Calculate derived state during rendering (not in separate state)
  const turnosPendientes = useMemo(() => {
    if (!data) return 0;
    return Math.max(
      0,
      data.turnosHoyAsignados - data.turnosHoyAtendidos - data.turnosHoyCancelados - data.turnosHoyAusentes
    );
  }, [data]);

  // Vercel Rule 7.9: Early Return for loading state
  if (loading) {
    return <PageSkeleton />;
  }

  // Early Return for error state
  if (error || !data) {
    return (
      <div className="py-4">
        <AlertMessage type="danger" message={error || 'Error al cargar el panel.'} />
        <button onClick={() => fetchDashboard(false)} className="btn btn-primary btn-sm d-flex align-items-center gap-2">
          <i className="bi bi-arrow-clockwise"></i> Reintentar Carga
        </button>
      </div>
    );
  }

  return (
    <div className="py-3">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1 tracking-tight">Panel de Control</h2>
          <p className="text-secondary small mb-0">
            Resumen métrico y turnos programados para la jornada de hoy ({new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })})
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2 rounded-pill px-3 shadow-xs"
            title="Refrescar métricas"
          >
            <i className={`bi bi-arrow-clockwise ${refreshing ? 'spin' : ''}`}></i>
            <span>{refreshing ? 'Actualizando...' : 'Actualizar'}</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Pacientes Registrados"
            value={data.totalPacientes}
            icon="bi-people"
            gradientClass="kpi-gradient-pacientes"
            to="/pacientes"
            subtitle="Base activa clínica"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Cuerpo Médico"
            value={data.totalMedicos}
            icon="bi-person-badge"
            gradientClass="kpi-gradient-medicos"
            to="/medicos"
            subtitle="Especialistas activos"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Turnos Hoy Asignados"
            value={`${data.turnosHoyAsignados} / ${data.turnosHoyTotal}`}
            icon="bi-calendar-check"
            gradientClass="kpi-gradient-turnos"
            to="/calendario"
            subtitle={`${data.porcentajeOcupacion}% tasa ocupación`}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <KpiCard
            title="Obras Sociales"
            value={data.totalObrasSociales}
            icon="bi-shield-check"
            gradientClass="kpi-gradient-obras"
            to="/obras-sociales"
            subtitle="Convenios vigentes"
          />
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-3">
          <Link to="/calendario" className="card card-interactive border text-decoration-none p-3 h-100 shadow-xs">
            <div className="d-flex align-items-center gap-3">
              <div className="badge-soft-primary p-3 rounded-3">
                <i className="bi bi-calendar-plus fs-4"></i>
              </div>
              <div>
                <span className="fw-semibold text-primary-emphasis d-block">Agendar Turno</span>
                <small className="text-secondary">Abrir agenda visual</small>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-12 col-md-3">
          <Link to="/pacientes" className="card card-interactive border text-decoration-none p-3 h-100 shadow-xs">
            <div className="d-flex align-items-center gap-3">
              <div className="badge-soft-success p-3 rounded-3">
                <i className="bi bi-person-plus fs-4"></i>
              </div>
              <div>
                <span className="fw-semibold text-primary-emphasis d-block">Nuevo Paciente</span>
                <small className="text-secondary">Registrar ficha clínica</small>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-12 col-md-3">
          <Link to="/turnos" className="card card-interactive border text-decoration-none p-3 h-100 shadow-xs">
            <div className="d-flex align-items-center gap-3">
              <div className="badge-soft-warning p-3 rounded-3">
                <i className="bi bi-table fs-4"></i>
              </div>
              <div>
                <span className="fw-semibold text-primary-emphasis d-block">Gestión Turnos</span>
                <small className="text-secondary">Ver listado y filtros</small>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-12 col-md-3">
          <Link to="/medicos" className="card card-interactive border text-decoration-none p-3 h-100 shadow-xs">
            <div className="d-flex align-items-center gap-3">
              <div className="badge-soft-primary p-3 rounded-3">
                <i className="bi bi-calendar-range fs-4"></i>
              </div>
              <div>
                <span className="fw-semibold text-primary-emphasis d-block">Generar Turnos</span>
                <small className="text-secondary">Lotes automáticos</small>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Daily Progress & State Summary */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm h-100 p-3">
            <h6 className="fw-semibold mb-2">Tasa de Ocupación Diaria</h6>
            <p className="text-secondary small mb-3">
              {data.turnosHoyAsignados} turnos asignados de {data.turnosHoyTotal} turnos totales disponibles hoy
            </p>
            <div className="d-flex align-items-center gap-3 mb-3">
              <div className="progress flex-grow-1" style={{ height: '12px', borderRadius: '6px' }}>
                <div
                  className="progress-bar bg-primary"
                  role="progressbar"
                  style={{ width: `${data.porcentajeOcupacion}%` }}
                  aria-valuenow={data.porcentajeOcupacion}
                  aria-valuemin={0}
                  aria-valuemax={100}
                ></div>
              </div>
              <span className="fw-bold fs-5 text-primary">{data.porcentajeOcupacion}%</span>
            </div>
            <div className="d-flex justify-content-between small text-secondary border-top pt-2 mt-auto">
              <span>Libres: <strong className="text-primary-emphasis">{data.turnosHoyLibres}</strong></span>
              <span>Asignados: <strong className="text-primary-emphasis">{data.turnosHoyAsignados}</strong></span>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card shadow-sm h-100 p-3">
            <h6 className="fw-semibold mb-3">Distribución de Estados del Día</h6>
            <div className="row text-center g-2">
              <div className="col">
                <div className="p-3 rounded-3 badge-soft-secondary">
                  <span className="fs-4 fw-bold d-block">{data.turnosHoyLibres}</span>
                  <small className="fw-medium">Disponibles</small>
                </div>
              </div>
              <div className="col">
                <div className="p-3 rounded-3 badge-soft-warning">
                  <span className="fs-4 fw-bold d-block">{turnosPendientes}</span>
                  <small className="fw-medium">En Espera</small>
                </div>
              </div>
              <div className="col">
                <div className="p-3 rounded-3 badge-soft-success">
                  <span className="fs-4 fw-bold d-block">{data.turnosHoyAtendidos}</span>
                  <small className="fw-medium">Atendidos</small>
                </div>
              </div>
              <div className="col">
                <div className="p-3 rounded-3 badge-soft-danger">
                  <span className="fs-4 fw-bold d-block">{data.turnosHoyCancelados}</span>
                  <small className="fw-medium">Cancelados</small>
                </div>
              </div>
              <div className="col">
                <div className="p-3 rounded-3 badge-soft-secondary">
                  <span className="fs-4 fw-bold d-block">{data.turnosHoyAusentes}</span>
                  <small className="fw-medium">Ausentes</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Próximos turnos del día */}
      <div className="card shadow-sm border overflow-hidden">
        <div className="card-header bg-transparent d-flex justify-content-between align-items-center py-3">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-clock-history fs-5 text-primary"></i>
            <span className="fw-semibold">Próximos Turnos Programados</span>
          </div>
          <Link to="/calendario" className="btn btn-sm btn-link text-decoration-none small fw-semibold">
            Ver agenda completa &rarr;
          </Link>
        </div>

        {data.proximosTurnos && data.proximosTurnos.length > 0 ? (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Horario</th>
                  <th>Paciente</th>
                  <th>Médico & Especialidad</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data.proximosTurnos.map((t) => (
                  <TurnoDashboardRow key={t.turnoId} turno={t} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5 text-center text-secondary">
            <i className="bi bi-calendar2-check fs-1 d-block mb-2 text-muted opacity-50"></i>
            <h6 className="fw-semibold mb-1">No hay turnos pendientes para hoy</h6>
            <p className="small text-muted mb-0">Todos los turnos de la jornada han sido completados o no fueron agendados.</p>
          </div>
        )}
      </div>
    </div>
  );
};
