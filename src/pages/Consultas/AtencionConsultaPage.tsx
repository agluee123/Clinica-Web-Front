import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { consultasService } from '../../api/consultasService';
import { turnosService } from '../../api/turnosService';
import { TurnoItem } from '../../types';
import { PageSkeleton } from '../../components/Common/LoadingSpinner';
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
    let active = true;

    const fetchDatos = async () => {
      try {
        setLoading(true);
        const t = await turnosService.getById(parseInt(turnoId));
        if (!active) return;
        setTurno(t);
        setMotivoConsulta(t.motivoConsulta || '');

        // Si ya tenía consulta previa guardada, cargarla
        try {
          const c = await consultasService.getByTurnoId(parseInt(turnoId));
          if (c && active) {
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
        if (active) setAlert({ type: 'danger', text: 'Error al cargar los datos del turno médico.' });
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDatos();
    return () => {
      active = false;
    };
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
        setAlert({ type: 'success', text: 'Consulta y evolución médica guardadas exitosamente.' });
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

  // Rule 7.9: Early return for loading
  if (loading) {
    return <PageSkeleton />;
  }

  if (!turno) {
    return (
      <div className="py-4">
        <AlertMessage type="danger" message="Turno no encontrado." />
        <Link to="/calendario" className="btn btn-outline-primary btn-sm">
          <i className="bi bi-arrow-left me-1"></i> Volver a la Agenda Médica
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-5">
      {/* Navegación y Encabezado */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-1 small">
              <li className="breadcrumb-item">
                <Link to="/calendario" className="text-decoration-none">Agenda & Calendario</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Atención Médica
              </li>
            </ol>
          </nav>
          <div className="d-flex align-items-center gap-2">
            <span className="badge badge-soft-emerald">Consulta en Curso</span>
            <span className="text-muted small">&bull; Turno #{turno.turnoId}</span>
          </div>
          <h2 className="fw-bold mb-0" style={{ letterSpacing: '-0.02em' }}>
            Atención Clínica del Paciente
          </h2>
        </div>
        <Link to="/calendario" className="btn btn-outline-secondary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-x-lg"></i> Salir sin guardar
        </Link>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Resumen del Turno y Paciente */}
      <div className="card shadow-sm border-0 mb-4 overflow-hidden">
        <div className="card-body p-4">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-md-4 border-end">
              <span className="text-muted small d-block mb-1">Paciente en Consulta</span>
              <h5 className="fw-bold text-primary mb-1">{turno.pacienteNombre || 'Paciente sin asignar'}</h5>
              <div className="d-flex align-items-center gap-2">
                {turno.pacienteDocumento && (
                  <span className="badge badge-soft-indigo font-monospace">DNI {turno.pacienteDocumento}</span>
                )}
                {turno.pacienteId && (
                  <Link
                    to={`/pacientes/${turno.pacienteId}/historia-clinica`}
                    target="_blank"
                    className="text-decoration-none small text-primary fw-medium"
                  >
                    <i className="bi bi-box-arrow-up-right me-1"></i> Abrir HC
                  </Link>
                )}
              </div>
            </div>

            <div className="col-12 col-md-4 border-end">
              <span className="text-muted small d-block mb-1">Profesional Actuante</span>
              <span className="fw-bold text-body d-block">{turno.medicoNombre}</span>
              <span className="badge badge-soft-emerald mt-1">{turno.especialidadNombre}</span>
            </div>

            <div className="col-12 col-md-4">
              <span className="text-muted small d-block mb-1">Horario Programado</span>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-calendar3 text-muted"></i>
                <span className="fw-semibold font-monospace">
                  {new Date(turno.fechaHoraInicio).toLocaleDateString()} &bull;{' '}
                  {new Date(turno.fechaHoraInicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario Clínico */}
      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          {/* Columna Principal: Evolución Clínica */}
          <div className="col-12 col-lg-7">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-transparent py-3 px-4 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center text-primary"
                    style={{ width: 32, height: 32, backgroundColor: 'rgba(79, 70, 229, 0.1)' }}
                  >
                    <i className="bi bi-clipboard2-pulse"></i>
                  </div>
                  <h5 className="mb-0 fw-bold">Evolución Clínica y Diagnóstico</h5>
                </div>
              </div>

              <div className="card-body p-4">
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Motivo de Consulta <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Ej: Cuadro febril, cefalea intensa de 48 hs de evolución..."
                    value={motivoConsulta}
                    onChange={(e) => setMotivoConsulta(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Anamnesis & Examen Físico
                  </label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Signos vitales, auscultación, antecedentes relevantes..."
                    value={sintomas}
                    onChange={(e) => setSintomas(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Diagnóstico General / Presuntivo
                  </label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Conclusión clínica y juicio médico..."
                    value={diagnosticoGeneral}
                    onChange={(e) => setDiagnosticoGeneral(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">
                    Plan Terapéutico & Indicaciones
                  </label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Pautas de alarma, reposo, dieta, estudios complementarios solicitados..."
                    value={tratamiento}
                    onChange={(e) => setTratamiento(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-0">
                  <label className="form-label small fw-semibold text-secondary">
                    Observaciones Internas (Confidencial del Médico)
                  </label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="Comentarios adicionales para futuras consultas..."
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          {/* Columna Lateral: Diagnósticos CIE-10 & Recetas */}
          <div className="col-12 col-lg-5">
            {/* Diagnósticos Codificados */}
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-transparent py-3 px-4 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center text-warning"
                    style={{ width: 32, height: 32, backgroundColor: 'rgba(245, 158, 11, 0.1)' }}
                  >
                    <i className="bi bi-tag"></i>
                  </div>
                  <h6 className="mb-0 fw-bold">Diagnósticos Codificados (CIE-10)</h6>
                </div>
              </div>
              <div className="card-body p-3">
                <div className="row g-2 mb-3">
                  <div className="col-4">
                    <input
                      type="text"
                      className="form-control form-control-sm font-monospace"
                      placeholder="Cód. (ej: J00)"
                      value={nuevoDiagCodigo}
                      onChange={(e) => setNuevoDiagCodigo(e.target.value)}
                    />
                  </div>
                  <div className="col-8">
                    <div className="input-group input-group-sm">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Descripción clínica..."
                        value={nuevoDiagDesc}
                        onChange={(e) => setNuevoDiagDesc(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddDiagnostico();
                          }
                        }}
                      />
                      <button type="button" onClick={handleAddDiagnostico} className="btn btn-outline-primary">
                        <i className="bi bi-plus-lg"></i>
                      </button>
                    </div>
                  </div>
                </div>

                {diagnosticos.length > 0 ? (
                  <div className="d-flex flex-column gap-2">
                    {diagnosticos.map((d, index) => (
                      <div
                        key={index}
                        className="d-flex justify-content-between align-items-center p-2 rounded bg-light border"
                      >
                        <div>
                          {d.codigo && (
                            <span className="badge badge-soft-indigo font-monospace me-1">
                              {d.codigo}
                            </span>
                          )}
                          <span className="small text-body fw-medium">{d.descripcion}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveDiagnostico(index)}
                          className="btn btn-sm btn-link text-danger p-0 ms-2"
                          title="Quitar diagnóstico"
                        >
                          <i className="bi bi-x-circle"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-3 text-muted small">
                    <i className="bi bi-tag opacity-50 d-block mb-1"></i>
                    No se han codificado diagnósticos aún.
                  </div>
                )}
              </div>
            </div>

            {/* Prescripción de Medicamentos */}
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-transparent py-3 px-4 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center text-emerald"
                    style={{ width: 32, height: 32, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-emerald)' }}
                  >
                    <i className="bi bi-prescription2"></i>
                  </div>
                  <h6 className="mb-0 fw-bold">Recetas & Medicación</h6>
                </div>
              </div>
              <div className="card-body p-3">
                <div className="mb-2">
                  <input
                    type="text"
                    className="form-control form-control-sm mb-2"
                    placeholder="Medicamento (ej: Amoxicilina 500mg)"
                    value={nuevoMed}
                    onChange={(e) => setNuevoMed(e.target.value)}
                  />
                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Dosis (ej: 1 comprimido)"
                        value={nuevaDosis}
                        onChange={(e) => setNuevaDosis(e.target.value)}
                      />
                    </div>
                    <div className="col-6">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Frecuencia (ej: c/8 hs)"
                        value={nuevaFrecuencia}
                        onChange={(e) => setNuevaFrecuencia(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="input-group input-group-sm">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Duración (ej: por 7 días)"
                      value={nuevaDuracion}
                      onChange={(e) => setNuevaDuracion(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddReceta();
                        }
                      }}
                    />
                    <button type="button" onClick={handleAddReceta} className="btn btn-outline-success">
                      <i className="bi bi-plus-lg me-1"></i> Agregar
                    </button>
                  </div>
                </div>

                {recetas.length > 0 ? (
                  <div className="d-flex flex-column gap-2 mt-3">
                    {recetas.map((r, index) => (
                      <div
                        key={index}
                        className="d-flex justify-content-between align-items-center p-2 rounded bg-light border"
                      >
                        <div>
                          <strong className="small text-body d-block">{r.medicamento}</strong>
                          <span className="text-muted small">
                            {[r.dosis, r.frecuencia, r.duracion].filter(Boolean).join(' &bull; ')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveReceta(index)}
                          className="btn btn-sm btn-link text-danger p-0 ms-2"
                          title="Quitar medicamento"
                        >
                          <i className="bi bi-x-circle"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-3 text-muted small">
                    <i className="bi bi-prescription2 opacity-50 d-block mb-1"></i>
                    Sin fármacos o recetas cargadas.
                  </div>
                )}
              </div>
            </div>

            {/* Botón Finalizar */}
            <div className="card shadow-sm border-0 bg-primary-subtle p-3 text-center">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm"
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span> Guardando evolución...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2-circle fs-5"></i> Guardar y Finalizar Atención
                  </>
                )}
              </button>
              <small className="text-muted mt-2 d-block">
                Se registrará en la Historia Clínica del paciente de forma inmediata.
              </small>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
