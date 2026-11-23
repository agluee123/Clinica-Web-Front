import api from './client';
import { PaginacionResultado, BitacoraItem } from '../types';

export const bitacoraService = {
  getAll: async (searchTerm?: string, pageNumber = 1, pageSize = 20): Promise<PaginacionResultado<BitacoraItem>> => {
    const response = await api.get<PaginacionResultado<BitacoraItem>>('/bitacora', {
      params: { searchTerm, pageNumber, pageSize },
    });
    return response.data;
  },
};
