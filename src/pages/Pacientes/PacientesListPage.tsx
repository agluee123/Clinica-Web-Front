import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { pacientesService } from '../../api/pacientesService';
import { catalogosService } from '../../api/catalogosService';
import { PacienteItem, PacienteCrearEditar } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const PacientesListPage: React.FC = () => {
  const [pacientes, setPacientes] = useState<PacienteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  // Feedback alerts
  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Modal Crear / Editar
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PacienteCrearEditar>({
    nombre: '',
    apellido: '',
    tipoDocumento: 'DNI',
    numeroDocumento: '',
    fechaNacimiento: '',
    telefono: '',
    email: '',
    direccion: '',
    obraSocialId: null,
  });
  const [obrasSociales, setObrasSociales] = useState<{ obraSocialId: number; nombre: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Modal Borrado
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pacienteToDelete, setPacienteToDelete] = useState<PacienteItem | null>(null);

  const fetchPacientes = async (page = currentPage, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await pacientesService.getAll(search, page, pageSize);
      setPacientes(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch {
      setAlert({ type: 'danger', text: 'Error al cargar los pacientes.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPacientes(1, '');
    catalogosService.getObrasSociales().then(setObrasSociales).catch(() => {});
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPacientes(1, searchTerm);
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setSelectedId(null);
    setFormData({
      nombre: '',
      apellido: '',
      tipoDocumento: 'DNI',
      numeroDocumento: '',
      fechaNacimiento: '',
      telefono: '',
      email: '',
      direccion: '',
      obraSocialId: null,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: PacienteItem) => {
    setModalMode('edit');
    setSelectedId(p.pacienteId);
    setFormData({
      nombre: p.nombre,
      apellido: p.apellido,
      tipoDocumento: p.tipoDocumento || 'DNI',
      numeroDocumento: p.numeroDocumento,
      fechaNacimiento: p.fechaNacimiento ? p.fechaNacimiento.split('T')[0] : '',
      telefono: p.telefono || '',
      email: p.email || '',
      direccion: p.direccion || '',
      obraSocialId: p.obraSocialId || null,
    });
    setShowModal(true);
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        const res = await pacientesService.create(formData);
        if (res.success || (res as any).pacienteId) {
          setAlert({ type: 'success', text: 'Paciente registrado exitosamente.' });
          setShowModal(false);
          fetchPacientes(currentPage, searchTerm);
        } else {
          setAlert({ type: 'danger', text: res.message || 'Error al guardar.' });
        }
      } else if (selectedId) {
        const res = await pacientesService.update(selectedId, formData);
        if (res.success) {
          setAlert({ type: 'success', text: 'Paciente actualizado correctamente.' });
          setShowModal(false);
          fetchPacientes(currentPage, searchTerm);
        } else {
          setAlert({ type: 'danger', text: res.message || 'Error al actualizar.' });
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Ocurrió un error inesperado al procesar la solicitud.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pacienteToDelete) return;
    try {
      const res = await pacientesService.delete(pacienteToDelete.pacienteId);
      if (res.success) {
        setAlert({ type: 'success', text: 'Paciente eliminado correctamente.' });
        setShowDeleteModal(false);
        setPacienteToDelete(null);
        fetchPacientes(currentPage, searchTerm);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo eliminar el paciente.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al eliminar el paciente.';
      setAlert({ type: 'danger', text: msg });
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Pacientes</h2>
          <p className="text-muted small mb-0">Gestión de historias clínicas y registro de pacientes</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-person-plus-fill"></i> Nuevo Paciente
        </button>
      </div>

      {alert && (
        <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />
      )}

      {/* Buscador y Filtros */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
            <div className="col-12 col-md-8 col-lg-6">
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Buscar por Nombre, Apellido, DNI o Historia Clínica..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary border-start-0"
                    onClick={() => {
                      setSearchTerm('');
                      fetchPacientes(1, '');
                    }}
                  >
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
            </div>
            <div className="col-auto">
              <button type="submit" className="btn btn-outline-primary">
                Buscar
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Tabla de Pacientes */}
      <div className="card shadow-sm">
        {loading ? (
          <LoadingSpinner message="Cargando pacientes..." />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Historia Clínica</th>
                    <th>Nombre Completo</th>
                    <th>Documento</th>
                    <th>Contacto</th>
                    <th>Obra Social</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pacientes.length > 0 ? (
                    pacientes.map((p) => (
                      <tr key={p.pacienteId}>
                        <td>
                          <span className="badge bg-light text-dark border font-monospace">
                            {p.numeroHistoriaClinica || `#${p.pacienteId}`}
                          </span>
                        </td>
                        <td>
                          <span className="fw-semibold">{p.nombreCompleto}</span>
                          {p.edad !== undefined && (
                            <small className="text-muted d-block">{p.edad} años</small>
                          )}
                        </td>
                        <td>
                          <span>{p.tipoDocumento} {p.numeroDocumento}</span>
                        </td>
                        <td>
                          <div>
                            {p.telefono && <div><i className="bi bi-telephone text-muted me-1"></i>{p.telefono}</div>}
                            {p.email && <div><i className="bi bi-envelope text-muted me-1"></i>{p.email}</div>}
                            {!p.telefono && !p.email && <span className="text-muted small">-</span>}
                          </div>
                        </td>
                        <td>
                          {p.obraSocialNombre ? (
                            <span className="badge bg-info-subtle text-info border border-info-subtle">
                              {p.obraSocialNombre}
                            </span>
                          ) : (
                            <span className="badge bg-secondary-subtle text-secondary">Particular</span>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <Link
                              to={`/pacientes/${p.pacienteId}/historia-clinica`}
                              className="btn btn-outline-info"
                              title="Historia Clínica"
                            >
                              <i className="bi bi-journal-medical"></i>
                            </Link>
                            <button
                              onClick={() => handleOpenEdit(p)}
                              className="btn btn-outline-primary"
                              title="Editar"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              onClick={() => {
                                setPacienteToDelete(p);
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
                      <td colSpan={6} className="text-center py-5 text-muted">
                        <i className="bi bi-people fs-1 d-block mb-2 opacity-50"></i>
                        No se encontraron pacientes que coincidan con la búsqueda.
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
                onPageChange={(page) => fetchPacientes(page, searchTerm)}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal Crear / Editar */}
      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleSaveSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {modalMode === 'create' ? 'Registrar Nuevo Paciente' : 'Editar Datos del Paciente'}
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

                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Tipo Documento</label>
                      <select
                        className="form-select"
                        value={formData.tipoDocumento}
                        onChange={(e) => setFormData({ ...formData, tipoDocumento: e.target.value })}
                      >
                        <option value="DNI">DNI</option>
                        <option value="LC">LC</option>
                        <option value="LE">LE</option>
                        <option value="Pasaporte">Pasaporte</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Número Documento *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={formData.numeroDocumento}
                        onChange={(e) => setFormData({ ...formData, numeroDocumento: e.target.value })}
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Fecha de Nacimiento *</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={formData.fechaNacimiento}
                        onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                      />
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

                    <div className="col-12 col-md-8">
                      <label className="form-label small fw-semibold">Dirección</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.direccion || ''}
                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Obra Social</label>
                      <select
                        className="form-select"
                        value={formData.obraSocialId || ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            obraSocialId: e.target.value ? parseInt(e.target.value) : null,
                          })
                        }
                      >
                        <option value="">Particular / Sin obra social</option>
                        {obrasSociales.map((os) => (
                          <option key={os.obraSocialId} value={os.obraSocialId}>
                            {os.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary d-flex align-items-center gap-2">
                    {submitting && <span className="spinner-border spinner-border-sm"></span>}
                    {modalMode === 'create' ? 'Guardar Paciente' : 'Actualizar Cambios'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmación de Eliminación */}
      {showDeleteModal && pacienteToDelete && (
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
                ¿Está seguro que desea eliminar al paciente{' '}
                <strong>{pacienteToDelete.nombreCompleto}</strong> (DNI: {pacienteToDelete.numeroDocumento})?
                <p className="text-muted small mt-2 mb-0">Esta acción no se puede deshacer.</p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
                  Eliminar Paciente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
