import apiClient from './client';
import type { DashboardOverview } from '../../types/dashboard';

export const dashboardApi = {
  async getOverview(): Promise<DashboardOverview> {
    const response = await apiClient.get<DashboardOverview>('/dashboard');
    return response.data;
  },
};
