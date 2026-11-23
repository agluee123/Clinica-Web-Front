import api from './client';
import { ApiResponse, PaginacionResultado, MedicoItem, MedicoCrearEditar, GenerarTurnosLote } from '../types';

export const medicosService = {
  getAll: async (searchTerm?: string, especialidadId?: number, pageNumber = 1, pageSize = 10): Promise<PaginacionResultado<MedicoItem>> => {
    const response = await api.get<PaginacionResultado<MedicoItem>>('/medicos', {
      params: { searchTerm, especialidadId, pageNumber, pageSize },
    });
    return response.data;
  },

  getById: async (id: number): Promise<MedicoItem> => {
    const response = await api.get<MedicoItem>(`/medicos/${id}`);
    return response.data;
  },

  create: async (data: MedicoCrearEditar): Promise<ApiResponse<MedicoItem>> => {
    const response = await api.post<ApiResponse<MedicoItem>>('/medicos', data);
    return response.data;
  },

  update: async (id: number, data: MedicoCrearEditar): Promise<ApiResponse<MedicoItem>> => {
    const response = await api.put<ApiResponse<MedicoItem>>(`/medicos/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete<ApiResponse>(`/medicos/${id}`);
    return response.data;
  },

  generarTurnos: async (data: GenerarTurnosLote): Promise<ApiResponse<{ cantidadTurnos: number }>> => {
    const response = await api.post<ApiResponse<{ cantidadTurnos: number }>>('/medicos/generar-turnos', data);
    return response.data;
  },
};
