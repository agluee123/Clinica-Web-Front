import React, { useEffect, useState, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { turnosService } from '../../api/turnosService';
import { catalogosService } from '../../api/catalogosService';
import { TurnoItem, EstadoTurno, MedicoCatalogo } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

// Vercel Rule 5.6: Memoized row component
const TurnoRow: React.FC<{
  turno: TurnoItem;
  onOpenEstado: (t: TurnoItem) => void;
  onCancelar: (t: TurnoItem) => void;
}> = memo(({ turno, onOpenEstado, onCancelar }) => {
  const getBadgeClass = (estado: string) => {
    switch (estado) {
      case 'Disponible':
        return 'badge-soft-success';
      case 'Reservado':
        return 'badge-soft-warning';
      case 'Confirmado':
        return 'badge-soft-primary';
      case 'Atendido':
        return 'badge-soft-success';
      case 'Cancelado':
        return 'badge-soft-danger';
      case 'Ausente':
        return 'badge-soft-secondary';
      default:
        return 'badge-soft-secondary';
    }
  };

  return (
    <tr>
      <td>
        <div>
          <span className="fw-bold d-block text-primary">
            {new Date(turno.fechaHoraInicio).toLocaleDateString([], {
              weekday: 'short',
              day: '2-digit',
              month: '2-digit',
            })}
          </span>
          <small className="text-secondary" style={{ fontSize: '0.78rem' }}>
            {new Date(turno.fechaHoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            {' - '}
            {new Date(turno.fechaHoraFin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </small>
        </div>
      </td>
      <td>
        <span className="fw-semibold text-primary-emphasis d-block">{turno.medicoNombre || 'Médico'}</span>
        {turno.especialidadNombre && (
          <small className="text-secondary" style={{ fontSize: '0.78rem' }}>
            {turno.especialidadNombre}
          </small>
        )}
      </td>
      <td>
        {turno.pacienteNombre ? (
          <div>
            <span className="fw-medium text-primary-emphasis d-block">{turno.pacienteNombre}</span>
            {turno.pacienteDocumento && (
              <small className="text-secondary" style={{ fontSize: '0.78rem' }}>
                Doc: {turno.pacienteDocumento}
              </small>
            )}
          </div>
        ) : (
          <span className="badge badge-soft-secondary">Libre / Sin paciente</span>
        )}
      </td>
      <td className="d-none d-xl-table-cell">
        {turno.consultorioNombre ? (
          <span className="small text-secondary">{turno.consultorioNombre}</span>
        ) : (
          <span className="small text-muted">-</span>
        )}
      </td>
      <td>
        <span className={`badge ${getBadgeClass(turno.estado)} px-2 py-1 rounded-pill small`}>
          <span className="badge-status-dot"></span>
          {turno.estado}
        </span>
      </td>
      <td className="text-end text-nowrap">
        <div className="btn-group btn-group-sm shadow-xs">
          <button
            type="button"
            onClick={() => onOpenEstado(turno)}
            className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
            title="Cambiar Estado"
          >
            <i className="bi bi-arrow-repeat"></i>
            <span>Estado</span>
          </button>
          {turno.pacienteId && (
            <Link
              to={`/consultas/atender/${turno.turnoId}`}
              className="btn btn-outline-primary d-inline-flex align-items-center gap-1"
              title="Atender Consulta"
            >
              <i className="bi bi-clipboard2-pulse"></i>
              <span>Atender</span>
            </Link>
          )}
          {turno.estado !== 'Cancelado' && (
            <button
              type="button"
              onClick={() => onCancelar(turno)}
              className="btn btn-outline-danger"
              title="Cancelar Turno"
            >
              <i className="bi bi-x-circle"></i>
            </button>
          )}
        </div>
      </td>
    </tr>
  );
});

TurnoRow.displayName = 'TurnoRow';

export const TurnosListPage: React.FC = () => {
  const [turnos, setTurnos] = useState<TurnoItem[]>([]);
  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedMedico, setSelectedMedico] = useState<number | undefined>(undefined);
  const [selectedEstado, setSelectedEstado] = useState<EstadoTurno | ''>('');
  const [fechaDesde, setFechaDesde] = useState<string>('');
  const [fechaHasta, setFechaHasta] = useState<string>('');

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 15;

  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Modal Cambiar Estado
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [turnoParaEstado, setTurnoParaEstado] = useState<TurnoItem | null>(null);
  const [nuevoEstado, setNuevoEstado] = useState<EstadoTurno>('Disponible');
  const [motivoConsulta, setMotivoConsulta] = useState('');
  const [submittingEstado, setSubmittingEstado] = useState(false);

  const fetchTurnos = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const res = await turnosService.getAll({
        medicoId: selectedMedico,
        estado: selectedEstado || undefined,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
        pageNumber: page,
        pageSize,
      });
      setTurnos(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error al cargar los turnos.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setLoading(false);
    }
  }, [selectedMedico, selectedEstado, fechaDesde, fechaHasta]);

  // Vercel Rule 1.5: Parallel initial loading
  useEffect(() => {
    Promise.all([
      turnosService.getAll({ pageNumber: 1, pageSize }),
      catalogosService.getMedicos().catch(() => []),
    ])
      .then(([turnosRes, medicosRes]) => {
        setTurnos(turnosRes.items);
        setCurrentPage(turnosRes.pageNumber);
        setTotalPages(turnosRes.totalPages);
        setTotalCount(turnosRes.totalCount);
        setMedicos(medicosRes);
      })
      .catch(() => {
        setAlert({ type: 'danger', text: 'Error al cargar los turnos.' });
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchTurnos(1);
  };

  const handleResetFilters = () => {
    setSelectedMedico(undefined);
    setSelectedEstado('');
    setFechaDesde('');
    setFechaHasta('');
    setTimeout(() => fetchTurnos(1), 0);
  };

  const handleOpenCambiarEstado = useCallback((t: TurnoItem) => {
    setTurnoParaEstado(t);
    setNuevoEstado(t.estado);
    setMotivoConsulta(t.motivoConsulta || '');
    setShowEstadoModal(true);
  }, []);

  const handleSaveEstadoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnoParaEstado) return;
    try {
      setSubmittingEstado(true);
      const res = await turnosService.cambiarEstado(turnoParaEstado.turnoId, nuevoEstado, motivoConsulta);
      if (res.success) {
        setAlert({ type: 'success', text: 'Estado del turno actualizado correctamente.' });
        setShowEstadoModal(false);
        fetchTurnos(currentPage);
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al actualizar el estado.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error de conexión al actualizar estado.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmittingEstado(false);
    }
  };

  const handleCancelarTurno = useCallback(async (t: TurnoItem) => {
    if (!window.confirm(`¿Estás seguro de cancelar el turno ID #${t.turnoId} del ${new Date(t.fechaHoraInicio).toLocaleString()}?`)) return;
    try {
      const res = await turnosService.cancelar(t.turnoId);
      if (res.success) {
        setAlert({ type: 'success', text: 'Turno cancelado exitosamente.' });
        fetchTurnos(currentPage);
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al cancelar turno.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al cancelar el turno.';
      setAlert({ type: 'danger', text: msg });
    }
  }, [currentPage, fetchTurnos]);

  return (
    <div className="py-3">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1 tracking-tight">Turnos Médicos</h2>
          <p className="text-secondary small mb-0">Listado general, filtrado por profesional y administración de estados</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/calendario" className="btn btn-outline-primary d-inline-flex align-items-center gap-2 rounded-pill px-4 shadow-xs">
            <i className="bi bi-calendar3"></i>
            <span>Ver Agenda Calendario</span>
          </Link>
        </div>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Filter Card */}
      <div className="card shadow-xs border mb-4 p-3">
        <form onSubmit={handleFilterSubmit} className="row g-2 align-items-end">
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Profesional Médico</label>
            <select
              className="form-select"
              value={selectedMedico || ''}
              onChange={(e) => setSelectedMedico(e.target.value ? parseInt(e.target.value) : undefined)}
            >
              <option value="">Todos los médicos</option>
              {medicos.map((m) => (
                <option key={m.medicoId} value={m.medicoId}>
                  {m.nombreCompleto} ({m.especialidadNombre || 'General'})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Estado del Turno</label>
            <select
              className="form-select"
              value={selectedEstado}
              onChange={(e) => setSelectedEstado(e.target.value as EstadoTurno | '')}
            >
              <option value="">Todos los estados</option>
              <option value="Disponible">Disponible</option>
              <option value="Reservado">Reservado</option>
              <option value="Confirmado">Confirmado</option>
              <option value="Atendido">Atendido</option>
              <option value="Cancelado">Cancelado</option>
              <option value="Ausente">Ausente</option>
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold text-secondary">Desde</label>
            <input
              type="date"
              className="form-control"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
            />
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold text-secondary">Hasta</label>
            <input
              type="date"
              className="form-control"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-2 d-flex gap-2">
            <button type="submit" className="btn btn-primary w-100 rounded-pill shadow-xs">
              Filtrar
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn btn-outline-secondary rounded-pill px-3 shadow-xs"
              title="Limpiar filtros"
            >
              <i className="bi bi-arrow-counterclockwise"></i>
            </button>
          </div>
        </form>
      </div>

      {/* Main Table Card */}
      <div className="card shadow-sm border overflow-hidden">
        {loading ? (
          <TableSkeleton rows={7} />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Fecha y Horario</th>
                    <th>Médico & Especialidad</th>
                    <th>Paciente</th>
                    <th className="d-none d-xl-table-cell">Consultorio</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {turnos.length > 0 ? (
                    turnos.map((t) => (
                      <TurnoRow
                        key={t.turnoId}
                        turno={t}
                        onOpenEstado={handleOpenCambiarEstado}
                        onCancelar={handleCancelarTurno}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-5 text-secondary">
                        <i className="bi bi-calendar-x fs-1 d-block mb-2 text-muted opacity-50"></i>
                        <h6 className="fw-semibold mb-1">No se encontraron turnos</h6>
                        <p className="small text-muted mb-0">Prueba ajustando los filtros de fecha, profesional o estado.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="card-footer bg-transparent py-3">
              <Paginator
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={pageSize}
                onPageChange={(page) => fetchTurnos(page)}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal Cambiar Estado */}
      {showEstadoModal && turnoParaEstado && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleSaveEstadoSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Modificar Estado de Turno</h5>
                  <button type="button" className="btn-close" onClick={() => setShowEstadoModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="p-3 badge-soft-primary rounded-3 mb-3">
                    <span className="small text-secondary d-block">Turno de Paciente:</span>
                    <strong className="fs-6 d-block text-primary-emphasis">
                      {turnoParaEstado.pacienteNombre || 'Sin Paciente Asignado (Libre)'}
                    </strong>
                    <small className="text-secondary d-block mt-1">
                      Dr/a. {turnoParaEstado.medicoNombre} | {new Date(turnoParaEstado.fechaHoraInicio).toLocaleString()}
                    </small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Nuevo Estado *</label>
                    <select
                      className="form-select"
                      value={nuevoEstado}
                      onChange={(e) => setNuevoEstado(e.target.value as EstadoTurno)}
                    >
                      <option value="Disponible">Disponible</option>
                      <option value="Reservado">Reservado</option>
                      <option value="Confirmado">Confirmado</option>
                      <option value="Atendido">Atendido</option>
                      <option value="Cancelado">Cancelado</option>
                      <option value="Ausente">Ausente</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Motivo u Observaciones</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={motivoConsulta}
                      onChange={(e) => setMotivoConsulta(e.target.value)}
                      placeholder="Motivo de la consulta o comentarios del cambio de estado..."
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowEstadoModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submittingEstado} className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4">
                    {submittingEstado && <span className="spinner-border spinner-border-sm"></span>}
                    <span>Guardar Estado</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
