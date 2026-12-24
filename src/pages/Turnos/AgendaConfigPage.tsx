import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { turnosService } from '../../api/turnosService';
import { catalogosService } from '../../api/catalogosService';
import {
  MedicoCatalogo,
  AgendaDiaConfig,
  AgendaExcepcion,
  PrevisualizacionAgendaResult,
} from '../../types';
import { AlertMessage } from '../../components/Common/AlertMessage';
import { PageSkeleton } from '../../components/Common/LoadingSpinner';

const DAY_LABELS: Record<string, string> = {
  Monday: 'Lunes',
  Tuesday: 'Martes',
  Wednesday: 'Miércoles',
  Thursday: 'Jueves',
  Friday: 'Viernes',
  Saturday: 'Sábado',
  Sunday: 'Domingo',
  '1': 'Lunes',
  '2': 'Martes',
  '3': 'Miércoles',
  '4': 'Jueves',
  '5': 'Viernes',
  '6': 'Sábado',
  '0': 'Domingo',
};

const DURATION_PRESETS = [10, 15, 20, 30, 45, 60];

export const AgendaConfigPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMedico = searchParams.get('medicoId') ? Number(searchParams.get('medicoId')) : undefined;

  const [medicos, setMedicos] = useState<MedicoCatalogo[]>([]);
  const [selectedMedicoId, setSelectedMedicoId] = useState<number | undefined>(initialMedico);
  const [medicoNombre, setMedicoNombre] = useState('');
  const [dias, setDias] = useState<AgendaDiaConfig[]>([]);
  const [excepciones, setExcepciones] = useState<AgendaExcepcion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingConfig, setLoadingConfig] = useState(false);

  const [fechaDesde, setFechaDesde] = useState(() => new Date().toISOString().split('T')[0]);
  const [fechaHasta, setFechaHasta] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });

  const [saving, setSaving] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [previewResult, setPreviewResult] = useState<PrevisualizacionAgendaResult | null>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'danger' | 'warning'; text: string } | null>(null);

  // Nueva excepción / feriado
  const [excFecha, setExcFecha] = useState(() => new Date().toISOString().split('T')[0]);
  const [excScope, setExcScope] = useState<'medico' | 'clinica'>('medico');
  const [excActivo, setExcActivo] = useState(false);
  const [excHoraInicio, setExcHoraInicio] = useState('08:00');
  const [excHoraFin, setExcHoraFin] = useState('12:00');
  const [excDuracion, setExcDuracion] = useState(30);
  const [excMotivo, setExcMotivo] = useState('');
  const [savingExc, setSavingExc] = useState(false);

  useEffect(() => {
    catalogosService
      .getMedicos()
      .then((list) => {
        setMedicos(list);
        if (!initialMedico && list.length > 0) {
          setSelectedMedicoId(list[0].medicoId);
        }
      })
      .catch(() => {
        setAlert({ type: 'danger', text: 'No se pudo cargar el catálogo de médicos.' });
      })
      .finally(() => setLoading(false));
  }, [initialMedico]);

  const loadConfig = useCallback(async (medId: number) => {
    try {
      setLoadingConfig(true);
      setPreviewResult(null);
      const data = await turnosService.getConfiguracion(medId);
      setMedicoNombre(data.medicoNombre);
      setDias(data.dias);
      setExcepciones(data.excepciones);
    } catch {
      setAlert({ type: 'danger', text: 'Error al cargar la configuración de agenda del médico.' });
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    if (selectedMedicoId) {
      loadConfig(selectedMedicoId);
    }
  }, [selectedMedicoId, loadConfig]);

  const updateDia = (index: number, patch: Partial<AgendaDiaConfig>) => {
    setPreviewResult(null);
    setDias((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  };

  const handleCopyMondayToActive = () => {
    if (dias.length === 0) return;
    const monday = dias[0];
    setPreviewResult(null);
    setDias((prev) =>
      prev.map((d, i) =>
        i === 0 || !d.activo
          ? d
          : {
              ...d,
              horaInicio: monday.horaInicio,
              horaFin: monday.horaFin,
              duracionMinutos: monday.duracionMinutos,
            }
      )
    );
  };

  const validateDiasLocal = (): string | null => {
    for (const d of dias) {
      const label = DAY_LABELS[String(d.diaSemana)] || String(d.diaSemana);
      if (d.activo) {
        if (!d.horaInicio || !d.horaFin || d.horaFin <= d.horaInicio) {
          return `En ${label}, la hora de fin debe ser mayor a la hora de inicio.`;
        }
        if (d.duracionMinutos < 5 || d.duracionMinutos > 480) {
          return `En ${label}, la duración debe estar entre 5 y 480 minutos.`;
        }
      }
    }
    return null;
  };

  const handleGuardarSolo = async () => {
    if (!selectedMedicoId) return;
    const errLocal = validateDiasLocal();
    if (errLocal) {
      setAlert({ type: 'danger', text: errLocal });
      return;
    }

    try {
      setSaving(true);
      const res = await turnosService.guardarConfiguracion(selectedMedicoId, dias);
      if (res.success) {
        setAlert({ type: 'success', text: 'Configuración semanal guardada correctamente.' });
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo guardar la configuración.' });
      }
    } catch (err: any) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Error al guardar la configuración.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePrevisualizar = async () => {
    if (!selectedMedicoId) return;
    const errLocal = validateDiasLocal();
    if (errLocal) {
      setAlert({ type: 'danger', text: errLocal });
      return;
    }
    if (fechaHasta < fechaDesde) {
      setAlert({ type: 'danger', text: 'La fecha hasta debe ser mayor o igual a la fecha desde.' });
      return;
    }

    try {
      setPreviewing(true);
      setAlert(null);
      const res = await turnosService.previsualizarAgenda(selectedMedicoId, {
        fechaDesde,
        fechaHasta,
        dias,
      });
      if (res.success && res.data) {
        setPreviewResult(res.data);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo previsualizar.' });
      }
    } catch (err: any) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Error al previsualizar cambios.' });
    } finally {
      setPreviewing(false);
    }
  };

  const handleAplicar = async () => {
    if (!selectedMedicoId) return;
    try {
      setApplying(true);
      const res = await turnosService.aplicarAgenda(selectedMedicoId, {
        fechaDesde,
        fechaHasta,
        dias,
      });
      if (res.success) {
        setAlert({ type: 'success', text: res.message || 'Agenda actualizada correctamente.' });
        setPreviewResult(null);
        await loadConfig(selectedMedicoId);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo aplicar la agenda.' });
      }
    } catch (err: any) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Error al aplicar la agenda.' });
    } finally {
      setApplying(false);
    }
  };

  const handleCrearExcepcion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (excActivo && excHoraFin <= excHoraInicio) {
      setAlert({ type: 'danger', text: 'En el horario especial, la hora de fin debe ser mayor a la de inicio.' });
      return;
    }
    try {
      setSavingExc(true);
      const res = await turnosService.crearExcepcion({
        medicoId: excScope === 'medico' ? selectedMedicoId ?? null : null,
        fecha: excFecha,
        activo: excActivo,
        horaInicio: excActivo ? excHoraInicio : null,
        horaFin: excActivo ? excHoraFin : null,
        duracionMinutos: excActivo ? excDuracion : null,
        motivo: excMotivo.trim() || undefined,
      });
      if (res.success) {
        setAlert({ type: 'success', text: 'Excepción / feriado guardado correctamente.' });
        setExcMotivo('');
        setPreviewResult(null);
        if (selectedMedicoId) await loadConfig(selectedMedicoId);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo guardar la excepción.' });
      }
    } catch (err: any) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Error al guardar la excepción.' });
    } finally {
      setSavingExc(false);
    }
  };

  const handleEliminarExcepcion = async (id: number) => {
    if (!window.confirm('¿Eliminar esta excepción o feriado?')) return;
    try {
      const res = await turnosService.eliminarExcepcion(id);
      if (res.success) {
        setAlert({ type: 'success', text: 'Excepción eliminada.' });
        setPreviewResult(null);
        if (selectedMedicoId) await loadConfig(selectedMedicoId);
      } else {
        setAlert({ type: 'danger', text: res.message || 'No se pudo eliminar.' });
      }
    } catch (err: any) {
      setAlert({ type: 'danger', text: err.response?.data?.message || 'Error al eliminar excepción.' });
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <div className="py-3">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-1 small">
              <li className="breadcrumb-item">
                <Link to="/turnos" className="text-decoration-none">Turnos</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">Configurar Agenda</li>
            </ol>
          </nav>
          <h2 className="fw-bold mb-1 tracking-tight">Configuración Flexible de Agenda</h2>
          <p className="text-secondary small mb-0">
            Modificá horarios por día, duración de intervalos y excepciones protegiendo automáticamente los turnos ya reservados.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/turnos" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2">
            <i className="bi bi-arrow-left"></i>
            <span>Volver a Turnos</span>
          </Link>
          <Link to="/calendario" className="btn btn-outline-primary d-inline-flex align-items-center gap-2">
            <i className="bi bi-calendar3"></i>
            <span>Ver Calendario</span>
          </Link>
        </div>
      </div>

      {alert && <AlertMessage type={alert.type} message={alert.text} onClose={() => setAlert(null)} />}

      {/* Selector de Médico y Rango */}
      <div className="card p-3 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-5">
            <label className="form-label small fw-semibold text-secondary">Profesional Médico</label>
            <select
              className="form-select"
              value={selectedMedicoId || ''}
              onChange={(e) => setSelectedMedicoId(e.target.value ? Number(e.target.value) : undefined)}
            >
              {medicos.map((m) => (
                <option key={m.medicoId} value={m.medicoId}>
                  {m.nombreCompleto} ({m.especialidadNombre || 'General'})
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Aplicar desde</label>
            <input
              type="date"
              className="form-control"
              value={fechaDesde}
              onChange={(e) => {
                setFechaDesde(e.target.value);
                setPreviewResult(null);
              }}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Aplicar hasta</label>
            <input
              type="date"
              className="form-control"
              value={fechaHasta}
              onChange={(e) => {
                setFechaHasta(e.target.value);
                setPreviewResult(null);
              }}
            />
          </div>
        </div>
      </div>

      {selectedMedicoId && (
        <div className="row g-4">
          {/* Columna izquierda: Grilla semanal */}
          <div className="col-12 col-xl-8">
            <div className="card overflow-hidden">
              <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <span className="fw-semibold">Disponibilidad Semanal</span>
                  {medicoNombre && <small className="text-secondary d-block">Dr/a. {medicoNombre}</small>}
                </div>
                <button
                  type="button"
                  onClick={handleCopyMondayToActive}
                  className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                  title="Copiar horario y duración del lunes a todos los días activos"
                >
                  <i className="bi bi-copy"></i>
                  <span>Copiar Lunes a activos</span>
                </button>
              </div>

              {loadingConfig ? (
                <div className="p-4 text-center text-secondary">Cargando configuración...</div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Día</th>
                        <th>Estado</th>
                        <th>Hora Inicio</th>
                        <th>Hora Fin</th>
                        <th>Duración (min)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dias.map((d, idx) => (
                        <tr key={String(d.diaSemana)} className={!d.activo ? 'opacity-75' : ''}>
                          <td className="fw-semibold">{DAY_LABELS[String(d.diaSemana)] || String(d.diaSemana)}</td>
                          <td>
                            <div className="form-check form-switch mb-0">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={d.activo}
                                onChange={(e) => updateDia(idx, { activo: e.target.checked })}
                                id={`dia-switch-${idx}`}
                              />
                              <label className="form-check-label small" htmlFor={`dia-switch-${idx}`}>
                                {d.activo ? 'Atiende' : 'Inactivo'}
                              </label>
                            </div>
                          </td>
                          <td>
                            <input
                              type="time"
                              className="form-control form-control-sm"
                              disabled={!d.activo}
                              value={d.horaInicio}
                              onChange={(e) => updateDia(idx, { horaInicio: e.target.value })}
                            />
                          </td>
                          <td>
                            <input
                              type="time"
                              className="form-control form-control-sm"
                              disabled={!d.activo}
                              value={d.horaFin}
                              onChange={(e) => updateDia(idx, { horaFin: e.target.value })}
                            />
                          </td>
                          <td>
                            <div className="d-flex gap-1 align-items-center">
                              <select
                                className="form-select form-select-sm"
                                style={{ width: '96px' }}
                                disabled={!d.activo}
                                value={DURATION_PRESETS.includes(d.duracionMinutos) ? d.duracionMinutos : 'custom'}
                                onChange={(e) => {
                                  if (e.target.value !== 'custom') {
                                    updateDia(idx, { duracionMinutos: Number(e.target.value) });
                                  }
                                }}
                              >
                                {DURATION_PRESETS.map((p) => (
                                  <option key={p} value={p}>{p} min</option>
                                ))}
                                <option value="custom">Otro</option>
                              </select>
                              <input
                                type="number"
                                min={5}
                                max={480}
                                className="form-control form-control-sm"
                                style={{ width: '70px' }}
                                disabled={!d.activo}
                                value={d.duracionMinutos}
                                onChange={(e) => updateDia(idx, { duracionMinutos: Number(e.target.value) || 0 })}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="card-footer d-flex flex-wrap justify-content-between align-items-center gap-2">
                <button
                  type="button"
                  disabled={saving || loadingConfig}
                  onClick={handleGuardarSolo}
                  className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
                >
                  {saving && <span className="spinner-border spinner-border-sm"></span>}
                  <span>Guardar solo plantilla</span>
                </button>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    disabled={previewing || loadingConfig}
                    onClick={handlePrevisualizar}
                    className="btn btn-outline-primary d-inline-flex align-items-center gap-2"
                  >
                    {previewing && <span className="spinner-border spinner-border-sm"></span>}
                    <i className="bi bi-eye"></i>
                    <span>Previsualizar cambios</span>
                  </button>
                  <button
                    type="button"
                    disabled={applying || !previewResult}
                    onClick={handleAplicar}
                    className="btn btn-primary d-inline-flex align-items-center gap-2"
                    title={!previewResult ? 'Primero previsualizá los cambios para revisar conflictos' : 'Aplicar agenda'}
                  >
                    {applying && <span className="spinner-border spinner-border-sm"></span>}
                    <i className="bi bi-check2-circle"></i>
                    <span>Confirmar y Aplicar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Resultado de Previsualización y Conflictos */}
            {previewResult && (
              <div className="card mt-4 p-3">
                <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-shield-check text-primary"></i>
                  <span>Resumen de Previsualización ({fechaDesde} al {fechaHasta})</span>
                </h6>
                <div className="row g-2 text-center mb-3">
                  <div className="col-6 col-md-3">
                    <div className="p-2 rounded badge-soft-success">
                      <span className="fs-4 fw-bold d-block tabular-nums">{previewResult.turnosNuevosAGenerar}</span>
                      <small>Nuevos a generar</small>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="p-2 rounded badge-soft-secondary">
                      <span className="fs-4 fw-bold d-block tabular-nums">{previewResult.turnosDisponiblesAReemplazar}</span>
                      <small>Libres a reemplazar</small>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="p-2 rounded badge-soft-primary">
                      <span className="fs-4 fw-bold d-block tabular-nums">{previewResult.turnosProtegidosCount}</span>
                      <small>Ocupados protegidos</small>
                    </div>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="p-2 rounded badge-soft-warning">
                      <span className="fs-4 fw-bold d-block tabular-nums">{previewResult.diasBloqueadosPorExcepcion}</span>
                      <small>Días bloqueados</small>
                    </div>
                  </div>
                </div>

                {previewResult.conflictos.length > 0 ? (
                  <div>
                    <div className="alert alert-warning small mb-2 py-2">
                      <strong>Atención:</strong> Se detectaron {previewResult.conflictos.length} turno(s) ocupado(s) en conflicto. Al confirmar, <strong>ninguno será eliminado ni modificado</strong> y los nuevos turnos se generarán evitando solapamientos.
                    </div>
                    <div className="table-responsive">
                      <table className="table table-sm align-middle mb-0">
                        <thead>
                          <tr>
                            <th>Fecha / Horario</th>
                            <th>Estado</th>
                            <th>Paciente</th>
                            <th>Detalle</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewResult.conflictos.map((c) => (
                            <tr key={c.turnoId}>
                              <td className="text-nowrap small">
                                {new Date(c.fechaHoraInicio).toLocaleDateString('es-AR')}{' '}
                                {new Date(c.fechaHoraInicio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                                -
                                {new Date(c.fechaHoraFin).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                              </td>
                              <td><span className="badge badge-soft-warning">{c.estado}</span></td>
                              <td className="small">{c.pacienteNombre || '-'}</td>
                              <td className="small text-secondary">{c.motivo}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p className="small text-success mb-0">
                    <i className="bi bi-check-circle me-1"></i>
                    No se detectaron conflictos con reservas existentes. Podés aplicar los cambios con seguridad.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Columna derecha: Excepciones y Feriados */}
          <div className="col-12 col-xl-4">
            <div className="card">
              <div className="card-header">
                <span className="fw-semibold">Excepciones y Feriados</span>
              </div>
              <div className="card-body">
                <form onSubmit={handleCrearExcepcion} className="mb-3 pb-3 border-bottom">
                  <div className="mb-2">
                    <label className="form-label small fw-semibold text-secondary">Fecha *</label>
                    <input
                      type="date"
                      className="form-control form-control-sm"
                      required
                      value={excFecha}
                      onChange={(e) => setExcFecha(e.target.value)}
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold text-secondary">Alcance</label>
                    <select
                      className="form-select form-select-sm"
                      value={excScope}
                      onChange={(e) => setExcScope(e.target.value as 'medico' | 'clinica')}
                    >
                      <option value="medico">Solo este médico</option>
                      <option value="clinica">Toda la clínica (Feriado)</option>
                    </select>
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold text-secondary">Tipo</label>
                    <select
                      className="form-select form-select-sm"
                      value={excActivo ? 'especial' : 'bloqueado'}
                      onChange={(e) => setExcActivo(e.target.value === 'especial')}
                    >
                      <option value="bloqueado">Día bloqueado / No laborable</option>
                      <option value="especial">Horario especial</option>
                    </select>
                  </div>
                  {excActivo && (
                    <div className="row g-2 mb-2">
                      <div className="col-4">
                        <label className="form-label small text-secondary mb-0">Inicio</label>
                        <input
                          type="time"
                          className="form-control form-control-sm"
                          value={excHoraInicio}
                          onChange={(e) => setExcHoraInicio(e.target.value)}
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small text-secondary mb-0">Fin</label>
                        <input
                          type="time"
                          className="form-control form-control-sm"
                          value={excHoraFin}
                          onChange={(e) => setExcHoraFin(e.target.value)}
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small text-secondary mb-0">Min.</label>
                        <input
                          type="number"
                          min={5}
                          max={480}
                          className="form-control form-control-sm"
                          value={excDuracion}
                          onChange={(e) => setExcDuracion(Number(e.target.value) || 30)}
                        />
                      </div>
                    </div>
                  )}
                  <div className="mb-2">
                    <label className="form-label small fw-semibold text-secondary">Motivo</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Ej: Feriado nacional, licencia..."
                      value={excMotivo}
                      onChange={(e) => setExcMotivo(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingExc}
                    className="btn btn-sm btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-1"
                  >
                    {savingExc && <span className="spinner-border spinner-border-sm"></span>}
                    <i className="bi bi-plus-lg"></i>
                    <span>Agregar Excepción</span>
                  </button>
                </form>

                {excepciones.length > 0 ? (
                  <div className="d-flex flex-column gap-2">
                    {excepciones.map((ex) => (
                      <div
                        key={ex.agendaExcepcionId}
                        className="p-2 rounded border d-flex justify-content-between align-items-start gap-2"
                      >
                        <div className="small">
                          <strong className="d-block">
                            {new Date(ex.fecha).toLocaleDateString('es-AR')}
                            {' '}
                            <span className={`badge ${ex.activo ? 'badge-soft-primary' : 'badge-soft-danger'} ms-1`}>
                              {ex.activo ? `${ex.horaInicio}-${ex.horaFin}` : 'Bloqueado'}
                            </span>
                          </strong>
                          <span className="text-secondary d-block">
                            {ex.medicoId ? 'Médico' : 'Toda la clínica'}
                            {ex.motivo ? ` • ${ex.motivo}` : ''}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-danger p-0"
                          title="Eliminar excepción"
                          onClick={() => handleEliminarExcepcion(ex.agendaExcepcionId)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted small mb-0 text-center py-2">Sin excepciones o feriados registrados.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
