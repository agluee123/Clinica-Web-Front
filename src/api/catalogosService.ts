import api from './client';
import { CatalogoItem, MedicoCatalogo } from '../types';

export const catalogosService = {
  getEspecialidades: async (): Promise<CatalogoItem[]> => {
    const response = await api.get<CatalogoItem[]>('/catalogos/especialidades');
    return response.data;
  },

  getMedicos: async (): Promise<MedicoCatalogo[]> => {
    const response = await api.get<MedicoCatalogo[]>('/catalogos/medicos');
    return response.data;
  },

  getObrasSociales: async (): Promise<{ obraSocialId: number; nombre: string; codigo?: string }[]> => {
    const response = await api.get<{ obraSocialId: number; nombre: string; codigo?: string }[]>('/catalogos/obras-sociales');
    return response.data;
  },

  getRoles: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/catalogos/roles');
    return response.data;
  },

  getEstadosTurno: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/catalogos/estados-turno');
    return response.data;
  },
};
