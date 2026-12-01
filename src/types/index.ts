// Tipos e interfaces alineados a la API .NET 8

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

export interface PaginacionResultado<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface UsuarioAutenticado {
  email: string;
  roles: string[];
  medicoId?: number;
}

export interface DashboardData {
  totalPacientes: number;
  totalMedicos: number;
  totalObrasSociales: number;
  turnosHoyTotal: number;
  turnosHoyLibres: number;
  turnosHoyAtendidos: number;
  turnosHoyCancelados: number;
  turnosHoyAusentes: number;
  turnosHoyAsignados: number;
  porcentajeOcupacion: number;
  proximosTurnos: TurnoItem[];
}

export interface PacienteItem {
  pacienteId: number;
  nombre: string;
  apellido: string;
  nombreCompleto: string;
  tipoDocumento: string;
  numeroDocumento: string;
  fechaNacimiento: string;
  edad?: number;
  telefono?: string;
  email?: string;
  direccion?: string;
  numeroHistoriaClinica?: string;
  obraSocialId?: number;
  obraSocialNombre?: string;
}

export interface PacienteCrearEditar {
  nombre: string;
  apellido: string;
  tipoDocumento: string;
  numeroDocumento: string;
  fechaNacimiento: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  obraSocialId?: number | null;
}

export interface MedicoItem {
  medicoId: number;
  nombre: string;
  apellido: string;
  nombreCompleto: string;
  matricula: string;
  telefono?: string;
  email?: string;
  especialidadId: number;
  especialidadNombre?: string;
}

export interface MedicoCrearEditar {
  nombre: string;
  apellido: string;
  matricula: string;
  telefono?: string;
  email?: string;
  especialidadId: number;
}

export type EstadoTurno = 'Disponible' | 'Reservado' | 'Confirmado' | 'Atendido' | 'Cancelado' | 'Ausente' | 'Libre' | 'Pendiente' | 'EnEspera' | 'EnAtencion';

export interface TurnoItem {
  turnoId: number;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  estado: EstadoTurno;
  motivoConsulta?: string;
  pacienteId?: number;
  pacienteNombre?: string;
  pacienteDocumento?: string;
  medicoId: number;
  medicoNombre?: string;
  especialidadNombre?: string;
  consultorioNombre?: string;
  tieneConsulta: boolean;
}

export interface TurnoCrear {
  medicoId: number;
  pacienteId?: number | null;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  motivoConsulta?: string;
  estado?: EstadoTurno;
}

export interface GenerarTurnosLote {
  medicoId: number;
  medicoNombre?: string;
  fechaDesde: string;
  fechaHasta: string;
  horaInicio: string;
  horaFin: string;
  duracionMinutos: number;
  diasSemana?: number[];
}

export interface ConsultaMedicaItem {
  consultaMedicaId: number;
  fechaHora?: string;
  fechaConsulta?: string;
  motivoConsulta: string;
  sintomas?: string;
  diagnosticoGeneral?: string;
  tratamiento?: string;
  observaciones?: string;
  turnoId: number;
  pacienteId: number;
  medicoId: number;
  medicoNombre?: string;
  diagnosticos: DiagnosticoItem[];
  recetas: RecetaItem[];
}

export interface DiagnosticoItem {
  diagnosticoId: number;
  codigo?: string;
  descripcion: string;
}

export interface RecetaItem {
  recetaId: number;
  medicamento: string;
  dosis?: string;
  frecuencia?: string;
  duracion?: string;
}

export interface ObraSocialItem {
  obraSocialId: number;
  nombre: string;
  codigo?: string;
}

export interface UsuarioItem {
  id: string;
  email: string;
  medicoId?: number;
  medicoNombre?: string;
  roles: string[];
}

export interface BitacoraItem {
  bitacoraId: number;
  usuario: string;
  accion: string;
  detalle?: string;
  fecha: string;
}

export interface CatalogoItem {
  id: number;
  nombre: string;
}

export interface MedicoCatalogo {
  medicoId: number;
  nombreCompleto: string;
  matricula?: string;
  especialidadNombre?: string;
}
