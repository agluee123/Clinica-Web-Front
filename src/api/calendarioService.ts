import api from './client';

export interface CalendarioEventoDto {
  id: number;
  title: string;
  start: string;
  end: string;
  color: string;
  textColor: string;
  extendedProps: {
    estado: string;
    paciente: string;
    medico: string;
    especialidad: string;
    motivo: string;
  };
}

export const calendarioService = {
  getEventos: async (start: string, end: string, medicoId?: number): Promise<CalendarioEventoDto[]> => {
    const response = await api.get<CalendarioEventoDto[]>('/calendario/eventos', {
      params: { start, end, medicoId },
    });
    return response.data;
  },
};
