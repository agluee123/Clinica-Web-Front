import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { pacientesService } from '../../api/pacientesService';
import { PacienteItem, ConsultaMedicaItem } from '../../types';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

export const HistoriaClinicaPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [paciente, setPaciente] = useState<PacienteItem | null>(null);
  const [consultas, setConsultas] = useState<ConsultaMedicaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchHC = async () => {
      try {
        setLoading(true);
        const data = await pacientesService.getHistoriaClinica(parseInt(id));
        setPaciente(data.paciente);
        setConsultas(data.consultas || []);
      } catch {
        setError('No se pudo cargar la historia clínica del paciente.');
      } finally {
        setLoading(false);
      }
    };
    fetchHC();
  }, [id]);

  if (loading) return <LoadingSpinner message="Cargando historia clínica..." />;
  if (error || !paciente) {
    return (
      <div>
        <AlertMessage type="danger" message={error || 'Paciente no encontrado.'} />
        <Link to="/pacientes" className="btn btn-outline-primary btn-sm">
          &larr; Volver a Pacientes
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-1 small">
              <li className="breadcrumb-item">
                <Link to="/pacientes">Pacientes</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Historia Clínica
              </li>
            </ol>
          </nav>
          <h2 className="fw-bold mb-0">Historia Clínica</h2>
        </div>
        <Link to="/pacientes" className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1">
          <i className="bi bi-arrow-left"></i> Volver
        </Link>
      </div>

      {/* Tarjeta de Datos del Paciente */}
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-transparent d-flex justify-content-between align-items-center py-3">
          <span className="fw-bold">
            <i className="bi bi-person-vcard text-primary me-2"></i> Datos del Paciente
          </span>
          <span className="badge bg-primary fs-6 font-monospace">
            HC: {paciente.numeroHistoriaClinica || `#${paciente.pacienteId}`}
          </span>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label className="text-muted small d-block">Nombre Completo</label>
              <span className="fw-semibold fs-5">{paciente.nombreCompleto}</span>
            </div>
            <div className="col-12 col-md-4">
              <label className="text-muted small d-block">Documento</label>
              <span className="fw-semibold">{paciente.tipoDocumento} {paciente.numeroDocumento}</span>
            </div>
            <div className="col-12 col-md-4">
              <label className="text-muted small d-block">Fecha de Nacimiento</label>
              <span>
                {paciente.fechaNacimiento ? new Date(paciente.fechaNacimiento).toLocaleDateString() : '-'}
                {paciente.edad !== undefined && ` (${paciente.edad} años)`}
              </span>
            </div>

            <div className="col-12 col-md-4">
              <label className="text-muted small d-block">Teléfono</label>
              <span>{paciente.telefono || '-'}</span>
            </div>
            <div className="col-12 col-md-4">
              <label className="text-muted small d-block">Email</label>
              <span>{paciente.email || '-'}</span>
            </div>
            <div className="col-12 col-md-4">
              <label className="text-muted small d-block">Obra Social</label>
              <span className="badge bg-info-subtle text-info border border-info-subtle">
                {paciente.obraSocialNombre || 'Particular'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Historial de Consultas Médicas */}
      <div className="card shadow-sm">
        <div className="card-header bg-transparent py-3">
          <h5 className="mb-0 fw-bold">
            <i className="bi bi-clipboard2-pulse text-danger me-2"></i> Evoluciones y Consultas Médicas
          </h5>
        </div>
        <div className="card-body p-0">
          {consultas.length > 0 ? (
            <div className="list-group list-group-flush">
              {consultas.map((c, index) => (
                <div key={c.consultaMedicaId} className="list-group-item p-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                      <i className="bi bi-calendar-event me-1"></i>
                      {new Date(c.fechaHora).toLocaleDateString()} - {new Date(c.fechaHora).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-muted small">Consulta #{consultas.length - index}</span>
                  </div>

                  <div className="mb-3">
                    <h6 className="fw-bold text-dark mb-1">Motivo de Consulta:</h6>
                    <p className="mb-0 text-secondary">{c.motivoConsulta}</p>
                  </div>

                  {c.sintomas && (
                    <div className="mb-3">
                      <h6 className="fw-bold text-dark mb-1">Síntomas / Examen Físico:</h6>
                      <p className="mb-0 text-secondary">{c.sintomas}</p>
                    </div>
                  )}

                  {c.diagnosticoGeneral && (
                    <div className="mb-3">
                      <h6 className="fw-bold text-dark mb-1">Diagnóstico General:</h6>
                      <p className="mb-0 text-secondary">{c.diagnosticoGeneral}</p>
                    </div>
                  )}

                  {c.tratamiento && (
                    <div className="mb-3">
                      <h6 className="fw-bold text-dark mb-1">Indicaciones / Tratamiento:</h6>
                      <p className="mb-0 text-secondary">{c.tratamiento}</p>
                    </div>
                  )}

                  {/* Diagnósticos Codificados */}
                  {c.diagnosticos && c.diagnosticos.length > 0 && (
                    <div className="mb-3">
                      <h6 className="fw-bold text-dark mb-2">Diagnósticos (CIE-10 / Codificados):</h6>
                      <div className="d-flex flex-wrap gap-2">
                        {c.diagnosticos.map((d) => (
                          <span key={d.diagnosticoId} className="badge bg-warning-subtle text-dark border">
                            {d.codigo && <strong>[{d.codigo}] </strong>}
                            {d.descripcion}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recetas */}
                  {c.recetas && c.recetas.length > 0 && (
                    <div className="mt-3 bg-light p-3 rounded-3">
                      <h6 className="fw-bold text-primary mb-2">
                        <i className="bi bi-prescription2 me-1"></i> Medicamentos Prescriptos:
                      </h6>
                      <ul className="mb-0 ps-3">
                        {c.recetas.map((r) => (
                          <li key={r.recetaId} className="mb-1">
                            <strong>{r.medicamento}</strong>
                            {r.dosis && <span> - Dosis: {r.dosis}</span>}
                            {r.frecuencia && <span> - Frecuencia: {r.frecuencia}</span>}
                            {r.duracion && <span> ({r.duracion})</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5 text-center text-muted">
              <i className="bi bi-folder-x fs-1 d-block mb-2 opacity-50"></i>
              El paciente no registra consultas médicas previas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
