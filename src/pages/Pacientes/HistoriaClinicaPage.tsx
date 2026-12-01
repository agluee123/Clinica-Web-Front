import React, { useEffect, useState, memo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { pacientesService } from '../../api/pacientesService';
import { PacienteItem, ConsultaMedicaItem } from '../../types';
import { PageSkeleton } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

interface ConsultaCardProps {
  consulta: ConsultaMedicaItem;
  orderNumber: number;
}

const ConsultaCard = memo(({ consulta, orderNumber }: ConsultaCardProps) => {
  const rawDate = consulta.fechaConsulta || consulta.fechaHora;
  const d = rawDate ? new Date(rawDate) : null;
  const isValidDate = d && !isNaN(d.getTime());
  const formattedDate = isValidDate
    ? d.toLocaleDateString('es-AR', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Fecha no registrada';
  const formattedTime = isValidDate
    ? d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
    : '--:--';

  return (
    <div className="card shadow-sm mb-3 overflow-hidden">
      <div className="card-header bg-transparent py-3 px-4 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-2">
          <span className="badge badge-soft-indigo px-3 py-2 font-monospace">
            <i className="bi bi-calendar-event me-1"></i> {formattedDate} &bull; {formattedTime}
          </span>
          {consulta.medicoNombre && (
            <span className="badge badge-soft-emerald px-2 py-1">
              <i className="bi bi-person-badge me-1"></i> Dr(a). {consulta.medicoNombre}
            </span>
          )}
        </div>
        <span className="text-muted small fw-semibold">Consulta #{orderNumber}</span>
      </div>

      <div className="card-body p-4">
        {/* Motivo */}
        <div className="mb-3">
          <span className="text-muted small text-uppercase fw-semibold d-block mb-1">Motivo de Consulta</span>
          <p className="fw-medium text-body mb-0">{consulta.motivoConsulta}</p>
        </div>

        {/* Síntomas y examen */}
        {consulta.sintomas && (
          <div className="mb-3">
            <span className="text-muted small text-uppercase fw-semibold d-block mb-1">Síntomas / Examen Físico</span>
            <p className="text-secondary mb-0" style={{ whiteSpace: 'pre-wrap' }}>{consulta.sintomas}</p>
          </div>
        )}

        {/* Diagnóstico General */}
        {consulta.diagnosticoGeneral && (
          <div className="mb-3">
            <span className="text-muted small text-uppercase fw-semibold d-block mb-1">Diagnóstico General</span>
            <div className="p-2 rounded bg-light border-start border-3 border-primary">
              <p className="fw-semibold text-primary mb-0">{consulta.diagnosticoGeneral}</p>
            </div>
          </div>
        )}

        {/* Diagnósticos Codificados (CIE-10) */}
        {consulta.diagnosticos && consulta.diagnosticos.length > 0 && (
          <div className="mb-3">
            <span className="text-muted small text-uppercase fw-semibold d-block mb-2">Diagnósticos Codificados (CIE-10)</span>
            <div className="d-flex flex-wrap gap-2">
              {consulta.diagnosticos.map((diag) => (
                <span key={diag.diagnosticoId} className="badge badge-soft-amber px-2 py-1 border">
                  {diag.codigo && <strong className="font-monospace me-1">[{diag.codigo}]</strong>}
                  {diag.descripcion}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Indicaciones y Tratamiento */}
        {consulta.tratamiento && (
          <div className="mb-3">
            <span className="text-muted small text-uppercase fw-semibold d-block mb-1">Plan de Tratamiento / Indicaciones</span>
            <p className="text-secondary mb-0" style={{ whiteSpace: 'pre-wrap' }}>{consulta.tratamiento}</p>
          </div>
        )}

        {/* Recetas y Medicamentos */}
        {consulta.recetas && consulta.recetas.length > 0 && (
          <div
            className="mt-4 p-3 rounded-3"
            style={{ backgroundColor: 'rgba(40, 123, 101, 0.05)', border: '1px solid var(--border-color)' }}
          >
            <div className="d-flex align-items-center gap-2 mb-2">
              <i className="bi bi-prescription2 text-primary fs-5"></i>
              <h6 className="fw-bold text-primary mb-0">Prescripción Médica</h6>
            </div>
            <div className="table-responsive">
              <table className="table table-sm table-borderless align-middle mb-0">
                <thead>
                  <tr className="text-muted small border-bottom">
                    <th>Medicamento</th>
                    <th>Dosis</th>
                    <th>Frecuencia</th>
                    <th>Duración</th>
                  </tr>
                </thead>
                <tbody>
                  {consulta.recetas.map((r) => (
                    <tr key={r.recetaId}>
                      <td className="fw-semibold text-body">{r.medicamento}</td>
                      <td>{r.dosis || '-'}</td>
                      <td>{r.frecuencia || '-'}</td>
                      <td>{r.duracion || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {consulta.observaciones && (
          <div className="mt-3">
            <span className="text-muted small text-uppercase fw-semibold d-block mb-1">Observaciones Confidenciales</span>
            <small className="text-muted italic">{consulta.observaciones}</small>
          </div>
        )}
      </div>
    </div>
  );
});

ConsultaCard.displayName = 'ConsultaCard';

export const HistoriaClinicaPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [paciente, setPaciente] = useState<PacienteItem | null>(null);
  const [consultas, setConsultas] = useState<ConsultaMedicaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const fetchHC = async () => {
      try {
        setLoading(true);
        const data = await pacientesService.getHistoriaClinica(parseInt(id));
        if (active) {
          setPaciente(data.paciente);
          setConsultas(data.consultas || []);
        }
      } catch {
        if (active) setError('No se pudo cargar la historia clínica del paciente.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchHC();
    return () => {
      active = false;
    };
  }, [id]);

  // Early return with PageSkeleton (Rule 7.9)
  if (loading) {
    return <PageSkeleton />;
  }

  if (error || !paciente) {
    return (
      <div className="py-4">
        <AlertMessage type="danger" message={error || 'Paciente no encontrado.'} />
        <Link to="/pacientes" className="btn btn-outline-primary btn-sm">
          <i className="bi bi-arrow-left me-1"></i> Volver al Padrón de Pacientes
        </Link>
      </div>
    );
  }

  const displayNombre =
    paciente.nombreCompleto?.trim() ||
    [paciente.apellido, paciente.nombre].filter(Boolean).join(' ').trim() ||
    'Paciente';

  const initials =
    displayNombre
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'P';

  return (
    <div className="pb-4">
      {/* Navegación y Acciones */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <nav aria-label="breadcrumb" className="d-print-none">
            <ol className="breadcrumb mb-1 small">
              <li className="breadcrumb-item">
                <Link to="/pacientes" className="text-decoration-none">Pacientes</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Historia Clínica
              </li>
            </ol>
          </nav>
          <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.02em' }}>
            Expediente Clínico Digital
          </h2>
          <p className="text-muted small mb-0">Evolución médica completa, diagnósticos y recetas prescriptas</p>
        </div>
        <div className="d-flex align-items-center gap-2 d-print-none">
          <button
            onClick={() => window.print()}
            className="btn btn-outline-secondary d-flex align-items-center gap-2 shadow-sm"
          >
            <i className="bi bi-printer"></i> Imprimir Historial
          </button>
          <Link to="/pacientes" className="btn btn-outline-primary d-flex align-items-center gap-2 shadow-sm">
            <i className="bi bi-arrow-left"></i> Volver
          </Link>
        </div>
      </div>

      {/* Tarjeta Resumen del Paciente */}
      <div className="card shadow-sm mb-4 overflow-hidden">
        <div className="card-body p-4">
          <div className="row g-4 align-items-center">
            <div className="col-auto">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center text-white fw-bold"
                style={{
                  width: 56,
                  height: 56,
                  backgroundColor: '#287B65',
                  fontSize: '1.25rem',
                }}
              >
                {initials}
              </div>
            </div>
            <div className="col">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                <h3 className="fw-bold text-body mb-0">{displayNombre}</h3>
                <span className="badge badge-soft-indigo font-monospace">
                  HC: {paciente.numeroHistoriaClinica || `#${paciente.pacienteId}`}
                </span>
                <span className="badge badge-soft-cyan">
                  {paciente.obraSocialNombre || 'Particular (Sin obra social)'}
                </span>
              </div>
              <div className="d-flex flex-wrap gap-3 text-muted small mt-2">
                <span>
                  <i className="bi bi-card-text me-1"></i>
                  {paciente.tipoDocumento} <strong>{paciente.numeroDocumento}</strong>
                </span>
                {paciente.fechaNacimiento && (
                  <span>
                    <i className="bi bi-cake2 me-1"></i>
                    {new Date(paciente.fechaNacimiento).toLocaleDateString()}
                    {paciente.edad !== undefined && ` (${paciente.edad} años)`}
                  </span>
                )}
                {paciente.telefono && (
                  <span>
                    <i className="bi bi-telephone me-1"></i> {paciente.telefono}
                  </span>
                )}
                {paciente.email && (
                  <span>
                    <i className="bi bi-envelope me-1"></i> {paciente.email}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Evoluciones y Consultas */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center gap-2">
          <span className="badge badge-soft-rose">
            <i className="bi bi-clipboard2-pulse me-1"></i> Historial
          </span>
          <h5 className="fw-bold mb-0">Evoluciones Médicas ({consultas.length})</h5>
        </div>
      </div>

      {consultas.length > 0 ? (
        consultas.map((c, index) => (
          <ConsultaCard
            key={c.consultaMedicaId}
            consulta={c}
            orderNumber={consultas.length - index}
          />
        ))
      ) : (
        <div className="card shadow-sm border-0 py-5 text-center">
          <div className="text-muted">
            <i className="bi bi-folder-x fs-1 d-block mb-2 text-secondary opacity-50"></i>
            <h5 className="fw-semibold mb-1">Sin evoluciones previas</h5>
            <p className="small mb-0">El paciente aún no registra consultas médicas completadas en el sistema.</p>
          </div>
        </div>
      )}
    </div>
  );
};
