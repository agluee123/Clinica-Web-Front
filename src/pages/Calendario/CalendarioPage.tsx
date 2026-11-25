import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { calendarioService, CalendarioEventoDto } from '../../api/calendarioService';
import { turnosService } from '../../api/turnosService';
import { catalogosService } from '../../api/catalogosService';
import { pacientesService } from '../../api/pacientesService';
import { MedicoCatalogo, PacienteItem, EstadoTurno } from '../../types';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const CalendarioPage: React.FC = () => {
  const [eventos, setEventos] = useState<CalendarioEventoDto[]>([]);
  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [selectedMedico, setSelectedMedico] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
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

  // Calculate start/end of current month or day
  const getRange = () => {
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
  };

  const fetchEventos = async () => {
    try {
      setLoading(true);
      const { start, end } = getRange();
      const res = await calendarioService.getEventos(start, end, selectedMedico);
      setEventos(res);
    } catch {
      setAlert({ type: 'danger', text: 'Error al cargar los turnos del calendario.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    catalogosService.getMedicos().then(setMedicos).catch(() => {});
  }, []);

  useEffect(() => {
    fetchEventos();
  }, [currentDate, viewMode, selectedMedico]);

  const handlePrev = () => {
    if (viewMode === 'day') {
      setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 1)));
    } else {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'day') {
      setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 1)));
    } else {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Search pacientes when assigning
  const searchPacientes = async (term: string) => {
    setPacienteSearch(term);
    if (term.length >= 2) {
      try {
        const res = await pacientesService.getAll(term, 1, 10);
        setPacientesList(res.items);
      } catch {}
    } else {
      setPacientesList([]);
    }
  };

  const handleEventoClick = (ev: CalendarioEventoDto) => {
    setSelectedEvento(ev);
    if (ev.extendedProps.estado === 'Disponible') {setSelectedPacienteId(null);
      setPacienteSearch('');
      setMotivoTurno('');
      setPacientesList([]);
      setShowAsignarModal(true);
    } else {
      setNuevoEstado(ev.extendedProps.estado as EstadoTurno);
      setShowEstadoModal(true);
    }
  };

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
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Calendario de Turnos</h2>
          <p className="text-muted small mb-0">Agenda visual interactiva de turnos y consultas médicas</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/turnos" className="btn btn-outline-secondary d-flex align-items-center gap-2">
            <i className="bi bi-table"></i> Vista Tabla
          </Link>
        </div>
      </div>

      {alert && (
        <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />
      )}

      {/* Controles de Navegación y Filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-center justify-content-between">
            <div className="col-12 col-md-5 d-flex align-items-center gap-2">
              <div className="btn-group">
                <button onClick={handlePrev} className="btn btn-outline-secondary btn-sm" title="Anterior">
                  <i className="bi bi-chevron-left"></i>
                </button>
                <button onClick={handleToday} className="btn btn-outline-secondary btn-sm">
                  Hoy
                </button>
                <button onClick={handleNext} className="btn btn-outline-secondary btn-sm" title="Siguiente">
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
              <h5 className="mb-0 fw-bold ms-2">
                {currentDate.toLocaleDateString('es-ES', {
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
              <div className="btn-group btn-group-sm">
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
      </div>

      {/* Vista de Eventos del Calendario */}
      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <LoadingSpinner message="Cargando agenda de turnos..." />
          ) : eventos.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-calendar-event fs-1 d-block mb-2 opacity-50"></i>
              No hay turnos programados para este período.
            </div>
          ) : (
            <div className="row g-2">
              {eventos.map((ev) => (
                <div key={ev.id} className="col-12 col-md-6 col-lg-4 col-xl-3">
                  <div
                    onClick={() => handleEventoClick(ev)}
                    className="card h-100 border p-3 cursor-pointer shadow-hover"
                    style={{
                      borderLeft: `5px solid ${ev.color} !important`,
                      cursor: 'pointer',
                      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className="badge" style={{ backgroundColor: ev.color, color: ev.textColor }}>
                        {ev.extendedProps.estado}
                      </span>
                      <small className="fw-bold text-muted">
                        {new Date(ev.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </small>
                    </div>

                    <h6 className="fw-bold mb-1 text-truncate">
                      {ev.extendedProps.paciente !== 'Disponible' ? ev.extendedProps.paciente : 'Turno Disponible'}
                    </h6>

                    <small className="text-muted d-block text-truncate">
                      <i className="bi bi-person-badge me-1"></i>
                      {ev.extendedProps.medico}
                    </small>

                    {ev.extendedProps.motivo && (
                      <small className="text-muted d-block text-truncate mt-1 fst-italic">
                        "{ev.extendedProps.motivo}"
                      </small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Asignar Turno */}
      {showAsignarModal && selectedEvento && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleAsignarSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Asignar Paciente a Turno</h5>
                  <button type="button" className="btn-close" onClick={() => setShowAsignarModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="bg-light p-3 rounded-3 mb-3">
                    <span className="text-muted small d-block">Médico:</span>
                    <strong>{selectedEvento.extendedProps.medico}</strong> ({selectedEvento.extendedProps.especialidad})
                    <div className="small text-muted mt-1">
                      Horario: {new Date(selectedEvento.start).toLocaleString()}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Buscar Paciente (por nombre o DNI) *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Escriba al menos 2 letras o números..."
                      value={pacienteSearch}
                      onChange={(e) => searchPacientes(e.target.value)}
                    />
                    {pacientesList.length > 0 && (
                      <div className="list-group mt-2 border shadow-sm" style={{ maxHeight: '160px', overflowY: 'auto' }}>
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
                    <label className="form-label small fw-semibold">Motivo de Consulta</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={motivoTurno}
                      onChange={(e) => setMotivoTurno(e.target.value)}
                      placeholder="Ej: Control de rutina, dolor lumbar..."
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAsignarModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submittingAsignar || !selectedPacienteId} className="btn btn-primary">
                    {submittingAsignar ? 'Asignando...' : 'Asignar Turno'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cambiar Estado o Ir a Consulta */}
      {showEstadoModal && selectedEvento && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleEstadoSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Gestión de Turno</h5>
                  <button type="button" className="btn-close" onClick={() => setShowEstadoModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="text-muted small d-block">Paciente:</label>
                    <h5 className="fw-bold mb-0">{selectedEvento.extendedProps.paciente}</h5>
                    <small className="text-muted">
                      Dr/a. {selectedEvento.extendedProps.medico} - {new Date(selectedEvento.start).toLocaleTimeString()}
                    </small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Estado Actual / Modificar</label>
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
                      className="btn btn-outline-primary d-flex align-items-center justify-content-center gap-2 py-2"
                    >
                      <i className="bi bi-clipboard2-pulse fs-5"></i> Abrir Atención Médica / Consulta
                    </Link>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowEstadoModal(false)}>
                    Cerrar
                  </button>
                  <button type="submit" disabled={submittingEstado} className="btn btn-primary">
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
