import React, { useEffect, useState, useTransition, memo } from 'react';
import { bitacoraService } from '../../api/bitacoraService';
import { BitacoraItem } from '../../types';
import { Paginator } from '../../components/Common/Paginator';
import { TableSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

const getAccionBadgeClass = (accion: string) => {
  const a = accion.toLowerCase();
  if (a.includes('crear') || a.includes('alta') || a.includes('registro') || a.includes('insert')) {
    return 'badge-soft-emerald';
  }
  if (a.includes('modif') || a.includes('edit') || a.includes('update') || a.includes('cambio')) {
    return 'badge-soft-amber';
  }
  if (a.includes('elim') || a.includes('baja') || a.includes('delete') || a.includes('canc')) {
    return 'badge-soft-rose';
  }
  if (a.includes('login') || a.includes('auth') || a.includes('sesion') || a.includes('acceso')) {
    return 'badge-soft-indigo';
  }
  return 'badge-soft-secondary';
};

interface BitacoraRowProps {
  b: BitacoraItem;
}

const BitacoraRow = memo(({ b }: BitacoraRowProps) => {
  const d = new Date(b.fecha);
  const formattedDate = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const formattedTime = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <tr className="align-middle">
      <td className="ps-3 text-nowrap">
        <div className="d-flex align-items-center gap-2">
          <i className="bi bi-clock-history text-muted"></i>
          <div>
            <span className="fw-semibold text-body d-block font-monospace" style={{ fontSize: '0.85rem' }}>
              {formattedDate}
            </span>
            <span className="text-muted small font-monospace">{formattedTime}</span>
          </div>
        </div>
      </td>
      <td>
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center text-primary"
            style={{ width: 28, height: 28, backgroundColor: 'rgba(79, 70, 229, 0.1)', fontSize: '0.75rem' }}
          >
            <i className="bi bi-person"></i>
          </div>
          <span className="fw-medium text-body">{b.usuario}</span>
        </div>
      </td>
      <td>
        <span className={`badge ${getAccionBadgeClass(b.accion)} font-monospace px-2 py-1`}>
          {b.accion}
        </span>
      </td>
      <td className="pe-3">
        <span className="text-muted small font-monospace d-block" style={{ wordBreak: 'break-word', maxWidth: 480 }}>
          {b.detalle || '-'}
        </span>
      </td>
    </tr>
  );
});

BitacoraRow.displayName = 'BitacoraRow';

export const BitacoraListPage: React.FC = () => {
  const [eventos, setEventos] = useState<BitacoraItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPending, startTransition] = useTransition();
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
    fetchBitacora(1, searchTerm);
  };

  return (
    <div className="pb-4">
      {/* Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge badge-soft-indigo">Trazabilidad & Seguridad</span>
            {totalCount > 0 && <span className="text-muted small">({totalCount} registros de auditoría)</span>}
          </div>
          <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.02em' }}>Bitácora de Auditoría</h2>
          <p className="text-muted small mb-0">Historial inmutable de eventos, modificaciones y operaciones clínicas</p>
        </div>
        <button
          onClick={() => fetchBitacora(currentPage, searchTerm)}
          className="btn btn-outline-secondary d-flex align-items-center gap-2 shadow-sm"
        >
          <i className="bi bi-arrow-clockwise"></i> Actualizar
        </button>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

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
                  placeholder="Buscar por usuario, tipo de acción o detalle..."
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
                    fetchBitacora(1, '');
                  }}
                >
                  Limpiar búsqueda
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Tabla de Auditoría */}
      <div className="card shadow-sm border-0">
        {loading ? (
          <div className="p-3">
            <TableSkeleton rows={8} columns={4} />
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-uppercase small text-muted">
                  <tr>
                    <th className="ps-3" style={{ fontWeight: 600, fontSize: '0.75rem' }}>Fecha y Hora</th>
                    <th style={{ fontWeight: 600, fontSize: '0.75rem' }}>Usuario Responsable</th>
                    <th style={{ fontWeight: 600, fontSize: '0.75rem' }}>Acción Ejecutada</th>
                    <th className="pe-3" style={{ fontWeight: 600, fontSize: '0.75rem' }}>Detalle de la Operación</th>
                  </tr>
                </thead>
                <tbody>
                  {eventos.length > 0 ? (
                    eventos.map((b) => <BitacoraRow key={b.bitacoraId} b={b} />)
                  ) : (
                    <tr>
                      <td colSpan={4} className="text-center py-5">
                        <div className="text-muted">
                          <i className="bi bi-journal-x fs-1 d-block mb-2 text-secondary opacity-50"></i>
                          <p className="fw-semibold mb-1">No se registraron eventos de auditoría</p>
                          <small>Intente con otro filtro o actualice la lista.</small>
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
                onPageChange={(page) => fetchBitacora(page, searchTerm)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
