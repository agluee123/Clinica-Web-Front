import api from './client';
import { ApiResponse, PaginacionResultado, PacienteItem, PacienteCrearEditar, ConsultaMedicaItem } from '../types';

export const pacientesService = {
  getAll: async (searchTerm?: string, pageNumber = 1, pageSize = 10): Promise<PaginacionResultado<PacienteItem>> => {
    const response = await api.get<PaginacionResultado<PacienteItem>>('/pacientes', {
      params: { searchTerm, pageNumber, pageSize },
    });
    return response.data;
  },

  getById: async (id: number): Promise<PacienteItem> => {
    const response = await api.get<PacienteItem>(`/pacientes/${id}`);
    return response.data;
  },

  create: async (data: PacienteCrearEditar): Promise<ApiResponse<PacienteItem>> => {
    const response = await api.post<ApiResponse<PacienteItem>>('/pacientes', data);
    return response.data;
  },

  update: async (id: number, data: PacienteCrearEditar): Promise<ApiResponse<PacienteItem>> => {
    const response = await api.put<ApiResponse<PacienteItem>>(`/pacientes/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete<ApiResponse>(`/pacientes/${id}`);
    return response.data;
  },

  getHistoriaClinica: async (id: number): Promise<{ paciente: PacienteItem; consultas: ConsultaMedicaItem[] }> => {
    const response = await api.get<{ paciente: PacienteItem; consultas: ConsultaMedicaItem[] }>(`/pacientes/${id}/historia-clinica`);
    return response.data;
  },
};
