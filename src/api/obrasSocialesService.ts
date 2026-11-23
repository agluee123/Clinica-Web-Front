import api from './client';
import { ApiResponse, PaginacionResultado, ObraSocialItem } from '../types';

export const obrasSocialesService = {
  getAll: async (searchTerm?: string, pageNumber = 1, pageSize = 10): Promise<PaginacionResultado<ObraSocialItem>> => {
    const response = await api.get<PaginacionResultado<ObraSocialItem>>('/obras-sociales', {
      params: { searchTerm, pageNumber, pageSize },
    });
    return response.data;
  },

  getById: async (id: number): Promise<ObraSocialItem> => {
    const response = await api.get<ObraSocialItem>(`/obras-sociales/${id}`);
    return response.data;
  },

  create: async (data: { nombre: string; codigo?: string }): Promise<ApiResponse<ObraSocialItem>> => {
    const response = await api.post<ApiResponse<ObraSocialItem>>('/obras-sociales', data);
    return response.data;
  },

  update: async (id: number, data: { obraSocialId: number; nombre: string; codigo?: string }): Promise<ApiResponse<ObraSocialItem>> => {
    const response = await api.put<ApiResponse<ObraSocialItem>>(`/obras-sociales/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse> => {
    const response = await api.delete<ApiResponse>(`/obras-sociales/${id}`);
    return response.data;
  },
};
