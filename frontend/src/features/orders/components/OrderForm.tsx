import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { ordersApi } from '../services/ordersApi';
import { CreateOrderRequest } from '../../../shared/types';
import { getErrorMessage } from '../../../shared/utils/errorHandler';
import { Card } from '../../../shared/components/ui';
import { Button } from '../../../shared/components/ui';
import { ErrorMessage } from '../../../shared/components/ui';
import { SuccessMessage } from '../../../shared/components/ui';

interface OrderItem {
  variantId: string;
  quantity: number;
  variantTitle: string;
  price: string;
}

interface OrderFormProps {
  onOrderCreated: () => void;
}

export interface OrderFormRef {
  addItem: (variantId: string, quantity: number, variantTitle: string, price: string) => void;
}

export const OrderForm = forwardRef<OrderFormRef, OrderFormProps>(({ onOrderCreated }, ref) => {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const addItem = (variantId: string, quantity: number, variantTitle: string, price: string) => {
    const existingItem = items.find((item) => item.variantId === variantId);
    
    if (existingItem) {
      setItems(items.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      setItems([...items, { variantId, quantity, variantTitle, price }]);
    }
  };

  const handleRemoveItem = (variantId: string) => {
    setItems(items.filter((item) => item.variantId !== variantId));
  };

  const handleUpdateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(variantId);
    } else {
      setItems(items.map((item) =>
        item.variantId === variantId ? { ...item, quantity } : item
      ));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      setError('Please add at least one item to the order');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const orderData: CreateOrderRequest = {
        lineItems: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      };

      await ordersApi.create(orderData);
      setSuccess('Order created successfully!');
      setItems([]);
      setTimeout(() => {
        onOrderCreated();
      }, 1500);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    addItem,
  }));

  const total = items.reduce((sum, item) => {
    return sum + parseFloat(item.price) * item.quantity;
  }, 0);

  return (
    <Card style={{ marginBottom: '32px' }}>
      <h2 style={{
        marginBottom: '24px',
        fontSize: '24px',
        fontWeight: '700',
        color: '#212529',
      }}>
        Create Order
      </h2>

      {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}
      {success && <SuccessMessage message={success} />}

      {items.length > 0 && (
        <div style={{
          marginBottom: '24px',
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
        }}>
          <h3 style={{
            marginBottom: '16px',
            fontSize: '18px',
            fontWeight: '600',
            color: '#212529',
          }}>
            Order Items
          </h3>
          {items.map((item) => (
            <div
              key={item.variantId}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                marginBottom: '12px',
                backgroundColor: 'white',
                borderRadius: '6px',
                border: '1px solid #e1e3e5',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#212529',
                  marginBottom: '4px',
                }}>
                  {item.variantTitle}
                </div>
                <div style={{
                  fontSize: '14px',
                  color: '#6c757d',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  ${item.price} ×
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleUpdateQuantity(item.variantId, parseInt(e.target.value) || 1)}
                    style={{
                      width: '60px',
                      padding: '4px 8px',
                      border: '1px solid #dee2e6',
                      borderRadius: '4px',
                      textAlign: 'center',
                      fontSize: '14px',
                    }}
                  />
                  = <strong style={{ color: '#212529' }}>${(parseFloat(item.price) * item.quantity).toFixed(2)}</strong>
                </div>
              </div>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleRemoveItem(item.variantId)}
              >
                Remove
              </Button>
            </div>
          ))}
          <div style={{
            marginTop: '16px',
            paddingTop: '16px',
            borderTop: '2px solid #dee2e6',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#212529',
            }}>
              Total:
            </span>
            <span style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#007bff',
            }}>
              ${total.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <Button
          type="submit"
          disabled={loading || items.length === 0}
          isLoading={loading}
          fullWidth
        >
          {loading ? 'Creating Order...' : 'Create Order'}
        </Button>
      </form>
    </Card>
  );
});

