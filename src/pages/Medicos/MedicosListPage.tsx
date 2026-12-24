import React, { useEffect, useState, useCallback, memo } from 'react';
import { Link } from 'react-router-dom';
import { medicosService } from '../../api/medicosService';
import { catalogosService } from '../../api/catalogosService';
import { MedicoItem, MedicoCrearEditar, GenerarTurnosLote, CatalogoItem } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

// Vercel Rule 5.6: Memoized Row Component
const MedicoRow: React.FC<{
  medico: MedicoItem;
  onEdit: (m: MedicoItem) => void;
  onGenerarTurnos: (m: MedicoItem) => void;
  onDelete: (m: MedicoItem) => void;
}> = memo(({ medico, onEdit, onGenerarTurnos, onDelete }) => {
  const getInitials = (nombre?: string, apellido?: string) => {
    const n = nombre?.[0] ?? '';
    const a = apellido?.[0] ?? '';
    return (n + a).toUpperCase() || 'MD';
  };

  return (
    <tr>
      <td>
        <div className="d-flex align-items-center gap-3">
          <div className="avatar-initials flex-shrink-0" style={{ backgroundColor: '#0D283D' }}>
            {getInitials(medico.nombre, medico.apellido)}
          </div>
          <div>
            <span className="fw-semibold text-primary-emphasis d-block">
              Dr/a. {medico.apellido} {medico.nombre}
            </span>
            <small className="text-secondary" style={{ fontSize: '0.78rem' }}>
              ID: #{medico.medicoId}
            </small>
          </div>
        </div>
      </td>
      <td>
        <span className="badge badge-soft-success px-2 py-1 rounded-pill small">
          <i className="bi bi-award me-1"></i>
          {medico.matricula}
        </span>
      </td>
      <td>
        <span className="badge badge-soft-primary px-2 py-1 rounded-pill small">
          {medico.especialidadNombre || 'Medicina General'}
        </span>
      </td>
      <td>
        <div className="small">
          {medico.telefono && (
            <div className="d-flex align-items-center gap-1 text-secondary">
              <i className="bi bi-telephone text-muted"></i>
              <span>{medico.telefono}</span>
            </div>
          )}
          {medico.email && (
            <div className="d-flex align-items-center gap-1 text-secondary">
              <i className="bi bi-envelope text-muted"></i>
              <span>{medico.email}</span>
            </div>
          )}
          {!medico.telefono && !medico.email && (
            <span className="text-muted small">Sin contacto</span>
          )}
        </div>
      </td>
      <td className="text-end">
        <div className="btn-group btn-group-sm shadow-xs">
          <Link
            to={`/turnos/agenda?medicoId=${medico.medicoId}`}
            className="btn btn-outline-secondary"
            title="Configurar Agenda Semanal y Excepciones"
          >
            <i className="bi bi-sliders"></i>
            <span className="d-none d-xl-inline ms-1">Agenda</span>
          </Link>
          <button
            type="button"
            onClick={() => onGenerarTurnos(medico)}
            className="btn btn-outline-primary"
            title="Generar Lote de Turnos"
          >
            <i className="bi bi-calendar-plus me-1"></i>
            <span className="d-none d-lg-inline">Turnos</span>
          </button>
          <button
            type="button"
            onClick={() => onEdit(medico)}
            className="btn btn-outline-secondary"
            title="Editar Médico"
          >
            <i className="bi bi-pencil"></i>
          </button>
          <button
            type="button"
            onClick={() => onDelete(medico)}
            className="btn btn-outline-danger"
            title="Eliminar Médico"
          >
            <i className="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  );
});

MedicoRow.displayName = 'MedicoRow';

export const MedicosListPage: React.FC = () => {
  const [medicos, setMedicos] = useState<MedicoItem[]>([]);
  const [especialidades, setEspecialidades] = useState<CatalogoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEsp, setSelectedEsp] = useState<number | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Modal Médico
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState<MedicoCrearEditar>({
    nombre: '',
    apellido: '',
    matricula: '',
    telefono: '',
    email: '',
    especialidadId: 0,
  });
  const [submitting, setSubmitting] = useState(false);

  // Modal Generar Turnos
  const [showTurnosModal, setShowTurnosModal] = useState(false);
  const [selectedMedicoParaTurnos, setSelectedMedicoParaTurnos] = useState<MedicoItem | null>(null);
  const [turnosData, setTurnosData] = useState<GenerarTurnosLote>(() => ({
    medicoId: 0,
    medicoNombre: '',
    fechaDesde: new Date().toISOString().split('T')[0],
    fechaHasta: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    horaInicio: '08:00',
    horaFin: '14:00',
    duracionMinutos: 30,
    diasSemana: [1, 2, 3, 4, 5],
  }));
  const [generatingTurnos, setGeneratingTurnos] = useState(false);

  // Modal Borrado
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [medicoToDelete, setMedicoToDelete] = useState<MedicoItem | null>(null);

  const fetchMedicos = useCallback(async (page = 1, search = '', esp = selectedEsp) => {
    try {
      setLoading(true);
      const res = await medicosService.getAll(search, esp, page, pageSize);
      setMedicos(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error al cargar el listado de médicos.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setLoading(false);
    }
  }, [selectedEsp]);

  // Vercel Rule 1.5: Parallel initial loading with Promise.all
  useEffect(() => {
    Promise.all([
      medicosService.getAll('', undefined, 1, pageSize),
      catalogosService.getEspecialidades().catch(() => []),
    ])
      .then(([medRes, espRes]) => {
        setMedicos(medRes.items);
        setCurrentPage(medRes.pageNumber);
        setTotalPages(medRes.totalPages);
        setTotalCount(medRes.totalCount);
        setEspecialidades(espRes);
      })
      .catch(() => {
        setAlert({ type: 'danger', text: 'Error al cargar los datos iniciales de médicos.' });
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMedicos(1, searchTerm, selectedEsp);
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setSelectedId(null);
    setFormData({
      nombre: '',
      apellido: '',
      matricula: '',
      telefono: '',
      email: '',
      especialidadId: especialidades.length > 0 ? especialidades[0].id : 1,
    });
    setShowModal(true);
  };

  const handleOpenEdit = useCallback((m: MedicoItem) => {
    setModalMode('edit');
    setSelectedId(m.medicoId);
    setFormData({
      nombre: m.nombre,
      apellido: m.apellido,
      matricula: m.matricula,
      telefono: m.telefono || '',
      email: m.email || '',
      especialidadId: m.especialidadId,
    });
    setShowModal(true);
  }, []);

  const handleOpenGenerarTurnos = useCallback((m: MedicoItem) => {
    setSelectedMedicoParaTurnos(m);
    setTurnosData({
      medicoId: m.medicoId,
      medicoNombre: `${m.apellido} ${m.nombre}`.trim(),
      fechaDesde: new Date().toISOString().split('T')[0],
      fechaHasta: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      horaInicio: '08:00',
      horaFin: '14:00',
      duracionMinutos: 30,
      diasSemana: [1, 2, 3, 4, 5],
    });
    setShowTurnosModal(true);
  }, []);

  const handleOpenDelete = useCallback((m: MedicoItem) => {
    setMedicoToDelete(m);
    setShowDeleteModal(true);
  }, []);

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        const res = await medicosService.create(formData);
        if (res.success || (res as any).medicoId) {
          setAlert({ type: 'success', text: 'Médico registrado exitosamente.' });
          setShowModal(false);
          fetchMedicos(currentPage, searchTerm, selectedEsp);
        } else {
          setAlert({ type: 'danger', text: res.message || 'Error al guardar.' });
        }
      } else if (selectedId) {
        const res = await medicosService.update(selectedId, formData);
        if (res.success) {
          setAlert({ type: 'success', text: 'Médico actualizado exitosamente.' });
          setShowModal(false);
          fetchMedicos(currentPage, searchTerm, selectedEsp);
        } else {
          setAlert({ type: 'danger', text: res.message || 'Error al actualizar.' });
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al procesar la solicitud.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerarTurnosSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnosData.diasSemana || turnosData.diasSemana.length === 0) {
      setAlert({ type: 'danger', text: 'Debe seleccionar al menos un día de la semana.' });
      return;
    }
    try {
      setGeneratingTurnos(true);
      const res = await medicosService.generarTurnos(turnosData);
      if (res.success) {
        const cant = res.data?.cantidad ?? res.data?.cantidadTurnos;
        setAlert({
          type: 'success',
          text: res.message || `Se generaron exitosamente ${cant ?? 'los'} turnos para el médico.`,
        });
        setShowTurnosModal(false);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudieron generar los turnos.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al generar los turnos.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setGeneratingTurnos(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!medicoToDelete) return;
    try {
      const res = await medicosService.delete(medicoToDelete.medicoId);
      if (res.success) {
        setAlert({ type: 'success', text: 'Médico eliminado correctamente.' });
        setShowDeleteModal(false);
        setMedicoToDelete(null);
        fetchMedicos(currentPage, searchTerm, selectedEsp);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo eliminar el médico.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al eliminar el médico.';
      setAlert({ type: 'danger', text: msg });
    }
  };

  return (
    <div className="py-3">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1 tracking-tight">Cuerpo Médico</h2>
          <p className="text-secondary small mb-0">Directorio de profesionales de la salud, matrículas y turnos</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4 shadow-sm"
        >
          <i className="bi bi-person-plus-fill"></i>
          <span>Nuevo Médico</span>
        </button>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Filter Card */}
      <div className="card shadow-xs border mb-4 p-3">
        <form onSubmit={handleSearch} className="row g-2 align-items-end">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold text-secondary">Búsqueda rápida</label>
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 text-muted">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Buscar por apellido, nombre o matrícula..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-secondary">Especialidad</label>
            <select
              className="form-select"
              value={selectedEsp || ''}
              onChange={(e) => setSelectedEsp(e.target.value ? parseInt(e.target.value) : undefined)}
            >
              <option value="">Todas las especialidades</option>
              {especialidades.map((esp) => (
                <option key={esp.id} value={esp.id}>
                  {esp.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-2">
            <button type="submit" className="btn btn-primary w-100 rounded-pill shadow-xs">
              Filtrar
            </button>
          </div>
        </form>
      </div>

      {/* Main Table Card */}
      <div className="card shadow-sm border overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Profesional</th>
                    <th>Matrícula</th>
                    <th>Especialidad</th>
                    <th>Contacto</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {medicos.length > 0 ? (
                    medicos.map((m) => (
                      <MedicoRow
                        key={m.medicoId}
                        medico={m}
                        onEdit={handleOpenEdit}
                        onGenerarTurnos={handleOpenGenerarTurnos}
                        onDelete={handleOpenDelete}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-5 text-secondary">
                        <i className="bi bi-person-badge fs-1 d-block mb-2 text-muted opacity-50"></i>
                        <h6 className="fw-semibold mb-1">No se encontraron médicos</h6>
                        <p className="small text-muted mb-3">Intenta cambiar los filtros de búsqueda o registra un nuevo profesional.</p>
                        <button onClick={handleOpenCreate} className="btn btn-sm btn-primary rounded-pill px-3">
                          <i className="bi bi-person-plus me-1"></i> Registrar Médico
                        </button>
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
                onPageChange={(page) => fetchMedicos(page, searchTerm, selectedEsp)}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal Crear / Editar Médico */}
      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleSaveSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {modalMode === 'create' ? 'Registrar Nuevo Profesional' : 'Modificar Datos de Médico'}
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Nombre *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        placeholder="Ej. Martín"
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Apellido *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={formData.apellido}
                        onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                        placeholder="Ej. Álvarez"
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Matrícula Profesional *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={formData.matricula}
                        onChange={(e) => setFormData({ ...formData, matricula: e.target.value })}
                        placeholder="Ej. MN 123456"
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Especialidad *</label>
                      <select
                        className="form-select"
                        required
                        value={formData.especialidadId}
                        onChange={(e) => setFormData({ ...formData, especialidadId: parseInt(e.target.value) })}
                      >
                        {especialidades.map((esp) => (
                          <option key={esp.id} value={esp.id}>
                            {esp.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Teléfono</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={formData.telefono}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        placeholder="Ej. 11 2233-4455"
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Correo Electrónico</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="medico@clinica.com"
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4">
                    {submitting && <span className="spinner-border spinner-border-sm"></span>}
                    <span>{modalMode === 'create' ? 'Registrar Médico' : 'Guardar Cambios'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Generar Lote de Turnos */}
      {showTurnosModal && selectedMedicoParaTurnos && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleGenerarTurnosSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Generación Masiva de Turnos</h5>
                  <button type="button" className="btn-close" onClick={() => setShowTurnosModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="p-3 badge-soft-success rounded-3 mb-3">
                    <span className="small text-secondary d-block">Médico seleccionado:</span>
                    <strong className="fs-6 d-block text-primary-emphasis">
                      Dr/a. {selectedMedicoParaTurnos.apellido} {selectedMedicoParaTurnos.nombre}
                    </strong>
                    <small className="text-secondary">
                      {selectedMedicoParaTurnos.especialidadNombre} - Mat: {selectedMedicoParaTurnos.matricula}
                    </small>
                  </div>

                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-secondary">Fecha Inicio *</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={turnosData.fechaDesde}
                        onChange={(e) => setTurnosData({ ...turnosData, fechaDesde: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-secondary">Fecha Fin *</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={turnosData.fechaHasta}
                        onChange={(e) => setTurnosData({ ...turnosData, fechaHasta: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-secondary">Hora Desde *</label>
                      <input
                        type="time"
                        className="form-control"
                        required
                        value={turnosData.horaInicio}
                        onChange={(e) => setTurnosData({ ...turnosData, horaInicio: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-secondary">Hora Hasta *</label>
                      <input
                        type="time"
                        className="form-control"
                        required
                        value={turnosData.horaFin}
                        onChange={(e) => setTurnosData({ ...turnosData, horaFin: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold text-secondary">Días de Atención *</label>
                      <div className="d-flex flex-wrap gap-1">
                        {[
                          { id: 1, label: 'Lun' },
                          { id: 2, label: 'Mar' },
                          { id: 3, label: 'Mié' },
                          { id: 4, label: 'Jue' },
                          { id: 5, label: 'Vie' },
                          { id: 6, label: 'Sáb' },
                          { id: 0, label: 'Dom' },
                        ].map((d) => {
                          const active = (turnosData.diasSemana ?? []).includes(d.id);
                          return (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => {
                                const current = turnosData.diasSemana ?? [];
                                const next = active
                                  ? current.filter((x) => x !== d.id)
                                  : [...current, d.id];
                                setTurnosData({ ...turnosData, diasSemana: next });
                              }}
                              className={`btn btn-sm rounded-pill px-3 ${active ? 'btn-primary' : 'btn-outline-secondary'}`}
                            >
                              {d.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold text-secondary">Duración de Turno (Minutos) *</label>
                      <select
                        className="form-select"
                        value={turnosData.duracionMinutos}
                        onChange={(e) => setTurnosData({ ...turnosData, duracionMinutos: parseInt(e.target.value) })}
                      >
                        <option value={15}>15 minutos</option>
                        <option value={20}>20 minutos</option>
                        <option value={30}>30 minutos (Recomendado)</option>
                        <option value={45}>45 minutos</option>
                        <option value={60}>60 minutos (1 hora)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowTurnosModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={generatingTurnos} className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4">
                    {generatingTurnos && <span className="spinner-border spinner-border-sm"></span>}
                    <span>Generar Turnos</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminación */}
      {showDeleteModal && medicoToDelete && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-triangle-fill"></i> Confirmar Eliminación
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowDeleteModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="mb-2">
                  ¿Estás seguro de que deseas eliminar al médico{' '}
                  <strong className="text-primary-emphasis">
                    Dr/a. {medicoToDelete.apellido} {medicoToDelete.nombre}
                  </strong>{' '}
                  (Matrícula: {medicoToDelete.matricula})?
                </p>
                <div className="p-3 badge-soft-warning rounded-3 small">
                  <i className="bi bi-info-circle me-1"></i>
                  Solo es posible eliminar médicos sin turnos asignados ni consultas médicas asociadas.
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button type="button" onClick={handleConfirmDelete} className="btn btn-danger rounded-pill px-4 shadow-sm">
                  Eliminar Médico
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
