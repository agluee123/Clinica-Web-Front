import React, { useEffect, useState } from 'react';
import { bitacoraService } from '../../api/bitacoraService';
import { BitacoraItem } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const BitacoraListPage: React.FC = () => {
  const [eventos, setEventos] = useState<BitacoraItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 20;

  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchBitacora = async (page = currentPage, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await bitacoraService.getAll(search, page, pageSize);
      setEventos(res.items);
      setCurrentPage(res.pageNumber);
      setTotalPages(res.totalPages);
      setTotalCount(res.totalCount);
    } catch {
      setAlert({ type: 'danger', text: 'Error al consultar los registros de auditoría.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBitacora(1, '');
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchBitacora(1, searchTerm);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Bitácora de Auditoría</h2>
          <p className="text-muted small mb-0">Registro y trazabilidad de eventos del sistema</p>
        </div>
        <button onClick={() => fetchBitacora(currentPage, searchTerm)} className="btn btn-sm btn-outline-secondary">
          <i className="bi bi-arrow-clockwise me-1"></i> Actualizar
        </button>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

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
                  placeholder="Buscar por Usuario, Acción o Detalle..."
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

      {/* Tabla de Auditoría */}
      <div className="card shadow-sm">
        {loading ? (
          <LoadingSpinner message="Consultando bitácora..." />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Fecha y Hora</th>
                    <th>Usuario Responsable</th>
                    <th>Acción</th>
                    <th>Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {eventos.length > 0 ? (
                    eventos.map((b) => (
                      <tr key={b.bitacoraId}>
                        <td className="text-nowrap">
                          <span className="fw-bold text-primary font-monospace small">
                            {new Date(b.fecha).toLocaleString()}
                          </span>
                        </td>
                        <td>
                          <span className="fw-semibold">{b.usuario}</span>
                        </td>
                        <td>
                          <span className="badge bg-secondary-subtle text-secondary border font-monospace">
                            {b.accion}
                          </span>
                        </td>
                        <td>
                          <small className="text-muted">{b.detalle || '-'}</small>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-5 text-muted">
                        No se registraron eventos con los criterios ingresados.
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
                onPageChange={(page) => fetchBitacora(page, searchTerm)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
