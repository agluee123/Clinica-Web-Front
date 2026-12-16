import React, { useEffect, useState, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { turnosService } from '../../api/turnosService';
import { catalogosService } from '../../api/catalogosService';
import { TurnoItem, EstadoTurno, MedicoCatalogo, CatalogoItem, TurnosFilterParams } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Paginator } from '../../components/Common/Paginator';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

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

  const inicio = new Date(turno.fechaHoraInicio);
  const fin = new Date(turno.fechaHoraFin);
  const duracion = turno.duracionMinutos ?? Math.round((fin.getTime() - inicio.getTime()) / 60000);

  return (
    <tr>
      <td>
        <div>
          <span className="fw-bold d-block text-primary">
            {inicio.toLocaleDateString('es-AR', {
              weekday: 'short',
              day: '2-digit',
              month: '2-digit',
            })}
          </span>
          <small className="text-secondary d-block" style={{ fontSize: '0.78rem' }}>
            {inicio.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
            {' - '}
            {fin.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
            {duracion > 0 && <span className="ms-1 text-muted">({duracion} min)</span>}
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
                DNI: {turno.pacienteDocumento}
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
          {turno.estado !== 'Cancelado' && turno.estado !== 'Atendido' && (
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
  const { hasRole } = useAuth();
  const canConfigAgenda = hasRole('Administrador', 'RecursosHumanos');

  const [turnos, setTurnos] = useState<TurnoItem[]>([]);
  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [especialidades, setEspecialidades] = useState<CatalogoItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedMedico, setSelectedMedico] = useState<number | undefined>(undefined);
  const [selectedEspecialidad, setSelectedEspecialidad] = useState<number | undefined>(undefined);
  const [selectedEstado, setSelectedEstado] = useState<EstadoTurno | ''>('');
  const [fechaExacta, setFechaExacta] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [diaSemana, setDiaSemana] = useState<string>('');
  const [horaDesde, setHoraDesde] = useState('');
  const [horaHasta, setHoraHasta] = useState('');
  const [pacienteNombre, setPacienteNombre] = useState('');
  const [pacienteDocumento, setPacienteDocumento] = useState('');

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

  const buildFilterParams = useCallback(
    (page: number): TurnosFilterParams => ({
      medicoId: selectedMedico,
      especialidadId: selectedEspecialidad,
      estado: selectedEstado || undefined,
      fecha: fechaExacta || undefined,
      fechaDesde: fechaExacta ? undefined : fechaDesde || undefined,
      fechaHasta: fechaExacta ? undefined : fechaHasta || undefined,
      diaSemana: diaSemana !== '' ? Number(diaSemana) : undefined,
      horaDesde: horaDesde || undefined,
      horaHasta: horaHasta || undefined,
      pacienteNombre: pacienteNombre.trim() || undefined,
      pacienteDocumento: pacienteDocumento.trim() || undefined,
      pageNumber: page,
      pageSize,
    }),
    [
      selectedMedico,
      selectedEspecialidad,
      selectedEstado,
      fechaExacta,
      fechaDesde,
      fechaHasta,
      diaSemana,
      horaDesde,
      horaHasta,
      pacienteNombre,
      pacienteDocumento,
    ]
  );

  const fetchTurnos = useCallback(
    async (page = 1, overrideParams?: TurnosFilterParams) => {
      try {
        setLoading(true);
        const res = await turnosService.getAll(overrideParams ?? buildFilterParams(page));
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
    },
    [buildFilterParams]
  );

  useEffect(() => {
    Promise.all([
      turnosService.getAll({ pageNumber: 1, pageSize }),
      catalogosService.getMedicos().catch(() => []),
      catalogosService.getEspecialidades().catch(() => []),
    ])
      .then(([turnosRes, medicosRes, espRes]) => {
        setTurnos(turnosRes.items);
        setCurrentPage(turnosRes.pageNumber);
        setTotalPages(turnosRes.totalPages);
        setTotalCount(turnosRes.totalCount);
        setMedicos(medicosRes);
        setEspecialidades(espRes);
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
    setSelectedEspecialidad(undefined);
    setSelectedEstado('');
    setFechaExacta('');
    setFechaDesde('');
    setFechaHasta('');
    setDiaSemana('');
    setHoraDesde('');
    setHoraHasta('');
    setPacienteNombre('');
    setPacienteDocumento('');
    setCurrentPage(1);
    fetchTurnos(1, { pageNumber: 1, pageSize });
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

  const handleCancelarTurno = useCallback(
    async (t: TurnoItem) => {
      if (!window.confirm(`¿Estás seguro de cancelar el turno ID #${t.turnoId} del ${new Date(t.fechaHoraInicio).toLocaleString('es-AR')}?`)) return;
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
    },
    [currentPage, fetchTurnos]
  );

  const activeAdvancedCount = [
    diaSemana !== '',
    horaDesde !== '',
    horaHasta !== '',
    pacienteNombre.trim() !== '',
    pacienteDocumento.trim() !== '',
    selectedEspecialidad !== undefined,
    fechaExacta !== '',
  ].filter(Boolean).length;

  return (
    <div className="py-3">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1 tracking-tight">Turnos Médicos</h2>
          <p className="text-secondary small mb-0">
            Búsqueda avanzada combinable, administración de estados y control de superposiciones
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {canConfigAgenda && (
            <Link
              to={selectedMedico ? `/turnos/agenda?medicoId=${selectedMedico}` : '/turnos/agenda'}
              className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4 shadow-xs"
            >
              <i className="bi bi-sliders"></i>
              <span>Configurar Agenda</span>
            </Link>
          )}
          <Link to="/calendario" className="btn btn-outline-primary d-inline-flex align-items-center gap-2 rounded-pill px-4 shadow-xs">
            <i className="bi bi-calendar3"></i>
            <span>Ver Calendario</span>
          </Link>
        </div>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Filter Card */}
      <div className="card shadow-xs border mb-4 p-3">
        <form onSubmit={handleFilterSubmit}>
          <div className="row g-2 align-items-end">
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
                disabled={fechaExacta !== ''}
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold text-secondary">Hasta</label>
              <input
                type="date"
                className="form-control"
                disabled={fechaExacta !== ''}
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
                title="Limpiar todos los filtros"
              >
                <i className="bi bi-arrow-counterclockwise"></i>
              </button>
            </div>
          </div>

          {/* Toggle filtros avanzados */}
          <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none p-0 fw-medium d-inline-flex align-items-center gap-1"
              onClick={() => setShowAdvanced((v) => !v)}
            >
              <i className={`bi ${showAdvanced ? 'bi-chevron-up' : 'bi-funnel'}`}></i>
              <span>{showAdvanced ? 'Ocultar filtros avanzados' : 'Más filtros (día, horario, paciente, DNI, especialidad)'}</span>
              {activeAdvancedCount > 0 && (
                <span className="badge badge-soft-primary ms-1">{activeAdvancedCount}</span>
              )}
            </button>
            <small className="text-muted tabular-nums">{totalCount} turno(s) encontrados</small>
          </div>

          {showAdvanced && (
            <div className="row g-2 mt-2 pt-2 border-top">
              <div className="col-12 col-md-2">
                <label className="form-label small fw-semibold text-secondary">Fecha específica</label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={fechaExacta}
                  onChange={(e) => setFechaExacta(e.target.value)}
                />
              </div>

              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold text-secondary">Día de la semana</label>
                <select
                  className="form-select form-select-sm"
                  value={diaSemana}
                  onChange={(e) => setDiaSemana(e.target.value)}
                >
                  <option value="">Todos los días</option>
                  <option value="1">Lunes</option>
                  <option value="2">Martes</option>
                  <option value="3">Miércoles</option>
                  <option value="4">Jueves</option>
                  <option value="5">Viernes</option>
                  <option value="6">Sábado</option>
                  <option value="0">Domingo</option>
                </select>
              </div>

              <div className="col-3 col-md-1">
                <label className="form-label small fw-semibold text-secondary">Hora desde</label>
                <input
                  type="time"
                  className="form-control form-control-sm"
                  value={horaDesde}
                  onChange={(e) => setHoraDesde(e.target.value)}
                />
              </div>

              <div className="col-3 col-md-1">
                <label className="form-label small fw-semibold text-secondary">Hora hasta</label>
                <input
                  type="time"
                  className="form-control form-control-sm"
                  value={horaHasta}
                  onChange={(e) => setHoraHasta(e.target.value)}
                />
              </div>

              <div className="col-12 col-md-2">
                <label className="form-label small fw-semibold text-secondary">Especialidad</label>
                <select
                  className="form-select form-select-sm"
                  value={selectedEspecialidad || ''}
                  onChange={(e) => setSelectedEspecialidad(e.target.value ? parseInt(e.target.value) : undefined)}
                >
                  <option value="">Todas</option>
                  {especialidades.map((esp) => (
                    <option key={esp.id} value={esp.id}>{esp.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold text-secondary">Paciente (Nombre/Apellido)</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Ej: Pérez"
                  value={pacienteNombre}
                  onChange={(e) => setPacienteNombre(e.target.value)}
                />
              </div>

              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold text-secondary">DNI Paciente</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Ej: 41317252"
                  value={pacienteDocumento}
                  onChange={(e) => setPacienteDocumento(e.target.value)}
                />
              </div>
            </div>
          )}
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
                        <p className="small text-muted mb-0">Prueba ajustando los filtros de fecha, día, horario, profesional o paciente.</p>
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
                      Dr/a. {turnoParaEstado.medicoNombre} | {new Date(turnoParaEstado.fechaHoraInicio).toLocaleString('es-AR')}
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
