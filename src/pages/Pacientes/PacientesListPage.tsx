import React, { useEffect, useState, useCallback, useTransition, memo } from 'react';
import { Link } from 'react-router-dom';
import { pacientesService } from '../../api/pacientesService';
import { catalogosService } from '../../api/catalogosService';
import { PacienteItem, PacienteCrearEditar } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

// Vercel Rule 5.6: Memoized row component
const PacienteRow: React.FC<{
  paciente: PacienteItem;
  onEdit: (p: PacienteItem) => void;
  onDelete: (p: PacienteItem) => void;
}> = memo(({ paciente, onEdit, onDelete }) => {
  const getInitials = (nombre?: string, apellido?: string) => {
    const n = nombre?.[0] ?? '';
    const a = apellido?.[0] ?? '';
    return (n + a).toUpperCase() || 'P';
  };

  return (
    <tr>
      <td>
        <div className="d-flex align-items-center gap-3">
          <div className="avatar-initials flex-shrink-0">
            {getInitials(paciente.nombre, paciente.apellido)}
          </div>
          <div>
            <span className="fw-semibold text-primary-emphasis d-block">
              {paciente.apellido} {paciente.nombre}
            </span>
            <small className="text-secondary" style={{ fontSize: '0.78rem' }}>
              HC: #{paciente.numeroHistoriaClinica || paciente.pacienteId}
            </small>
          </div>
        </div>
      </td>
      <td>
        <span className="badge badge-soft-secondary px-2 py-1 rounded-pill small">
          {paciente.tipoDocumento || 'DNI'} {paciente.numeroDocumento || 'S/D'}
        </span>
      </td>
      <td>
        <div className="small">
          {paciente.telefono && (
            <div className="d-flex align-items-center gap-1 text-secondary">
              <i className="bi bi-telephone text-muted"></i>
              <span>{paciente.telefono}</span>
            </div>
          )}
          {paciente.email && (
            <div className="d-flex align-items-center gap-1 text-secondary">
              <i className="bi bi-envelope text-muted"></i>
              <span>{paciente.email}</span>
            </div>
          )}
          {!paciente.telefono && !paciente.email && (
            <span className="text-muted small">Sin contacto</span>
          )}
        </div>
      </td>
      <td>
        {paciente.obraSocialNombre ? (
          <span className="badge badge-soft-primary px-2 py-1 rounded-pill small">
            <i className="bi bi-shield-check me-1"></i>
            {paciente.obraSocialNombre}
          </span>
        ) : (
          <span className="badge badge-soft-secondary px-2 py-1 rounded-pill small">Particular</span>
        )}
      </td>
      <td className="text-end">
        <div className="btn-group btn-group-sm shadow-xs">
          <Link
            to={`/pacientes/${paciente.pacienteId}/historia-clinica`}
            className="btn btn-outline-primary"
            title="Ver Historia Clínica"
          >
            <i className="bi bi-journal-medical me-1"></i>
            <span className="d-none d-lg-inline">HC</span>
          </Link>
          <button
            type="button"
            onClick={() => onEdit(paciente)}
            className="btn btn-outline-secondary"
            title="Editar Ficha"
          >
            <i className="bi bi-pencil"></i>
          </button>
          <button
            type="button"
            onClick={() => onDelete(paciente)}
            className="btn btn-outline-danger"
            title="Eliminar Paciente"
          >
            <i className="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  );
});

PacienteRow.displayName = 'PacienteRow';

export const PacientesListPage: React.FC = () => {
  const [pacientes, setPacientes] = useState<PacienteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [, startTransition] = useTransition();

  // Modal State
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

  // Delete Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pacienteToDelete, setPacienteToDelete] = useState<PacienteItem | null>(null);

  const fetchPacientes = useCallback(async (page = 1, search = '') => {
    try {
      setLoading(true);
      const res = await pacientesService.getAll(search, page, pageSize);
      setPacientes(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Error al cargar los pacientes.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setLoading(false);
    }
  }, []);

  // Vercel Rule 1.5: Promise.all for independent initial data fetching
  useEffect(() => {
    Promise.all([
      pacientesService.getAll('', 1, pageSize),
      catalogosService.getObrasSociales().catch(() => []),
    ])
      .then(([pacRes, osRes]) => {
        setPacientes(pacRes.items);
        setCurrentPage(pacRes.pageNumber);
        setTotalPages(pacRes.totalPages);
        setTotalCount(pacRes.totalCount);
        setObrasSociales(osRes);
      })
      .catch(() => {
        setAlert({ type: 'danger', text: 'Error al cargar la información inicial.' });
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPacientes(1, searchTerm);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    startTransition(() => {
      if (val.length === 0) {
        fetchPacientes(1, '');
      }
    });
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

  const handleOpenEdit = useCallback((p: PacienteItem) => {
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
  }, []);

  const handleOpenDelete = useCallback((p: PacienteItem) => {
    setPacienteToDelete(p);
    setShowDeleteModal(true);
  }, []);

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
          setAlert({ type: 'danger', text: res.message || 'Error al registrar paciente.' });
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
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al procesar la solicitud.';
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
    <div className="py-3">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1 tracking-tight">Pacientes</h2>
          <p className="text-secondary small mb-0">Directorio de pacientes, historias clínicas y coberturas</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4 shadow-sm"
        >
          <i className="bi bi-person-plus-fill"></i>
          <span>Nuevo Paciente</span>
        </button>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Search & Filter Bar */}
      <div className="card shadow-xs border mb-4 p-3">
        <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
          <div className="col-12 col-md-9">
            <div className="input-group">
              <span className="input-group-text bg-transparent border-end-0 text-muted">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Buscar por apellido, nombre, DNI o email..."
                value={searchTerm}
                onChange={handleSearchChange}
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
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>
          </div>
          <div className="col-12 col-md-3 d-flex gap-2">
            <button type="submit" className="btn btn-outline-primary w-100 rounded-pill shadow-xs">
              Buscar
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
                    <th>Paciente</th>
                    <th>Documento</th>
                    <th>Contacto</th>
                    <th>Obra Social</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pacientes.length > 0 ? (
                    pacientes.map((p) => (
                      <PacienteRow
                        key={p.pacienteId}
                        paciente={p}
                        onEdit={handleOpenEdit}
                        onDelete={handleOpenDelete}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-5 text-secondary">
                        <i className="bi bi-people fs-1 d-block mb-2 text-muted opacity-50"></i>
                        <h6 className="fw-semibold mb-1">No se encontraron pacientes</h6>
                        <p className="small text-muted mb-3">Intenta cambiar los términos de búsqueda o registra uno nuevo.</p>
                        <button onClick={handleOpenCreate} className="btn btn-sm btn-primary rounded-pill px-3">
                          <i className="bi bi-person-plus me-1"></i> Registrar Paciente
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
                onPageChange={(page) => fetchPacientes(page, searchTerm)}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal Crear / Editar Paciente */}
      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <form onSubmit={handleSaveSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {modalMode === 'create' ? 'Registrar Nuevo Paciente' : 'Editar Información de Paciente'}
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
                        placeholder="Ej. Juan Carlos"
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
                        placeholder="Ej. Pérez"
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold text-secondary">Tipo Documento</label>
                      <select
                        className="form-select"
                        value={formData.tipoDocumento}
                        onChange={(e) => setFormData({ ...formData, tipoDocumento: e.target.value })}
                      >
                        <option value="DNI">DNI</option>
                        <option value="LC">LC</option>
                        <option value="LE">LE</option>
                        <option value="CI">CI</option>
                        <option value="PASAPORTE">Pasaporte</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold text-secondary">Número Documento</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.numeroDocumento || ''}
                        onChange={(e) => setFormData({ ...formData, numeroDocumento: e.target.value })}
                        placeholder="Sin puntos"
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold text-secondary">Fecha Nacimiento</label>
                      <input
                        type="date"
                        className="form-control"
                        value={formData.fechaNacimiento || ''}
                        onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Teléfono de Contacto</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={formData.telefono || ''}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        placeholder="Ej. 11 4455-6677"
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold text-secondary">Correo Electrónico</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.email || ''}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="correo@ejemplo.com"
                      />
                    </div>
                    <div className="col-12 col-md-8">
                      <label className="form-label small fw-semibold text-secondary">Dirección / Domicilio</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.direccion || ''}
                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                        placeholder="Calle, número, ciudad"
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold text-secondary">Obra Social / Cobertura</label>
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
                        <option value="">Particular / Ninguna</option>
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
                  <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary d-inline-flex align-items-center gap-2 rounded-pill px-4"
                  >
                    {submitting && <span className="spinner-border spinner-border-sm"></span>}
                    <span>{modalMode === 'create' ? 'Guardar Paciente' : 'Actualizar Cambios'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Borrado */}
      {showDeleteModal && pacienteToDelete && (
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
                  ¿Estás seguro de que deseas eliminar permanentemente al paciente{' '}
                  <strong className="text-primary-emphasis">
                    {pacienteToDelete.apellido} {pacienteToDelete.nombre}
                  </strong>
                  ?
                </p>
                <div className="p-3 badge-soft-warning rounded-3 small">
                  <i className="bi bi-info-circle me-1"></i>
                  Recuerda: Solo se pueden eliminar pacientes que no tengan consultas médicas o turnos pendientes asignados.
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-secondary rounded-pill px-3" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button type="button" onClick={handleConfirmDelete} className="btn btn-danger rounded-pill px-4 shadow-sm">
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
