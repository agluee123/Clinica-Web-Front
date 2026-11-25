import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { consultasService } from '../../api/consultasService';
import { turnosService } from '../../api/turnosService';
import { TurnoItem } from '../../types';
import { LoadingSpinner } from '../../components/Common/LoadingSpinner';
import { AlertMessage } from '../../components/Common/AlertMessage';

interface DiagnosticoInput {
  codigo?: string;
  descripcion: string;
}

interface RecetaInput {
  medicamento: string;
  dosis?: string;
  frecuencia?: string;
  duracion?: string;
}

export const AtencionConsultaPage: React.FC = () => {
  const { turnoId } = useParams<{ turnoId: string }>();
  const navigate = useNavigate();

  const [turno, setTurno] = useState<TurnoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Campos de Consulta
  const [motivoConsulta, setMotivoConsulta] = useState('');
  const [sintomas, setSintomas] = useState('');
  const [diagnosticoGeneral, setDiagnosticoGeneral] = useState('');
  const [tratamiento, setTratamiento] = useState('');
  const [observaciones, setObservaciones] = useState('');

  // Listas dinámicas
  const [diagnosticos, setDiagnosticos] = useState<DiagnosticoInput[]>([]);
  const [nuevoDiagCodigo, setNuevoDiagCodigo] = useState('');
  const [nuevoDiagDesc, setNuevoDiagDesc] = useState('');

  const [recetas, setRecetas] = useState<RecetaInput[]>([]);
  const [nuevoMed, setNuevoMed] = useState('');
  const [nuevaDosis, setNuevaDosis] = useState('');
  const [nuevaFrecuencia, setNuevaFrecuencia] = useState('');
  const [nuevaDuracion, setNuevaDuracion] = useState('');

  useEffect(() => {
    if (!turnoId) return;
    const fetchDatos = async () => {
      try {
        setLoading(true);
        const t = await turnosService.getById(parseInt(turnoId));
        setTurno(t);
        setMotivoConsulta(t.motivoConsulta || '');

        // Si ya tenía consulta previa, cargarla
        try {
          const c = await consultasService.getByTurnoId(parseInt(turnoId));
          if (c) {
            setMotivoConsulta(c.motivoConsulta || t.motivoConsulta || '');
            setSintomas(c.sintomas || '');
            setDiagnosticoGeneral(c.diagnosticoGeneral || '');
            setTratamiento(c.tratamiento || '');
            setObservaciones(c.observaciones || '');
            setDiagnosticos(c.diagnosticos || []);
            setRecetas(c.recetas || []);
          }
        } catch {
          // No tenía consulta previa todavía
        }
      } catch {
        setAlert({ type: 'danger', text: 'Error al cargar los datos del turno.' });
      } finally {
        setLoading(false);
      }
    };
    fetchDatos();
  }, [turnoId]);

  const handleAddDiagnostico = () => {
    if (!nuevoDiagDesc.trim()) return;
    setDiagnosticos([
      ...diagnosticos,
      { codigo: nuevoDiagCodigo.trim() || undefined, descripcion: nuevoDiagDesc.trim() },
    ]);
    setNuevoDiagCodigo('');
    setNuevoDiagDesc('');
  };

  const handleRemoveDiagnostico = (index: number) => {
    setDiagnosticos(diagnosticos.filter((_, i) => i !== index));
  };

  const handleAddReceta = () => {
    if (!nuevoMed.trim()) return;
    setRecetas([
      ...recetas,
      {
        medicamento: nuevoMed.trim(),
        dosis: nuevaDosis.trim() || undefined,
        frecuencia: nuevaFrecuencia.trim() || undefined,
        duracion: nuevaDuracion.trim() || undefined,
      },
    ]);
    setNuevoMed('');
    setNuevaDosis('');
    setNuevaFrecuencia('');
    setNuevaDuracion('');
  };

  const handleRemoveReceta = (index: number) => {
    setRecetas(recetas.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnoId) return;

    if (!motivoConsulta.trim()) {
      setAlert({ type: 'danger', text: 'El motivo de consulta es obligatorio.' });
      return;
    }

    try {
      setSaving(true);
      const res = await consultasService.guardar({
        turnoId: parseInt(turnoId),
        motivoConsulta,
        sintomas,
        diagnosticoGeneral,
        tratamiento,
        observaciones,
        diagnosticos,
        recetas,
      });

      if (res.success || (res as any).consultaId) {
        setAlert({ type: 'success', text: 'Consulta y evolución médica guardada exitosamente.' });
        setTimeout(() => {
          navigate('/calendario');
        }, 1200);
      } else {
        setAlert({ type: 'danger', text: res.message || 'Error al guardar la consulta.' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.title || 'Ocurrió un error al intentar guardar la consulta médica.';
      setAlert({ type: 'danger', text: msg });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Cargando ficha de atención..." />;
  if (!turno) {
    return (
      <div>
        <AlertMessage type="danger" message="Turno no encontrado." />
        <Link to="/calendario" className="btn btn-outline-primary btn-sm">
          &larr; Volver al Calendario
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
                <Link to="/calendario">Calendario</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Atención Médica
              </li>
            </ol>
          </nav>
          <h2 className="fw-bold mb-0">Atención de Consulta Médica</h2>
        </div>
        <Link to="/calendario" className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1">
          <i className="bi bi-x-lg"></i> Cancelar
        </Link>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Resumen del Turno y Paciente */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <span className="text-muted small d-block">Paciente</span>
              <h5 className="fw-bold text-primary mb-0">{turno.pacienteNombre || 'Sin asignar'}</h5>
              {turno.pacienteDocumento && <small className="text-muted">DNI: {turno.pacienteDocumento}</small>}
            </div>
            <div className="col-12 col-md-4">
              <span className="text-muted small d-block">Médico a Cargo</span>
              <span className="fw-semibold">{turno.medicoNombre}</span>
              <small className="text-muted d-block">{turno.especialidadNombre}</small>
            </div>
            <div className="col-12 col-md-4">
              <span className="text-muted small d-block">Fecha y Hora de Turno</span>
              <span className="fw-semibold">
                {new Date(turno.fechaHoraInicio).toLocaleDateString()} - {new Date(turno.fechaHoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              {turno.pacienteId && (
                <div className="mt-1">
                  <Link
                    to={`/pacientes/${turno.pacienteId}/historia-clinica`}
                    target="_blank"
                    className="btn btn-sm btn-link p-0 text-decoration-none"
                  >
                    <i className="bi bi-box-arrow-up-right me-1"></i> Ver Historia Clínica previa
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Formulario de Consulta Médica */}
      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-transparent py-3">
                <h5 className="mb-0 fw-bold">
                  <i className="bi bi-pencil-square text-primary me-2"></i> Evolución y Diagnóstico
                </h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Motivo de Consulta *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Ej: Dolor de garganta y fiebre de 48 hs..."
                    value={motivoConsulta}
                    onChange={(e) => setMotivoConsulta(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Síntomas / Anamnesis / Examen Físico</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Describa el examen físico, signos vitales, sintomatología..."
                    value={sintomas}
                    onChange={(e) => setSintomas(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Diagnóstico General</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Conclusión diagnóstica general..."
                    value={diagnosticoGeneral}
                    onChange={(e) => setDiagnosticoGeneral(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Indicaciones / Tratamiento</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Reposo, dieta, pautas de alarma o derivaciones..."
                    value={tratamiento}
                    onChange={(e) => setTratamiento(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-0">
                  <label className="form-label fw-semibold">Observaciones Internas</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Notas o comentarios complementarios..."
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            {/* Diagnósticos Codificados */}
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-transparent py-3">
                <h6 className="mb-0 fw-bold">
                  <i className="bi bi-tag text-warning me-1"></i> Diagnósticos Codificados
                </h6>
              </div>
              <div className="card-body">
                <div className="row g-2 mb-3">
                  <div className="col-4">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Código (ej. J00)"
                      value={nuevoDiagCodigo}
                      onChange={(e) => setNuevoDiagCodigo(e.target.value)}
                    />
                  </div>
                  <div className="col-8">
                    <div className="input-group input-group-sm">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Descripción"
                        value={nuevoDiagDesc}
                        onChange={(e) => setNuevoDiagDesc(e.target.value)}
                      />
                      <button type="button" onClick={handleAddDiagnostico} className="btn btn-outline-primary">
                        <i className="bi bi-plus"></i>
                      </button>
                    </div>
                  </div>
                </div>

                {diagnosticos.length > 0 ? (
                  <ul className="list-group list-group-sm">
                    {diagnosticos.map((d, index) => (
                      <li key={index} className="list-group-item d-flex justify-content-between align-items-center py-2">
                        <div>
                          {d.codigo && <span className="badge bg-secondary me-1">{d.codigo}</span>}
                          <small>{d.descripcion}</small>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveDiagnostico(index)}
                          className="btn btn-sm btn-link text-danger p-0 ms-2"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <small className="text-muted d-block text-center py-2">No se agregaron códigos aún.</small>
                )}
              </div>
            </div>

            {/* Recetas y Medicamentos */}
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-transparent py-3">
                <h6 className="mb-0 fw-bold">
                  <i className="bi bi-prescription2 text-success me-1"></i> Prescripción de Medicamentos
                </h6>
              </div>
              <div className="card-body">
                <div className="mb-2">
                  <input
                    type="text"
                    className="form-control form-control-sm mb-1"
                    placeholder="Medicamento (ej. Amoxicilina 500mg)"
                    value={nuevoMed}
                    onChange={(e) => setNuevoMed(e.target.value)}
                  />
                  <div className="row g-1">
                    <div className="col-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Dosis (ej. 1 comp.)"
                        value={nuevaDosis}
                        onChange={(e) => setNuevaDosis(e.target.value)}
                      />
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Frecuencia (ej. c/8hs)"
                        value={nuevaFrecuencia}
                        onChange={(e) => setNuevaFrecuencia(e.target.value)}
                      />
                    </div>
                    <div className="col-12 mt-1">
                      <div className="input-group input-group-sm">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Duración (ej. por 7 días)"
                          value={nuevaDuracion}
                          onChange={(e) => setNuevaDuracion(e.target.value)}
                        />
                        <button type="button" onClick={handleAddReceta} className="btn btn-outline-success">
                          <i className="bi bi-plus-lg"></i> Agregar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {recetas.length > 0 ? (
                  <ul className="list-group list-group-sm mt-3">
                    {recetas.map((r, index) => (
                      <li key={index} className="list-group-item d-flex justify-content-between align-items-center py-2">
                        <div>
                          <strong className="small d-block">{r.medicamento}</strong>
                          <small className="text-muted">
                            {[r.dosis, r.frecuencia, r.duracion].filter(Boolean).join(' - ')}
                          </small>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveReceta(index)}
                          className="btn btn-sm btn-link text-danger p-0 ms-2"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <small className="text-muted d-block text-center py-2">Sin recetas agregadas.</small>
                )}
              </div>
            </div>

            {/* Botón Finalizar */}
            <div className="d-grid gap-2">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow"
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm"></span> Guardando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle-fill"></i> Guardar y Finalizar Atención
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
