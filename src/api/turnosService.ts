import api from './client';
import { ApiResponse, PaginacionResultado, TurnoItem, TurnoCrear, EstadoTurno } from '../types';

export const turnosService = {
  getAll: async (params?: {
    medicoId?: number;
    pacienteId?: number;
    estado?: EstadoTurno;
    fechaDesde?: string;
    fechaHasta?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<PaginacionResultado<TurnoItem>> => {
    const response = await api.get<PaginacionResultado<TurnoItem>>('/turnos', { params });
    return response.data;
  },

  getById: async (id: number): Promise<TurnoItem> => {
    const response = await api.get<TurnoItem>(`/turnos/${id}`);
    return response.data;
  },

  create: async (data: TurnoCrear): Promise<ApiResponse<TurnoItem>> => {
    const response = await api.post<ApiResponse<TurnoItem>>('/turnos', data);
    return response.data;
  },

  asignarPaciente: async (id: number, pacienteId: number, motivoConsulta?: string): Promise<ApiResponse> => {
    const response = await api.patch<ApiResponse>(`/turnos/${id}/asignar`, { pacienteId, motivoConsulta });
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
};
