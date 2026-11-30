import React, { useEffect, useState, useTransition, memo } from 'react';
import { obrasSocialesService } from '../../api/obrasSocialesService';
import { ObraSocialItem } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

interface ObraSocialRowProps {
  os: ObraSocialItem;
  onEdit: (os: ObraSocialItem) => void;
  onDelete: (os: ObraSocialItem) => void;
}

const ObraSocialRow = memo(({ os, onEdit, onDelete }: ObraSocialRowProps) => {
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
            <i className="bi bi-shield-check"></i>
          </div>
          <div>
            <span className="fw-semibold text-body d-block">{os.nombre}</span>
            <span className="text-muted small">ID: #{os.obraSocialId}</span>
          </div>
        </div>
      </td>
      <td>
        {os.codigo ? (
          <span className="badge badge-soft-indigo font-monospace px-2 py-1">
            {os.codigo}
          </span>
        ) : (
          <span className="text-muted small italic">Sin código asignado</span>
        )}
      </td>
      <td className="text-end pe-3">
        <div className="btn-group btn-group-sm">
          <button
            onClick={() => onEdit(os)}
            className="btn btn-outline-primary"
            title="Editar obra social"
          >
            <i className="bi bi-pencil me-1"></i> Editar
          </button>
          <button
            onClick={() => onDelete(os)}
            className="btn btn-outline-danger"
            title="Eliminar obra social"
          >
            <i className="bi bi-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  );
});

ObraSocialRow.displayName = 'ObraSocialRow';

export const ObrasSocialesListPage: React.FC = () => {
  const [obras, setObras] = useState<ObraSocialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPending, startTransition] = useTransition();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Modal Crear / Editar
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Modal Borrado
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<ObraSocialItem | null>(null);

  const fetchObras = async (page = currentPage, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await obrasSocialesService.getAll(search, page, pageSize);
      setObras(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch {
      setAlert({ type: 'danger', text: 'Error al cargar las obras sociales.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchObras(1, '');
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
    fetchObras(1, searchTerm);
  };

  const handleOpenCreate = () => {
    setModalMode('create');
    setSelectedId(null);
    setNombre('');
    setCodigo('');
    setShowModal(true);
  };

  const handleOpenEdit = (os: ObraSocialItem) => {
    setModalMode('edit');
    setSelectedId(os.obraSocialId);
    setNombre(os.nombre);
    setCodigo(os.codigo || '');
    setShowModal(true);
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        const res = await obrasSocialesService.create({ nombre, codigo });
        if (res.success || (res as any).obraSocialId) {
          setAlert({ type: 'success', text: 'Obra social registrada con éxito.' });
          setShowModal(false);
          fetchObras(currentPage, searchTerm);
        } else {
          setAlert({ type: 'danger', text: res.message || 'Error al guardar.' });
        }
      } else if (selectedId) {
        const res = await obrasSocialesService.update(selectedId, { obraSocialId: selectedId, nombre, codigo });
        if (res.success) {
          setAlert({ type: 'success', text: 'Obra social actualizada con éxito.' });
          setShowModal(false);
          fetchObras(currentPage, searchTerm);
        } else {
          setAlert({ type: 'danger', text: res.message || 'Error al actualizar.' });
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al conectar con el servidor.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      const res = await obrasSocialesService.delete(itemToDelete.obraSocialId);
      if (res.success) {
        setAlert({ type: 'success', text: 'Obra social eliminada correctamente.' });
        setShowDeleteModal(false);
        setItemToDelete(null);
        fetchObras(currentPage, searchTerm);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo eliminar la obra social.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Error al eliminar la obra social.';
      setAlert({ type: 'danger', text: msg });
    }
  };

  return (
    <div className="pb-4">
      {/* Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge badge-soft-indigo">Convenios Médicos</span>
            {totalCount > 0 && <span className="text-muted small">({totalCount} registrados)</span>}
          </div>
          <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.02em' }}>Obras Sociales y Prepagas</h2>
          <p className="text-muted small mb-0">Gestión de convenios, coberturas médicas y aranceles</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-shield-plus"></i> Nueva Obra Social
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
                  placeholder="Buscar por nombre o código / sigla..."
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
                    fetchObras(1, '');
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
            <TableSkeleton rows={5} columns={3} />
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-uppercase small text-muted">
                  <tr>
                    <th className="ps-3" style={{ fontWeight: 600, fontSize: '0.75rem' }}>Obra Social / Prepaga</th>
                    <th style={{ fontWeight: 600, fontSize: '0.75rem' }}>Código / Sigla</th>
                    <th className="text-end pe-3" style={{ fontWeight: 600, fontSize: '0.75rem' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {obras.length > 0 ? (
                    obras.map((os) => (
                      <ObraSocialRow
                        key={os.obraSocialId}
                        os={os}
                        onEdit={handleOpenEdit}
                        onDelete={(item) => {
                          setItemToDelete(item);
                          setShowDeleteModal(true);
                        }}
                      />
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="text-center py-5">
                        <div className="text-muted">
                          <i className="bi bi-shield-x fs-1 d-block mb-2 text-secondary opacity-50"></i>
                          <p className="fw-semibold mb-1">No se encontraron obras sociales</p>
                          <small>Intente con otro término o registre una nueva entidad.</small>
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
                onPageChange={(page) => fetchObras(page, searchTerm)}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal Crear/Editar */}
      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <form onSubmit={handleSaveSubmit}>
                <div className="modal-header border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center text-primary"
                      style={{ width: 36, height: 36, backgroundColor: 'rgba(79, 70, 229, 0.1)' }}
                    >
                      <i className="bi bi-shield-plus"></i>
                    </div>
                    <h5 className="modal-title fw-bold mb-0">
                      {modalMode === 'create' ? 'Nueva Obra Social' : 'Editar Obra Social'}
                    </h5>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">
                      Nombre de la Obra Social / Prepaga <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej: OSDE, Swiss Medical, Galeno, PAMI..."
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold text-secondary">
                      Código o Sigla identificatoria
                    </label>
                    <input
                      type="text"
                      className="form-control font-monospace"
                      value={codigo}
                      onChange={(e) => setCodigo(e.target.value)}
                      placeholder="Ej: OSD-210, SM-400..."
                    />
                    <small className="text-muted">Utilizado para facturación y autorizaciones de turnos.</small>
                  </div>
                </div>
                <div className="modal-footer border-top bg-light">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary d-flex align-items-center gap-2">
                    {submitting && <div className="spinner-border spinner-border-sm" role="status"></div>}
                    {modalMode === 'create' ? 'Registrar Obra Social' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Borrado */}
      {showDeleteModal && itemToDelete && (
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
                  ¿Está seguro que desea eliminar la obra social <strong>{itemToDelete.nombre}</strong>?
                </p>
                <p className="text-muted small mb-0">
                  Esta acción puede fallar si la obra social ya tiene pacientes o turnos asociados con historial.
                </p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
                  Eliminar Obra Social
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
