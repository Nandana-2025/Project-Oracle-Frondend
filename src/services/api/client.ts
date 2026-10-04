import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import { authService } from '../auth';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authService.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && !authService.isMockAuthEnabled()) {
      authService.logout();
      window.location.assign('/');
    }
    return Promise.reject(error);
  },
);

export default apiClient;
