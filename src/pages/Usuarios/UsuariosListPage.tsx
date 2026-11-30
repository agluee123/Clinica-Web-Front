import React, { useEffect, useState, useTransition, memo } from 'react';
import { usuariosService, UsuarioCrearDto, UsuarioEditarDto } from '../../api/usuariosService';
import { catalogosService } from '../../api/catalogosService';
import { UsuarioItem, MedicoCatalogo } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

const getRoleBadgeClass = (role: string) => {
  switch (role.toLowerCase()) {
    case 'administrador':
    case 'admin':
      return 'badge-soft-indigo';
    case 'medico':
    case 'médico':
      return 'badge-soft-emerald';
    case 'recepcionista':
    case 'recepcion':
      return 'badge-soft-cyan';
    default:
      return 'badge-soft-secondary';
  }
};

interface UsuarioRowProps {
  u: UsuarioItem;
  onEdit: (u: UsuarioItem) => void;
  onDelete: (u: UsuarioItem) => void;
}

const UsuarioRow = memo(({ u, onEdit, onDelete }: UsuarioRowProps) => {
  const initials = u.email.slice(0, 2).toUpperCase();

  return (
    <tr className="align-middle">
      <td className="ps-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center text-primary fw-bold"
            style={{
              width: 38,
              height: 38,
              background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.12), rgba(6, 182, 212, 0.12))',
              fontSize: '0.85rem',
            }}
          >
            {initials}
          </div>
          <div>
            <span className="fw-semibold text-body d-block">{u.email}</span>
            <span className="text-muted small">ID: {u.id.slice(0, 8)}...</span>
          </div>
        </div>
      </td>
      <td>
        <div className="d-flex flex-wrap gap-1">
          {u.roles?.map((r) => (
            <span key={r} className={`badge ${getRoleBadgeClass(r)} px-2 py-1`}>
              {r}
            </span>
          ))}
        </div>
      </td>
      <td>
        {u.medicoNombre ? (
          <span className="badge badge-soft-emerald px-2 py-1 d-inline-flex align-items-center gap-1">
            <i className="bi bi-person-badge"></i> {u.medicoNombre}
          </span>
        ) : (
          <span className="text-muted small italic">Sin vinculación</span>
        )}
      </td>
      <td className="text-end pe-3">
        <div className="btn-group btn-group-sm">
          <button
            onClick={() => onEdit(u)}
            className="btn btn-outline-primary"
            title="Editar usuario y roles"
          >
            <i className="bi bi-pencil me-1"></i> Editar
          </button>
          <button
            onClick={() => onDelete(u)}
            className="btn btn-outline-danger"
            title="Eliminar usuario"
          >
            <i className="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  );
});

UsuarioRow.displayName = 'UsuarioRow';

