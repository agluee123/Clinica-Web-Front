import React, { useEffect, useState } from 'react';
import { usuariosService, UsuarioCrearDto, UsuarioEditarDto } from '../../api/usuariosService';
import { catalogosService } from '../../api/catalogosService';
import { UsuarioItem, MedicoCatalogo } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const UsuariosListPage: React.FC = () => {
  const [usuarios, setUsuarios] = useState<UsuarioItem[]>([]);
  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [rolesDisponibles, setRolesDisponibles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Modal Crear
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createData, setCreateData] = useState<UsuarioCrearDto>({
    email: '',
    password: '',
    confirmPassword: '',
    medicoId: null,
    selectedRoles: ['Recepcionista'],
  });

  // Modal Editar
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState<UsuarioEditarDto>({
    id: '',
    email: '',
    medicoId: null,
    selectedRoles: [],
  });

  const [submitting, setSubmitting] = useState(false);

  // Modal Borrado
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UsuarioItem | null>(null);

  const fetchUsuarios = async (page = currentPage, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await usuariosService.getAll(search, page, pageSize);
      setUsuarios(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch {
      setAlert({ type: 'danger', text: 'Error al cargar los usuarios del sistema.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios(1, '');
    catalogosService.getRoles().then(setRolesDisponibles).catch(() => {});
    catalogosService.getMedicos().then(setMedicos).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchUsuarios(1, searchTerm);
  };

  const handleOpenCreate = () => {
    setCreateData({
      email: '',
      password: '',
      confirmPassword: '',
      medicoId: null,
      selectedRoles: rolesDisponibles.length > 0 ? [rolesDisponibles[0]] : ['Recepcionista'],
    });
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createData.password !== createData.confirmPassword) {
      setAlert({ type: 'danger', text: 'Las contraseñas no coinciden.' });
      return;
    }
    if (createData.selectedRoles.includes('Medico') && !createData.medicoId) {
      setAlert({ type: 'danger', text: 'Si el usuario es Médico, debe vincularlo a un médico de la lista.' });
      return;
    }

    try {
      setSubmitting(true);
      const res = await usuariosService.create(createData);
      if (res.success || (res as any).id) {
        setAlert({ type: 'success', text: 'Usuario creado exitosamente.' });
        setShowCreateModal(false);
        fetchUsuarios(currentPage, searchTerm);
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al crear el usuario.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al procesar la solicitud.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (u: UsuarioItem) => {
    setEditData({
      id: u.id,
      email: u.email,
      medicoId: u.medicoId || null,
      selectedRoles: u.roles || [],
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editData.selectedRoles.includes('Medico') && !editData.medicoId) {
      setAlert({ type: 'danger', text: 'Si el usuario tiene rol Médico, debe vincularse a un médico.' });
      return;
    }

    try {
      setSubmitting(true);
      const res = await usuariosService.update(editData.id, editData);
      if (res.success) {
        setAlert({ type: 'success', text: 'Usuario actualizado correctamente.' });
        setShowEditModal(false);
        fetchUsuarios(currentPage, searchTerm);
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al actualizar usuario.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error de conexión al actualizar.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      const res = await usuariosService.delete(userToDelete.id);
      if (res.success) {
        setAlert({ type: 'success', text: 'Usuario eliminado del sistema.' });
        setShowDeleteModal(false);
        setUserToDelete(null);
        fetchUsuarios(currentPage, searchTerm);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo eliminar el usuario.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al eliminar usuario.';
      setAlert({ type: 'danger', text: msg });
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Usuarios del Sistema</h2>
          <p className="text-muted small mb-0">Administración de cuentas de acceso, roles y vinculaciones</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-person-fill-add"></i> Nuevo Usuario
        </button>
      </div>

      {alert && (
        <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />
      )}

      {/* Buscador */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={handleSearch} className="row g-2 align-items-center">
            <div className="col-12 col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Buscar usuario por correo electrónico..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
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

      {/* Tabla */}
      <div className="card shadow-sm">
        {loading ? (
          <LoadingSpinner message="Cargando usuarios..." />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Usuario (Email)</th>
                    <th>Roles</th>
                    <th>Médico Vinculado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.length > 0 ? (
                    usuarios.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <span className="fw-semibold">{u.email}</span>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {u.roles?.map((r) => (
                              <span key={r} className="badge bg-primary-subtle text-primary border border-primary-subtle">
                                {r}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          {u.medicoNombre ? (
                            <span className="badge bg-success-subtle text-success border">
                              <i className="bi bi-person-check me-1"></i> {u.medicoNombre}
                            </span>
                          ) : (
                            <span className="text-muted small">No aplica</span>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button onClick={() => handleOpenEdit(u)} className="btn btn-outline-primary" title="Editar">
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              onClick={() => {
                                setUserToDelete(u);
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
                      <td colSpan={4} className="text-center py-5 text-muted">
                        No se encontraron usuarios.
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
                onPageChange={(page) => fetchUsuarios(page, searchTerm)}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal Crear */}
      {showCreateModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleCreateSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Crear Usuario</h5>
                  <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Correo Electrónico *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={createData.email}
                      onChange={(e) => setCreateData({ ...createData, email: e.target.value })}
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Contraseña *</label>
                      <input
                        type="password"
                        className="form-control"
                        required
                        minLength={6}
                        value={createData.password}
                        onChange={(e) => setCreateData({ ...createData, password: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Confirmar *</label>
                      <input
                        type="password"
                        className="form-control"
                        required
                        value={createData.confirmPassword}
                        onChange={(e) => setCreateData({ ...createData, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Rol Asignado *</label>
                    <select
                      className="form-select"
                      value={createData.selectedRoles[0] || ''}
                      onChange={(e) => setCreateData({ ...createData, selectedRoles: [e.target.value] })}
                    >
                      {rolesDisponibles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  {createData.selectedRoles.includes('Medico') && (
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">Asociar Médico Profesional *</label>
                      <select
                        className="form-select"
                        required
                        value={createData.medicoId || ''}
                        onChange={(e) =>
                          setCreateData({
                            ...createData,
                            medicoId: e.target.value ? parseInt(e.target.value) : null,
                          })
                        }
                      >
                        <option value="">Seleccione médico...</option>
                        {medicos.map((m) => (
                          <option key={m.medicoId} value={m.medicoId}>
                            {m.nombreCompleto} ({m.especialidadNombre})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary">
                    {submitting ? 'Creando...' : 'Crear Usuario'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Editar */}
      {showEditModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleEditSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Editar Usuario</h5>
                  <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Correo Electrónico *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Rol *</label>
                    <select
                      className="form-select"
                      value={editData.selectedRoles[0] || ''}
                      onChange={(e) => setEditData({ ...editData, selectedRoles: [e.target.value] })}
                    >
                      {rolesDisponibles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  {editData.selectedRoles.includes('Medico') && (
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">Asociar Médico Profesional *</label>
                      <select
                        className="form-select"
                        required
                        value={editData.medicoId || ''}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            medicoId: e.target.value ? parseInt(e.target.value) : null,
                          })
                        }
                      >
                        <option value="">Seleccione médico...</option>
                        {medicos.map((m) => (
                          <option key={m.medicoId} value={m.medicoId}>
                            {m.nombreCompleto} ({m.especialidadNombre})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary">
                    {submitting ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Borrado */}
      {showDeleteModal && userToDelete && (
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
                ¿Está seguro que desea eliminar al usuario <strong>{userToDelete.email}</strong>?
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
                  Eliminar Usuario
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
