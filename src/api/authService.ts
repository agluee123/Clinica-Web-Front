import api from './client';
import { ApiResponse, UsuarioAutenticado } from '../types';

export const authService = {
  login: async (email: string, password: string, rememberMe = false): Promise<ApiResponse<UsuarioAutenticado>> => {
    const response = await api.post<ApiResponse<UsuarioAutenticado>>('/auth/login', {
      email,
      password,
      rememberMe,
    });
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/auth/logout');
    return response.data;
  },

  getCurrentUser: async (): Promise<ApiResponse<UsuarioAutenticado>> => {
    const response = await api.get<ApiResponse<UsuarioAutenticado>>('/auth/me');
    return response.data;
  },
};
