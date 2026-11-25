import React, { useEffect, useState } from 'react';
import { medicosService } from '../../api/medicosService';
import { catalogosService } from '../../api/catalogosService';
import { MedicoItem, MedicoCrearEditar, GenerarTurnosLote, CatalogoItem } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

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
  const [turnosData, setTurnosData] = useState<GenerarTurnosLote>({
    medicoId: 0,
    fechaDesde: new Date().toISOString().split('T')[0],
    fechaHasta: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    horaInicio: '08:00',
    horaFin: '14:00',
    duracionMinutos: 30,
  });
  const [generatingTurnos, setGeneratingTurnos] = useState(false);

  // Modal Borrado
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [medicoToDelete, setMedicoToDelete] = useState<MedicoItem | null>(null);

  const fetchMedicos = async (page = currentPage, search = searchTerm, esp = selectedEsp) => {
    try {
      setLoading(true);
      const res = await medicosService.getAll(search, esp, page, pageSize);
      setMedicos(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch {
      setAlert({ type: 'danger', text: 'Error al cargar el listado de médicos.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicos(1, '', undefined);
    catalogosService.getEspecialidades().then(setEspecialidades).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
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
      especialidadId: especialidades.length > 0 ? especialidades[0].id : 0,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (m: MedicoItem) => {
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
  };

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

  const handleOpenGenerarTurnos = (m: MedicoItem) => {
    setSelectedMedicoParaTurnos(m);
    setTurnosData({
      medicoId: m.medicoId,
      fechaDesde: new Date().toISOString().split('T')[0],
      fechaHasta: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      horaInicio: '08:00',
      horaFin: '14:00',
      duracionMinutos: 30,
    });
    setShowTurnosModal(true);
  };

  const handleGenerarTurnosSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGeneratingTurnos(true);
      const res = await medicosService.generarTurnos(turnosData);
      if (res.success) {
        setAlert({
          type: 'success',
          text: `Se generaron exitosamente ${res.data?.cantidadTurnos ?? 'los'} turnos para el médico.`,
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
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Médicos</h2>
          <p className="text-muted small mb-0">Gestión de profesionales de la salud y agendas de atención</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-person-badge-fill"></i> Nuevo Médico
        </button>
      </div>

      {alert && (
        <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />
      )}

      {/* Filtros y Buscador */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch} className="row g-2 align-items-center">
            <div className="col-12 col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Buscar por Nombre, Apellido o Matrícula..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-12 col-md-4">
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
            <div className="col-auto">
              <button type="submit" className="btn btn-outline-primary">
                Filtrar
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Tabla Médicos */}
      <div className="card shadow-sm">
        {loading ? (
          <LoadingSpinner message="Cargando médicos..." />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Médico</th>
                    <th>Especialidad</th>
                    <th>Matrícula</th>
                    <th>Contacto</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {medicos.length > 0 ? (
                    medicos.map((m) => (
                      <tr key={m.medicoId}>
                        <td>
                          <div className="d-flex align-items-center">
                            <div
                              className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center me-3 fw-bold"
                              style={{ width: '40px', height: '40px' }}
                            >
                              {m.nombre.charAt(0)}{m.apellido.charAt(0)}
                            </div>
                            <div>
                              <span className="fw-semibold d-block">{m.nombreCompleto}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-primary-subtle text-primary border border-primary-subtle">
                            {m.especialidadNombre || 'Sin asignar'}
                          </span>
                        </td>
                        <td>
                          <span className="font-monospace fw-medium">{m.matricula}</span>
                        </td>
                        <td>
                          <div>
                            {m.telefono && <div><i className="bi bi-telephone text-muted me-1"></i>{m.telefono}</div>}
                            {m.email && <div><i className="bi bi-envelope text-muted me-1"></i>{m.email}</div>}
                            {!m.telefono && !m.email && <span className="text-muted small">-</span>}
                          </div>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              onClick={() => handleOpenGenerarTurnos(m)}
                              className="btn btn-outline-success"
                              title="Generar Turnos en Lote"
                            >
                              <i className="bi bi-calendar-plus me-1"></i> Turnos
                            </button>
                            <button
                              onClick={() => handleOpenEdit(m)}
                              className="btn btn-outline-primary"
                              title="Editar"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              onClick={() => {
                                setMedicoToDelete(m);
                                setShowDeleteModal(true);
                              }}
                              className="btn btn-outline-danger"
                              title="Eliminar"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-5 text-muted">
                        <i className="bi bi-person-badge fs-1 d-block mb-2 opacity-50"></i>
                        No se encontraron profesionales de la salud.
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
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleSaveSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {modalMode === 'create' ? 'Registrar Médico' : 'Editar Médico'}
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Nombre *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Apellido *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={formData.apellido}
                        onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Matrícula *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={formData.matricula}
                        onChange={(e) => setFormData({ ...formData, matricula: e.target.value })}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Especialidad *</label>
                      <select
                        className="form-select"
                        required
                        value={formData.especialidadId}
                        onChange={(e) => setFormData({ ...formData, especialidadId: parseInt(e.target.value) })}
                      >
                        <option value="">Seleccione especialidad...</option>
                        {especialidades.map((esp) => (
                          <option key={esp.id} value={esp.id}>
                            {esp.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Teléfono</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={formData.telefono || ''}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Correo Electrónico</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.email || ''}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary d-flex align-items-center gap-2">
                    {submitting && <span className="spinner-border spinner-border-sm"></span>}
                    {modalMode === 'create' ? 'Guardar' : 'Actualizar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Generar Turnos en Lote */}
      {showTurnosModal && selectedMedicoParaTurnos && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleGenerarTurnosSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    <i className="bi bi-calendar-range text-success me-2"></i> Generar Agenda de Turnos
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowTurnosModal(false)}></button>
                </div>
                <div className="modal-body">
                  <p className="text-muted small">
                    Genera bloques de turnos disponibles para el Dr/a.{' '}
                    <strong>{selectedMedicoParaTurnos.nombreCompleto}</strong>.
                  </p>
                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Fecha Desde *</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={turnosData.fechaDesde}
                        onChange={(e) => setTurnosData({ ...turnosData, fechaDesde: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Fecha Hasta *</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={turnosData.fechaHasta}
                        onChange={(e) => setTurnosData({ ...turnosData, fechaHasta: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Hora Inicio *</label>
                      <input
                        type="time"
                        className="form-control"
                        required
                        value={turnosData.horaInicio}
                        onChange={(e) => setTurnosData({ ...turnosData, horaInicio: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Hora Fin *</label>
                      <input
                        type="time"
                        className="form-control"
                        required
                        value={turnosData.horaFin}
                        onChange={(e) => setTurnosData({ ...turnosData, horaFin: e.target.value })}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Duración de cada turno (minutos)</label>
                      <select
                        className="form-select"
                        value={turnosData.duracionMinutos}
                        onChange={(e) => setTurnosData({ ...turnosData, duracionMinutos: parseInt(e.target.value) })}
                      >
                        <option value={15}>15 minutos</option>
                        <option value={20}>20 minutos</option>
                        <option value={30}>30 minutos</option>
                        <option value={45}>45 minutos</option>
                        <option value={60}>60 minutos (1 hora)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowTurnosModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={generatingTurnos} className="btn btn-success d-flex align-items-center gap-2">
                    {generatingTurnos && <span className="spinner-border spinner-border-sm"></span>}
                    Generar Turnos
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmación Borrado */}
      {showDeleteModal && medicoToDelete && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i> Confirmar Eliminación
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowDeleteModal(false)}></button>
              </div>
              <div className="modal-body py-4">
                ¿Está seguro que desea eliminar al Dr/a. <strong>{medicoToDelete.nombreCompleto}</strong>?
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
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
