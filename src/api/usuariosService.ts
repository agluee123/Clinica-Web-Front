import api from './client';
import { ApiResponse, PaginacionResultado, UsuarioItem } from '../types';

export interface UsuarioCrearDto {
  email: string;
  password: string;
  confirmPassword: string;
  medicoId?: number | null;
  selectedRoles: string[];
}

export interface UsuarioEditarDto {
  id: string;
  email: string;
  medicoId?: number | null;
  selectedRoles: string[];
}

export const usuariosService = {
  getAll: async (searchTerm?: string, pageNumber = 1, pageSize = 10): Promise<PaginacionResultado<UsuarioItem>> => {
    const response = await api.get<PaginacionResultado<UsuarioItem>>('/usuarios', {
      params: { searchTerm, pageNumber, pageSize },
    });
    return response.data;
  },

  getById: async (id: string): Promise<UsuarioItem> => {
    const response = await api.get<UsuarioItem>(`/usuarios/${id}`);
    return response.data;
  },

  create: async (data: UsuarioCrearDto): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/usuarios', data);
    return response.data;
  },

  update: async (id: string, data: UsuarioEditarDto): Promise<ApiResponse> => {
    const response = await api.put<ApiResponse>(`/usuarios/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete<ApiResponse>(`/usuarios/${id}`);
    return response.data;
  },
};
