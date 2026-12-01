import React, { useEffect, useState, useCallback, useTransition, memo } from 'react';
import { Link } from 'react-router-dom';
import { calendarioService, CalendarioEventoDto } from '../../api/calendarioService';
import { turnosService } from '../../api/turnosService';
import { catalogosService } from '../../api/catalogosService';
import { pacientesService } from '../../api/pacientesService';
import { MedicoCatalogo, PacienteItem, EstadoTurno } from '../../types';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

// Vercel Rule 5.6: Memoized Event Card
const CalendarioEventoCard: React.FC<{
  evento: CalendarioEventoDto;
  onClick: (ev: CalendarioEventoDto) => void;
}> = memo(({ evento, onClick }) => {
  const isDisponible = evento.extendedProps.estado === 'Disponible';

  const getBorderColor = () => {
    switch (evento.extendedProps.estado) {
      case 'Disponible': return '#10b981';
      case 'Reservado': return '#f59e0b';
      case 'Confirmado': return '#3b82f6';
      case 'Atendido': return '#059669';
      case 'Cancelado': return '#ef4444';
      default: return '#64748b';
    }
  };

  const getBadgeClass = () => {
    switch (evento.extendedProps.estado) {
      case 'Disponible': return 'badge-soft-success';
      case 'Reservado': return 'badge-soft-warning';
      case 'Confirmado': return 'badge-soft-primary';
      case 'Atendido': return 'badge-soft-success';
      case 'Cancelado': return 'badge-soft-danger';
      default: return 'badge-soft-secondary';
    }
  };

  return (
    <div
      onClick={() => onClick(evento)}
      className="card card-interactive h-100 p-3 shadow-xs"
      style={{
        borderLeftWidth: '4px',
        borderLeftStyle: 'solid',
        borderLeftColor: getBorderColor(),
        cursor: 'pointer',
      }}
    >
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className={`badge ${getBadgeClass()} px-2 py-1 rounded-pill small`}>
          <span className="badge-status-dot"></span>
          {evento.extendedProps.estado}
        </span>
        <span className="fw-bold small text-secondary">
          <i className="bi bi-clock me-1"></i>
          {new Date(evento.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <h6 className="fw-bold mb-1 text-truncate text-primary-emphasis">
        {isDisponible ? 'Turno Disponible' : evento.extendedProps.paciente}
      </h6>

      <small className="text-secondary d-block text-truncate">
        <i className="bi bi-person-badge me-1"></i>
        {evento.extendedProps.medico}
      </small>

      {evento.extendedProps.especialidad && (
        <small className="text-muted d-block text-truncate" style={{ fontSize: '0.75rem' }}>
          {evento.extendedProps.especialidad}
        </small>
      )}

      {evento.extendedProps.motivo && (
        <small className="text-secondary d-block text-truncate mt-2 fst-italic border-top pt-1" style={{ fontSize: '0.75rem' }}>
          "{evento.extendedProps.motivo}"
        </small>
      )}
    </div>
  );
});

CalendarioEventoCard.displayName = 'CalendarioEventoCard';

export const CalendarioPage: React.FC = () => {
  const [eventos, setEventos] = useState<CalendarioEventoDto[]>([]);
  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [selectedMedico, setSelectedMedico] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [viewMode, setViewMode] = useState<'month' | 'day'>('month');

  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Modal Asignar Turno
  const [showAsignarModal, setShowAsignarModal] = useState(false);
  const [selectedEvento, setSelectedEvento] = useState<CalendarioEventoDto | null>(null);
  const [pacientesList, setPacientesList] = useState<PacienteItem[]>([]);
  const [pacienteSearch, setPacienteSearch] = useState('');
  const [selectedPacienteId, setSelectedPacienteId] = useState<number | null>(null);
  const [motivoTurno, setMotivoTurno] = useState('');
  const [submittingAsignar, setSubmittingAsignar] = useState(false);

  // Modal Cambiar Estado
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState<EstadoTurno>('Reservado');
  const [submittingEstado, setSubmittingEstado] = useState(false);

  const [, startTransition] = useTransition();

  const getRange = useCallback(() => {
    if (viewMode === 'day') {
      const start = new Date(currentDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(currentDate);
      end.setHours(23, 59, 59, 999);
      return { start: start.toISOString(), end: end.toISOString() };
    } else {
      const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);
      return { start: start.toISOString(), end: end.toISOString() };
    }
  }, [viewMode, currentDate]);

  const fetchEventos = useCallback(async () => {
    try {
      setLoading(true);
      const { start, end } = getRange();
      const res = await calendarioService.getEventos(start, end, selectedMedico);
      setEventos(res);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error al cargar los turnos del calendario.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setLoading(false);
    }
  }, [getRange, selectedMedico]);

  useEffect(() => {
    catalogosService.getMedicos().then(setMedicos).catch(() => {});
  }, []);

  useEffect(() => {
    fetchEventos();
  }, [fetchEventos]);

  const handlePrev = () => {
    if (viewMode === 'day') {
      setCurrentDate((prev) => new Date(prev.setDate(prev.getDate() - 1)));
    } else {
      setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'day') {
      setCurrentDate((prev) => new Date(prev.setDate(prev.getDate() + 1)));
    } else {
      setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const searchPacientes = (term: string) => {
    setPacienteSearch(term);
    startTransition(async () => {
      if (term.length >= 2) {
        try {
          const res = await pacientesService.getAll(term, 1, 10);
          setPacientesList(res.items);
        } catch {}
      } else {
        setPacientesList([]);
      }
    });
  };

  const handleEventoClick = useCallback((ev: CalendarioEventoDto) => {
    setSelectedEvento(ev);
    const est = String(ev.extendedProps.estado || '').toLowerCase();
    if (est === 'disponible' || est === 'libre') {
      setSelectedPacienteId(null);
      setPacienteSearch('');
      setMotivoTurno('');
      setPacientesList([]);
      setShowAsignarModal(true);
    } else {
      setNuevoEstado((ev.extendedProps.estado as EstadoTurno) || 'Reservado');
      setShowEstadoModal(true);
    }
  }, []);

  const handleAsignarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvento || !selectedPacienteId) {
      setAlert({ type: 'danger', text: 'Debe seleccionar un paciente para el turno.' });
      return;
    }
    try {
      setSubmittingAsignar(true);
      const res = await turnosService.asignarPaciente(selectedEvento.id, selectedPacienteId, motivoTurno);
      if (res.success) {
        setAlert({ type: 'success', text: 'Turno asignado correctamente.' });
        setShowAsignarModal(false);
        fetchEventos();
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al asignar turno.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al conectar con el servidor.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmittingAsignar(false);
    }
  };

  const handleEstadoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvento) return;
    try {
      setSubmittingEstado(true);
      const res = await turnosService.cambiarEstado(selectedEvento.id, nuevoEstado);
      if (res.success) {
        setAlert({ type: 'success', text: 'Estado actualizado correctamente.' });
        setShowEstadoModal(false);
        fetchEventos();
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al actualizar estado.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error de conexión al actualizar estado.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmittingEstado(false);
    }
  };

  return (
    <div className="py-3">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1 tracking-tight">Agenda Calendario</h2>
          <p className="text-secondary small mb-0">Vista interactiva de turnos médicos por profesional y fecha</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/turnos" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2 rounded-pill px-4 shadow-xs">
            <i className="bi bi-table"></i>
            <span>Ver Tabla Detallada</span>
          </Link>
        </div>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Navigation & Controls Card */}
      <div className="card shadow-xs border mb-4 p-3">
        <div className="row g-2 align-items-center justify-content-between">
          <div className="col-12 col-md-auto d-flex align-items-center gap-2">
            <div className="btn-group btn-group-sm shadow-xs">
              <button type="button" onClick={handlePrev} className="btn btn-outline-secondary px-3" aria-label="Período anterior">
                <i className="bi bi-chevron-left"></i>
              </button>
              <button type="button" onClick={handleToday} className="btn btn-outline-secondary px-3 fw-semibold">
                Hoy
              </button>
              <button type="button" onClick={handleNext} className="btn btn-outline-secondary px-3" aria-label="Período siguiente">
                <i className="bi bi-chevron-right"></i>
              </button>
            </div>

            <h5 className="mb-0 fw-bold text-primary-emphasis text-capitalize ms-2">
              {currentDate.toLocaleDateString([], {
                month: 'long',
                year: 'numeric',
                ...(viewMode === 'day' ? { day: 'numeric', weekday: 'short' } : {}),
              })}
            </h5>
          </div>

          <div className="col-12 col-md-4">
            <select
              className="form-select form-select-sm"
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

          <div className="col-12 col-md-auto d-flex gap-2">
            <div className="btn-group btn-group-sm shadow-xs">
              <button
                type="button"
                className={`btn ${viewMode === 'month' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setViewMode('month')}
              >
                Mes
              </button>
              <button
                type="button"
                className={`btn ${viewMode === 'day' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setViewMode('day')}
              >
                Día
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Grid View */}
      <div className="card shadow-sm border p-4">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : eventos.length === 0 ? (
          <div className="text-center py-5 text-secondary">
            <i className="bi bi-calendar-x fs-1 d-block mb-2 text-muted opacity-50"></i>
            <h6 className="fw-semibold mb-1">No hay turnos programados en este período</h6>
            <p className="small text-muted mb-0">Selecciona otro médico o rango de fecha para visualizar la agenda.</p>
          </div>
        ) : (
          <div className="row g-3">
            {eventos.map((ev) => (
              <div key={ev.id} className="col-12 col-md-6 col-lg-4 col-xl-3">
                <CalendarioEventoCard evento={ev} onClick={handleEventoClick} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Asignar Turno */}
      {showAsignarModal && selectedEvento && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleAsignarSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Asignar Paciente a Turno</h5>
                  <button type="button" className="btn-close" onClick={() => setShowAsignarModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="p-3 badge-soft-primary rounded-3 mb-3">
                    <span className="small text-secondary d-block">Médico Asignado:</span>
                    <strong className="fs-6 d-block text-primary-emphasis">
                      {selectedEvento.extendedProps.medico}
                    </strong>
                    <small className="text-secondary d-block mt-1">
                      {selectedEvento.extendedProps.especialidad} | {new Date(selectedEvento.start).toLocaleString()}
                    </small>
                  </div>

                  <div className="mb-3 position-relative">
                    <label className="form-label small fw-semibold text-secondary">Buscar Paciente (Nombre o DNI) *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Escriba al menos 2 letras o números..."
                      value={pacienteSearch}
                      onChange={(e) => searchPacientes(e.target.value)}
                    />
                    {pacientesList.length > 0 && (
                      <div className="list-group position-absolute w-100 mt-1 border shadow-lg z-3" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                        {pacientesList.map((p) => (
                          <button
                            key={p.pacienteId}
                            type="button"
                            className={`list-group-item list-group-item-action text-start ${
                              selectedPacienteId === p.pacienteId ? 'active' : ''
                            }`}
                            onClick={() => {
                              setSelectedPacienteId(p.pacienteId);
                              setPacienteSearch(`${p.nombreCompleto} (DNI: ${p.numeroDocumento})`);
                              setPacientesList([]);
                            }}
                          >
                            <strong>{p.nombreCompleto}</strong> - DNI: {p.numeroDocumento}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Motivo de Consulta</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      placeholder="Motivo o síntoma inicial..."
                      value={motivoTurno}
                      onChange={(e) => setMotivoTurno(e.target.value)}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowAsignarModal(false)}>
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submittingAsignar || !selectedPacienteId}
                    className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4 shadow-sm"
                  >
                    {submittingAsignar && <span className="spinner-border spinner-border-sm"></span>}
                    <span>Asignar Turno</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cambiar Estado */}
      {showEstadoModal && selectedEvento && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleEstadoSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Modificar Turno Asignado</h5>
                  <button type="button" className="btn-close" onClick={() => setShowEstadoModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="p-3 badge-soft-primary rounded-3 mb-3">
                    <span className="small text-secondary d-block">Paciente:</span>
                    <h5 className="fw-bold mb-0 text-primary-emphasis">{selectedEvento.extendedProps.paciente}</h5>
                    <small className="text-secondary d-block mt-1">
                      Dr/a. {selectedEvento.extendedProps.medico} - {new Date(selectedEvento.start).toLocaleTimeString()}
                    </small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Estado Actual / Modificar</label>
                    <select
                      className="form-select"
                      value={nuevoEstado}
                      onChange={(e) => setNuevoEstado(e.target.value as EstadoTurno)}
                    >
                      <option value="Reservado">Reservado</option>
                      <option value="Confirmado">Confirmado</option>
                      <option value="Atendido">Atendido</option>
                      <option value="Cancelado">Cancelado</option>
                      <option value="Ausente">Ausente</option>
                    </select>
                  </div>

                  <div className="d-grid mt-4">
                    <Link
                      to={`/consultas/atender/${selectedEvento.id}`}
                      className="btn btn-primary d-flex align-items-center justify-content-center gap-2 py-2 rounded-3 shadow-sm"
                    >
                      <i className="bi bi-clipboard2-pulse fs-5"></i>
                      <span>Abrir Atención Médica / Consulta</span>
                    </Link>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowEstadoModal(false)}>
                    Cerrar
                  </button>
                  <button type="submit" disabled={submittingEstado} className="btn btn-outline-primary rounded-pill px-4">
                    {submittingEstado ? 'Guardando...' : 'Guardar Estado'}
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