export const UsuariosListPage: React.FC = () => {
  const [usuarios, setUsuarios] = useState<UsuarioItem[]>([]);
  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [rolesDisponibles, setRolesDisponibles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPending, startTransition] = useTransition();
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

  // Rule 1.5: Promise.all for independent initial data fetching (no async waterfalls)
  useEffect(() => {
    let active = true;
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [usersRes, rolesRes, medicosRes] = await Promise.all([
          usuariosService.getAll('', 1, pageSize),
          catalogosService.getRoles().catch(() => ['Administrador', 'Medico', 'Recepcionista']),
          catalogosService.getMedicos().catch(() => []),
        ]);

        if (active) {
          setUsuarios(usersRes.items);
          setCurrentPage(usersRes.pageNumber);
          setTotalPages(usersRes.totalPages);
          setTotalCount(usersRes.totalCount);
          setRolesDisponibles(rolesRes);
          setMedicos(medicosRes);
        }
      } catch {
        if (active) {
          setAlert({ type: 'danger', text: 'Error al inicializar la administración de usuarios.' });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchInitialData();
    return () => {
      active = false;
    };
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    startTransition(() => {
      // Non-blocking transition
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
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
        setAlert({ type: 'success', text: 'Usuario creado exitosamente con credenciales habilitadas.' });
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
        setAlert({ type: 'success', text: 'Usuario y roles actualizados correctamente.' });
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
        setAlert({ type: 'success', text: 'Usuario eliminado del sistema correctamente.' });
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
    <div className="pb-4">
      {/* Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge badge-soft-indigo">Seguridad & Control de Acceso</span>
            {totalCount > 0 && <span className="text-muted small">({totalCount} cuentas activas)</span>}
          </div>
          <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.02em' }}>Usuarios del Sistema</h2>
          <p className="text-muted small mb-0">Administración de cuentas de acceso, roles asignados y vinculaciones con profesionales</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-person-fill-add"></i> Nuevo Usuario
        </button>
      </div>

      {alert && (
        <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />
      )}

      {/* Buscador */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body p-3">
          <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
            <div className="col-12 col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-transparent border-end-0 text-muted">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Buscar usuario por correo electrónico..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
                {isPending && (
                  <span className="input-group-text bg-transparent border-start-0">
                    <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                  </span>
                )}
              </div>
            </div>
            <div className="col-auto">
              <button type="submit" className="btn btn-outline-primary">
                Buscar
              </button>
            </div>
            {searchTerm && (
              <div className="col-auto">
                <button
                  type="button"
                  className="btn btn-link text-muted p-0 text-decoration-none small"
                  onClick={() => {
                    setSearchTerm('');
                    fetchUsuarios(1, '');
                  }}
                >
                  Limpiar búsqueda
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Tabla */}
      <div className="card shadow-sm border-0">
        {loading ? (
          <div className="p-3">
            <TableSkeleton rows={5} columns={4} />
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-uppercase small text-muted">
                  <tr>
                    <th className="ps-3" style={{ fontWeight: 600, fontSize: '0.75rem' }}>Usuario (Email)</th>
                    <th style={{ fontWeight: 600, fontSize: '0.75rem' }}>Roles Asignados</th>
                    <th style={{ fontWeight: 600, fontSize: '0.75rem' }}>Médico Asociado</th>
                    <th className="text-end pe-3" style={{ fontWeight: 600, fontSize: '0.75rem' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.length > 0 ? (
                    usuarios.map((u) => (
                      <UsuarioRow
                        key={u.id}
                        u={u}
                        onEdit={handleOpenEdit}
                        onDelete={(item) => {
                          setUserToDelete(item);
                          setShowDeleteModal(true);
                        }}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-5">
                        <div className="text-muted">
                          <i className="bi bi-people fs-1 d-block mb-2 text-secondary opacity-50"></i>
                          <p className="fw-semibold mb-1">No se encontraron usuarios</p>
                          <small>Intente con otro filtro o cree una nueva cuenta de acceso.</small>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="card-footer bg-transparent py-3 border-top">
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
            <div className="modal-content border-0 shadow-lg">
              <form onSubmit={handleCreateSubmit}>
                <div className="modal-header border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center text-primary"
                      style={{ width: 36, height: 36, backgroundColor: 'rgba(79, 70, 229, 0.1)' }}
                    >
                      <i className="bi bi-person-plus"></i>
                    </div>
                    <h5 className="modal-title fw-bold mb-0">Crear Cuenta de Usuario</h5>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setShowCreateModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">
                      Correo Electrónico <span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      placeholder="usuario@clinica.local"
                      value={createData.email}
                      onChange={(e) => setCreateData({ ...createData, email: e.target.value })}
                    />
                  </div>
                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-secondary">
                        Contraseña <span className="text-danger">*</span>
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        required
                        minLength={6}
                        placeholder="Mínimo 6 caracteres"
                        value={createData.password}
                        onChange={(e) => setCreateData({ ...createData, password: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold text-secondary">
                        Confirmar <span className="text-danger">*</span>
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        required
                        placeholder="Repita la clave"
                        value={createData.confirmPassword}
                        onChange={(e) => setCreateData({ ...createData, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">
                      Rol Asignado <span className="text-danger">*</span>
                    </label>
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
                    <div className="mb-2">
                      <label className="form-label small fw-semibold text-secondary">
                        Asociar Médico Profesional <span className="text-danger">*</span>
                      </label>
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
                        <option value="">Seleccione el médico a vincular...</option>
                        {medicos.map((m) => (
                          <option key={m.medicoId} value={m.medicoId}>
                            {m.nombreCompleto} ({m.especialidadNombre})
                          </option>
                        ))}
                      </select>
                      <small className="text-muted">
                        Permite que el médico vea únicamente sus turnos y pacientes asignados.
                      </small>
                    </div>
                  )}
                </div>
                <div className="modal-footer border-top bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowCreateModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary d-flex align-items-center gap-2">
                    {submitting && <div className="spinner-border spinner-border-sm" role="status"></div>}
                    Crear Usuario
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
            <div className="modal-content border-0 shadow-lg">
              <form onSubmit={handleEditSubmit}>
                <div className="modal-header border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center text-primary"
                      style={{ width: 36, height: 36, backgroundColor: 'rgba(79, 70, 229, 0.1)' }}
                    >
                      <i className="bi bi-pencil-square"></i>
                    </div>
                    <h5 className="modal-title fw-bold mb-0">Editar Usuario y Roles</h5>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">
                      Correo Electrónico <span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">
                      Rol Principal <span className="text-danger">*</span>
                    </label>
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
                    <div className="mb-2">
                      <label className="form-label small fw-semibold text-secondary">
                        Asociar Médico Profesional <span className="text-danger">*</span>
                      </label>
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
                <div className="modal-footer border-top bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowEditModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary d-flex align-items-center gap-2">
                    {submitting && <div className="spinner-border spinner-border-sm" role="status"></div>}
                    Guardar Cambios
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
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header border-0 pb-0">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center text-danger"
                    style={{ width: 36, height: 36, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                  >
                    <i className="bi bi-exclamation-triangle"></i>
                  </div>
                  <h5 className="modal-title fw-bold text-danger mb-0">Confirmar Eliminación</h5>
                </div>
                <button type="button" className="btn-close" onClick={() => setShowDeleteModal(false)}></button>
              </div>
              <div className="modal-body py-4">
                <p className="mb-2">
                  ¿Está seguro que desea revocar el acceso y eliminar al usuario <strong>{userToDelete.email}</strong>?
                </p>
                <p className="text-muted small mb-0">
                  Esta acción revocará de inmediato cualquier sesión activa del usuario.
                </p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowDeleteModal(false)}>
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
