import api from './client';
import {
  ApiResponse,
  PaginacionResultado,
  TurnoItem,
  TurnoCrear,
  EstadoTurno,
  TurnosFilterParams,
  AgendaConfiguracionResponse,
  AgendaDiaConfig,
  AgendaExcepcion,
  CrearAgendaExcepcion,
  PrevisualizacionAgendaResult,
  AplicarAgendaResult,
} from '../types';

export const turnosService = {
  getAll: async (params?: TurnosFilterParams): Promise<PaginacionResultado<TurnoItem>> => {
    const response = await api.get<PaginacionResultado<TurnoItem>>('/turnos', { params });
    return response.data;
  },

  getById: async (id: number): Promise<TurnoItem> => {
    const response = await api.get<TurnoItem>(`/turnos/${id}`);
    return response.data;
  },

  create: async (data: TurnoCrear): Promise<ApiResponse<{ turnoId: number }>> => {
    const response = await api.post<ApiResponse<{ turnoId: number }>>('/turnos', data);
    return response.data;
  },

  asignarPaciente: async (
    id: number,
    pacienteId: number,
    motivoConsulta?: string,
    rowVersion?: string
  ): Promise<ApiResponse> => {
    const response = await api.patch<ApiResponse>(`/turnos/${id}/asignar`, {
      pacienteId,
      motivoConsulta,
      rowVersion,
    });
    return response.data;
  },

  cambiarEstado: async (id: number, nuevoEstado: EstadoTurno, motivoConsulta?: string): Promise<ApiResponse> => {
    const response = await api.patch<ApiResponse>(`/turnos/${id}/estado`, { nuevoEstado, motivoConsulta });
    return response.data;
  },

  cancelar: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete<ApiResponse>(`/turnos/${id}`);
    return response.data;
  },

  // Configuración flexible de agenda semanal
  getConfiguracion: async (medicoId: number): Promise<AgendaConfiguracionResponse> => {
    const response = await api.get<AgendaConfiguracionResponse>(`/turnos/configuracion/${medicoId}`);
    return response.data;
  },

  guardarConfiguracion: async (medicoId: number, dias: AgendaDiaConfig[]): Promise<ApiResponse> => {
    const response = await api.put<ApiResponse>(`/turnos/configuracion/${medicoId}`, { dias });
    return response.data;
  },

  previsualizarAgenda: async (
    medicoId: number,
    payload: { fechaDesde: string; fechaHasta: string; dias?: AgendaDiaConfig[] }
  ): Promise<ApiResponse<PrevisualizacionAgendaResult>> => {
    const response = await api.post<ApiResponse<PrevisualizacionAgendaResult>>(
      `/turnos/configuracion/${medicoId}/previsualizar`,
      payload
    );
    return response.data;
  },

  aplicarAgenda: async (
    medicoId: number,
    payload: { fechaDesde: string; fechaHasta: string; dias?: AgendaDiaConfig[] }
  ): Promise<ApiResponse<AplicarAgendaResult>> => {
    const response = await api.post<ApiResponse<AplicarAgendaResult>>(
      `/turnos/configuracion/${medicoId}/aplicar`,
      payload
    );
    return response.data;
  },

  // Excepciones / feriados
  getExcepciones: async (params?: { medicoId?: number; desde?: string; hasta?: string }): Promise<AgendaExcepcion[]> => {
    const response = await api.get<AgendaExcepcion[]>('/turnos/excepciones', { params });
    return response.data;
  },

  crearExcepcion: async (dto: CrearAgendaExcepcion): Promise<ApiResponse<AgendaExcepcion>> => {
    const response = await api.post<ApiResponse<AgendaExcepcion>>('/turnos/excepciones', dto);
    return response.data;
  },

  eliminarExcepcion: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete<ApiResponse>(`/turnos/excepciones/${id}`);
    return response.data;
  },
};
