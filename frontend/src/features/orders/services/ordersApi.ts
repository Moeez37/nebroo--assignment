import { apiClient } from '../../../shared/services/apiClient';
import { Order, CreateOrderRequest, ModifyOrderRequest } from '../../../shared/types';
import { API_ENDPOINTS } from '../../../config';

export const ordersApi = {
  getAll: async (): Promise<Order[]> => {
    const response = await apiClient.get<Order[]>(API_ENDPOINTS.ORDERS);
    return response.data;
  },

  create: async (orderData: CreateOrderRequest): Promise<Order> => {
    const response = await apiClient.post<Order>(API_ENDPOINTS.ORDERS, orderData);
    return response.data;
  },

  modify: async (orderId: string, modifications: ModifyOrderRequest): Promise<Order> => {
    const encodedOrderId = encodeURIComponent(orderId);
    const response = await apiClient.patch<Order>(
      `${API_ENDPOINTS.ORDERS}/${encodedOrderId}`,
      modifications
    );
    return response.data;
  },

  delete: async (orderId: string): Promise<{ success: boolean; deletedId: string; message: string }> => {
    const encodedOrderId = encodeURIComponent(orderId);
    const response = await apiClient.delete<{ success: boolean; deletedId: string; message: string }>(
      `${API_ENDPOINTS.ORDERS}/${encodedOrderId}`
    );
    return response.data;
  },
};

