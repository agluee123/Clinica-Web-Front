import React, { useEffect, useState } from 'react';
import { obrasSocialesService } from '../../api/obrasSocialesService';
import { ObraSocialItem } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const ObrasSocialesListPage: React.FC = () => {
  const [obras, setObras] = useState<ObraSocialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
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

  const handleSearch = (e: React.FormEvent) => {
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
          setAlert({ type: 'success', text: 'Obra social actualizada.' });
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
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Obras Sociales</h2>
          <p className="text-muted small mb-0">Gestión de convenios y coberturas médicas de pacientes</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-shield-plus"></i> Nueva Obra Social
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
                  placeholder="Buscar por Nombre o Código..."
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
          <LoadingSpinner message="Cargando obras sociales..." />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Nombre</th>
                    <th>Código / Sigla</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {obras.length > 0 ? (
                    obras.map((os) => (
                      <tr key={os.obraSocialId}>
                        <td>
                          <span className="fw-semibold">{os.nombre}</span>
                        </td>
                        <td>
                          {os.codigo ? (
                            <span className="badge bg-secondary-subtle text-secondary font-monospace border">
                              {os.codigo}
                            </span>
                          ) : (
                            <span className="text-muted small">-</span>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button onClick={() => handleOpenEdit(os)} className="btn btn-outline-primary" title="Editar">
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              onClick={() => {
                                setItemToDelete(os);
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
                      <td colSpan={3} className="text-center py-5 text-muted">
                        No se encontraron obras sociales.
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
            <div className="modal-content">
              <form onSubmit={handleSaveSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">
                    {modalMode === 'create' ? 'Nueva Obra Social' : 'Editar Obra Social'}
                  </h5>
                  <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nombre de la Obra Social *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej: OSDE, Swiss Medical, PAMI..."
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Código o Sigla</label>
                    <input
                      type="text"
                      className="form-control"
                      value={codigo}
                      onChange={(e) => setCodigo(e.target.value)}
                      placeholder="Ej: OSD-210"
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-primary">
                    {submitting ? 'Guardando...' : 'Guardar'}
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
            <div className="modal-content">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i> Confirmar Eliminación
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowDeleteModal(false)}></button>
              </div>
              <div className="modal-body py-4">
                ¿Está seguro que desea eliminar la obra social <strong>{itemToDelete.nombre}</strong>?
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button type="button" className="btn btn-danger" onClick={handleConfirmDelete}>
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
