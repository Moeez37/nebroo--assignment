import React, { useState } from 'react';
import { useOrders } from '../hooks/useOrders';
import { Order } from '../../../shared/types';
import { ordersApi } from '../services/ordersApi';
import { getErrorMessage } from '../../../shared/utils/errorHandler';
import { Card } from '../../../shared/components/ui';
import { Button } from '../../../shared/components/ui';
import { Loading } from '../../../shared/components/ui';
import { ErrorMessage } from '../../../shared/components/ui';

interface OrderListProps {
  onSelectOrder: (order: Order) => void;
  refreshTrigger?: number;
}

export const OrderList: React.FC<OrderListProps> = ({ onSelectOrder, refreshTrigger }) => {
  const { orders, loading, error, refetch } = useOrders(refreshTrigger);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading) {
    return <Loading message="Loading orders..." />;
  }

  if (error) {
    return <ErrorMessage message={`Error: ${error}`} />;
  }

  if (orders.length === 0) {
    return <div style={{ padding: '20px' }}>No orders found.</div>;
  }

  const handleDeleteOrder = async (orderId: string, orderName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const confirmed = window.confirm(
      `Are you sure you want to delete ${orderName}? This action cannot be undone.`
    );
    
    if (!confirmed) {
      return;
    }

    try {
      setDeletingOrderId(orderId);
      setDeleteError(null);
      await ordersApi.delete(orderId);
      await refetch();
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      console.error('Error deleting order:', err);
    } finally {
      setDeletingOrderId(null);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Your Orders</h2>
      {deleteError && (
        <ErrorMessage message={`Error deleting order: ${deleteError}`} onDismiss={() => setDeleteError(null)} />
      )}
      {orders.map((order) => (
        <Card
          key={order.id}
          hover
          style={{
            marginBottom: '16px',
            cursor: 'pointer',
          }}
          onClick={() => onSelectOrder(order)}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
            <div>
              <h3 style={{ marginBottom: '4px' }}>Order {order.name}</h3>
              <div style={{ fontSize: '14px', color: '#666' }}>ID: {order.id.split('/').pop()}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                ${order.totalPriceSet.shopMoney.amount} {order.totalPriceSet.shopMoney.currencyCode}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <strong>Items:</strong>
            <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
              {order.lineItems.map((item) => (
                <li key={item.id} style={{ marginBottom: '4px' }}>
                  {item.title} x {item.quantity} - ${item.originalUnitPriceSet.shopMoney.amount} each
                  {item.discountAllocations && item.discountAllocations.length > 0 && (
                    <div style={{ marginTop: '4px', marginLeft: '16px' }}>
                      {item.discountAllocations
                        .filter((discount) => {
                          const discountValue = discount.discountApplication.value;
                          const discountAmount = parseFloat(discount.allocatedAmountSet.shopMoney.amount);
                          const isPercentage = discountValue?.percentage !== undefined;
                          return isPercentage
                            ? (discountValue?.percentage ?? 0) > 0
                            : discountAmount > 0;
                        })
                        .map((discount, idx) => {
                          const discountTitle = discount.discountApplication.title || 'Discount';
                          const discountValue = discount.discountApplication.value;
                          const discountAmount = discount.allocatedAmountSet.shopMoney.amount;
                          const isPercentage = discountValue?.percentage !== undefined;
                          const displayValue = isPercentage
                            ? `${discountValue.percentage}%`
                            : `$${discountAmount}`;
                          return (
                            <span
                              key={idx}
                              style={{
                                display: 'inline-block',
                                padding: '4px 8px',
                                marginRight: '8px',
                                marginTop: '4px',
                                backgroundColor: '#d4edda',
                                color: '#155724',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: '500',
                                border: '1px solid #c3e6cb',
                              }}
                            >
                              {discountTitle}: {displayValue}
                            </span>
                          );
                        })}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {order.tags && order.tags.length > 0 && (
            <div style={{ marginTop: '12px', fontSize: '12px', color: '#666' }}>
              Tags: {order.tags.join(', ')}
            </div>
          )}

          <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
            <Button
              variant="primary"
              size="sm"
              onClick={(e) => { e.stopPropagation(); onSelectOrder(order); }}
            >
              Modify Order
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={(e) => handleDeleteOrder(order.id, order.name, e)}
              disabled={deletingOrderId === order.id}
              isLoading={deletingOrderId === order.id}
            >
              {deletingOrderId === order.id ? 'Deleting...' : 'Delete Order'}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
};

