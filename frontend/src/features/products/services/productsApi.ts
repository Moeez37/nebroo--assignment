import { apiClient } from '../../../shared/services/apiClient';
import { Product } from '../../../shared/types';
import { API_ENDPOINTS } from '../../../config';

export const productsApi = {
  getAll: async (): Promise<Product[]> => {
    const response = await apiClient.get<Product[]>(API_ENDPOINTS.PRODUCTS);
    return response.data;
  },
};

