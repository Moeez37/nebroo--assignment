import React, { useState, useEffect } from 'react';
import { ordersApi } from '../services/ordersApi';
import { Order, ModifyOrderRequest } from '../../../shared/types';
import { useProducts } from '../../products/hooks/useProducts';
import { getErrorMessage } from '../../../shared/utils/errorHandler';
import { Card } from '../../../shared/components/ui';
import { Button } from '../../../shared/components/ui';
import { ErrorMessage } from '../../../shared/components/ui';
import { SuccessMessage } from '../../../shared/components/ui';

interface OrderModifyProps {
  order: Order;
  onOrderModified: () => void;
  onCancel: () => void;
}

export const OrderModify: React.FC<OrderModifyProps> = ({ order, onOrderModified, onCancel }) => {
  const [action, setAction] = useState<'discount' | 'add-item' | 'remove-item'>('discount');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED_AMOUNT'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState<string>('');
  const [discountTitle, setDiscountTitle] = useState<string>('');
  const [selectedLineItemId, setSelectedLineItemId] = useState<string>('');
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { products } = useProducts();

  useEffect(() => {
    if (products.length > 0 && products[0].variants.length > 0) {
      setSelectedVariantId(products[0].variants[0].id);
    }
  }, [products]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let modifications: ModifyOrderRequest;

      if (action === 'discount') {
        if (!discountValue) {
          setError('Discount value is required');
          setLoading(false);
          return;
        }
        modifications = {
          action: 'apply-discount',
          discountType,
          value: discountValue,
          title: discountTitle || 'Discount',
        };
      } else if (action === 'remove-item') {
        if (!selectedLineItemId) {
          setError('Please select an item to remove');
          setLoading(false);
          return;
        }
        modifications = {
          action: 'remove-item',
          lineItemId: selectedLineItemId,
        };
      } else if (action === 'add-item') {
        if (!selectedVariantId) {
          setError('Please select a product variant');
          setLoading(false);
          return;
        }
        modifications = {
          action: 'add-item',
          variantId: selectedVariantId,
          quantity,
        };
      } else {
        setError('Invalid action');
        setLoading(false);
        return;
      }

      await ordersApi.modify(order.id, modifications);
      setSuccess('Order modified successfully!');
      setTimeout(() => {
        onOrderModified();
      }, 1500);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <h2 style={{ marginBottom: '20px' }}>Modify Order {order.name}</h2>

      {order.lineItems.some((item) => {
        if (!item.discountAllocations || item.discountAllocations.length === 0) return false;
        return item.discountAllocations.some((discount) => {
          const discountValue = discount.discountApplication.value;
          const discountAmount = parseFloat(discount.allocatedAmountSet.shopMoney.amount);
          const isPercentage = discountValue?.percentage !== undefined;
          return isPercentage
            ? (discountValue?.percentage ?? 0) > 0
            : discountAmount > 0;
        });
      }) && (
        <div style={{
          marginBottom: '20px',
          padding: '16px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #dee2e6',
        }}>
          <h3 style={{ marginBottom: '12px', fontSize: '16px', fontWeight: '600' }}>Applied Discounts</h3>
          {order.lineItems.map((item) =>
            item.discountAllocations
              ?.filter((discount) => {
                const discountValue = discount.discountApplication.value;
                const discountAmount = parseFloat(discount.allocatedAmountSet.shopMoney.amount);
                const isPercentage = discountValue?.percentage !== undefined;
                return isPercentage
                  ? (discountValue?.percentage ?? 0) > 0
                  : discountAmount > 0;
              })
              .map((discount, index) => {
                const discountTitle = discount.discountApplication.title || 'Discount';
                const discountValue = discount.discountApplication.value;
                const discountAmount = discount.allocatedAmountSet.shopMoney.amount;
                const isPercentage = discountValue?.percentage !== undefined;
                const displayValue = isPercentage
                  ? `${discountValue.percentage}%`
                  : `$${discountAmount}`;

                const originalIndex = item.discountAllocations!.findIndex((d) => d === discount);

                return (
                  <div
                    key={`${item.id}-${index}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px',
                      marginBottom: '8px',
                      backgroundColor: 'white',
                      borderRadius: '6px',
                      border: '1px solid #dee2e6',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                        {discountTitle} - {displayValue}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6c757d' }}>
                        Applied to: {item.title} x {item.quantity}
                      </div>
                    </div>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={async (e) => {
                        e.preventDefault();
                        setLoading(true);
                        setError(null);
                        try {
                          await ordersApi.modify(order.id, {
                            action: 'remove-discount',
                            lineItemId: item.id,
                            discountApplicationIndex: originalIndex,
                          });
                          setSuccess('Discount removed successfully!');
                          setTimeout(() => {
                            onOrderModified();
                          }, 1500);
                        } catch (err) {
                          setError(getErrorMessage(err));
                        } finally {
                          setLoading(false);
                        }
                      }}
                      disabled={loading}
                    >
                      ×
                    </Button>
                  </div>
                );
              })
          )}
        </div>
      )}

      {error && <ErrorMessage message={error} onDismiss={() => setError(null)} />}
      {success && <SuccessMessage message={success} />}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            Action:
          </label>
          <select
            value={action}
            onChange={(e) => setAction(e.target.value as 'discount' | 'add-item' | 'remove-item')}
            style={{ width: '100%', padding: '8px' }}
          >
            <option value="discount">Apply Discount</option>
            <option value="add-item">Add Item</option>
            <option value="remove-item">Remove Item</option>
          </select>
        </div>

        {action === 'discount' && (
          <>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Discount Type:
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'PERCENTAGE' | 'FIXED_AMOUNT')}
                style={{ width: '100%', padding: '8px' }}
              >
                <option value="PERCENTAGE">Percentage</option>
                <option value="FIXED_AMOUNT">Fixed Amount</option>
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Discount Value {discountType === 'PERCENTAGE' ? '(%)' : '($)'}:
              </label>
              <input
                type="text"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder={discountType === 'PERCENTAGE' ? 'e.g., 10' : 'e.g., 5.00'}
                style={{ width: '100%', padding: '8px' }}
                required
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Discount Title (optional):
              </label>
              <input
                type="text"
                value={discountTitle}
                onChange={(e) => setDiscountTitle(e.target.value)}
                placeholder="e.g., Summer Sale"
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
          </>
        )}

        {action === 'remove-item' && (
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Select Item to Remove:
            </label>
            <select
              value={selectedLineItemId}
              onChange={(e) => setSelectedLineItemId(e.target.value)}
              style={{ width: '100%', padding: '8px' }}
              required
            >
              <option value="">-- Select Item --</option>
              {order.lineItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} x {item.quantity} - ${item.originalUnitPriceSet.shopMoney.amount} each
                </option>
              ))}
            </select>
          </div>
        )}

        {action === 'add-item' && (
          <>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Select Product Variant:
              </label>
              <select
                value={selectedVariantId}
                onChange={(e) => setSelectedVariantId(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
                required
              >
                <option value="">-- Select Variant --</option>
                {products.map((product) =>
                  product.variants.map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {product.title} - {variant.title} - ${variant.price}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Quantity:
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                style={{ width: '100%', padding: '8px' }}
                required
              />
            </div>
          </>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            type="submit"
            disabled={loading}
            isLoading={loading}
            fullWidth
          >
            {loading ? 'Processing...' : 'Apply Modification'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            fullWidth
          >
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
};

