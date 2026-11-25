import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { turnosService } from '../../api/turnosService';
import { catalogosService } from '../../api/catalogosService';
import { TurnoItem, EstadoTurno, MedicoCatalogo } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const TurnosListPage: React.FC = () => {
  const [turnos, setTurnos] = useState<TurnoItem[]>([]);
  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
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

  const fetchTurnos = async (page = currentPage) => {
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
    } catch {
      setAlert({ type: 'danger', text: 'Error al cargar los turnos.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTurnos(1);
    catalogosService.getMedicos().then(setMedicos).catch(() => {});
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

  const handleOpenCambiarEstado = (t: TurnoItem) => {
    setTurnoParaEstado(t);
    setNuevoEstado(t.estado);
    setMotivoConsulta(t.motivoConsulta || '');
    setShowEstadoModal(true);
  };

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

  const handleCancelarTurno = async (t: TurnoItem) => {
    if (!window.confirm(`¿Estás seguro de cancelar el turno ID ${t.turnoId} del ${new Date(t.fechaHoraInicio).toLocaleString()}?`)) return;
    try {
      const res = await turnosService.cancelar(t.turnoId);
      if (res.success) {
        setAlert({ type: 'success', text: 'Turno cancelado exitosamente.' });
        fetchTurnos(currentPage);
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al cancelar turno.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al conectar para cancelar turno.';
      setAlert({ type: 'danger', text: msg });
    }
  };

  const getBadgeEstado = (estado: EstadoTurno) => {
    switch (estado) {
      case 'Disponible':
        return 'bg-secondary-subtle text-secondary';
      case 'Reservado':
        return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
      case 'Confirmado':
        return 'bg-primary-subtle text-primary border border-primary-subtle';
      case 'Atendido':
        return 'bg-success-subtle text-success border border-success-subtle';
      case 'Cancelado':
        return 'bg-danger-subtle text-danger border border-danger-subtle';
      case 'Ausente':
        return 'bg-dark-subtle text-dark border';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Turnos</h2>
          <p className="text-muted small mb-0">Listado, filtrado y administración general de turnos</p>
        </div>
        <Link to="/calendario" className="btn btn-outline-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-calendar3"></i> Ver en Calendario
        </Link>
      </div>

      {alert && (
        <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />
      )}

      {/* Tarjeta de Filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleFilterSubmit} className="row g-2 align-items-end">
            <div className="col-12 col-md-3">
              <label className="form-label small fw-semibold">Médico</label>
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
              <label className="form-label small fw-semibold">Estado</label>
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
              <label className="form-label small fw-semibold">Desde</label>
              <input
                type="date"
                className="form-control"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold">Hasta</label>
              <input
                type="date"
                className="form-control"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-2 d-flex gap-2">
              <button type="submit" className="btn btn-primary flex-grow-1">
                Filtrar
              </button>
              <button type="button" onClick={handleResetFilters} className="btn btn-outline-secondary" title="Limpiar filtros">
                <i className="bi bi-x-circle"></i>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Tabla de Turnos */}
      <div className="card shadow-sm">
        {loading ? (
          <LoadingSpinner message="Cargando turnos..." />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Fecha y Hora</th>
                    <th>Médico</th>
                    <th>Paciente</th>
                    <th>Motivo</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {turnos.length > 0 ? (
                    turnos.map((t) => (
                      <tr key={t.turnoId}>
                        <td>
                          <div>
                            <span className="fw-bold d-block text-primary">
                              {new Date(t.fechaHoraInicio).toLocaleDateString([], {
                                weekday: 'short',
                                day: '2-digit',
                                month: '2-digit',
                              })}
                            </span>
                            <small className="text-muted">
                              {new Date(t.fechaHoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {' - '}
                              {new Date(t.fechaHoraFin).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </small>
                          </div>
                        </td>
                        <td>
                          <span className="fw-semibold d-block">{t.medicoNombre || 'Médico'}</span>
                          {t.especialidadNombre && (
                            <small className="text-muted">{t.especialidadNombre}</small>
                          )}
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
                            <span className="badge bg-light text-secondary border">Sin paciente</span>
                          )}
                        </td>
                        <td>
                          <small className="text-muted">{t.motivoConsulta || '-'}</small>
                        </td>
                        <td>
                          <span className={`badge ${getBadgeEstado(t.estado)}`}>{t.estado}</span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              onClick={() => handleOpenCambiarEstado(t)}
                              className="btn btn-outline-secondary"
                              title="Cambiar Estado"
                            >
                              <i className="bi bi-arrow-repeat me-1"></i> Estado
                            </button>
                            {t.pacienteId && (
                              <Link
                                to={`/consultas/atender/${t.turnoId}`}
                                className="btn btn-outline-primary"
                                title="Atender Consulta"
                              >
                                <i className="bi bi-clipboard2-pulse me-1"></i> Atender
                              </Link>
                            )}
                            {t.estado !== 'Cancelado' && (
                              <button
                                onClick={() => handleCancelarTurno(t)}
                                className="btn btn-outline-danger"
                                title="Cancelar Turno"
                              >
                                <i className="bi bi-x-circle me-1"></i> Cancelar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-5 text-muted">
                        <i className="bi bi-calendar-x fs-1 d-block mb-2 opacity-50"></i>
                        No se encontraron turnos con los filtros seleccionados.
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
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleSaveEstadoSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Modificar Estado de Turno</h5>
                  <button type="button" className="btn-close" onClick={() => setShowEstadoModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="text-muted small d-block">Turno de:</label>
                    <span className="fw-bold">{turnoParaEstado.pacienteNombre || 'Sin Paciente Asignado'}</span>
                    <small className="d-block text-muted">
                      Médico: {turnoParaEstado.medicoNombre} | {new Date(turnoParaEstado.fechaHoraInicio).toLocaleString()}
                    </small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nuevo Estado *</label>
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
                    <label className="form-label small fw-semibold">Motivo de Consulta / Observaciones</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={motivoConsulta}
                      onChange={(e) => setMotivoConsulta(e.target.value)}
                      placeholder="Motivo del turno u observaciones del cambio..."
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowEstadoModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submittingEstado} className="btn btn-primary d-flex align-items-center gap-2">
                    {submittingEstado && <span className="spinner-border spinner-border-sm"></span>}
                    Guardar Estado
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
