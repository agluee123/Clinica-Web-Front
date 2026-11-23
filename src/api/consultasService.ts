import api from './client';
import { ApiResponse, ConsultaMedicaItem } from '../types';

export interface GuardarConsultaDto {
  turnoId: number;
  motivoConsulta: string;
  sintomas?: string;
  diagnosticoGeneral?: string;
  tratamiento?: string;
  observaciones?: string;
  diagnosticos: { codigo?: string; descripcion: string }[];
  recetas: { medicamento: string; dosis?: string; frecuencia?: string; duracion?: string }[];
}

export const consultasService = {
  getByTurnoId: async (turnoId: number): Promise<ConsultaMedicaItem> => {
    const response = await api.get<ConsultaMedicaItem>(`/consultas/por-turno/${turnoId}`);
    return response.data;
  },

  guardar: async (data: GuardarConsultaDto): Promise<ApiResponse<ConsultaMedicaItem>> => {
    const response = await api.post<ApiResponse<ConsultaMedicaItem>>('/consultas', data);
    return response.data;
  },
};
