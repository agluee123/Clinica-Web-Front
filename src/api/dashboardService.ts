import api from './client';
import { ApiResponse, DashboardData } from '../types';

export const dashboardService = {
  getDashboard: async (): Promise<ApiResponse<DashboardData>> => {
    const response = await api.get<ApiResponse<DashboardData>>('/dashboard');
    return response.data;
  },
};
