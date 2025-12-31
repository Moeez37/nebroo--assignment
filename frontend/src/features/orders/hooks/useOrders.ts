import { useState, useEffect } from 'react';
import { ordersApi } from '../services/ordersApi';
import { Order } from '../../../shared/types';
import { LoadingState } from '../../../shared/types';

interface UseOrdersResult extends LoadingState {
  orders: Order[];
  refetch: () => Promise<void>;
}

export function useOrders(refreshTrigger?: number): UseOrdersResult {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await ordersApi.getAll();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [refreshTrigger]);

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
  };
}

