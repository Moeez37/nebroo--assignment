import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_BASE_URL } from '../../config';
import { createApiError } from '../utils/errorHandler';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

apiClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const apiError = createApiError(error);
    return Promise.reject(apiError);
  }
);

