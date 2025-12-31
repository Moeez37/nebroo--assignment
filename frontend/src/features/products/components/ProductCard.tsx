import React, { useState, useMemo } from 'react';
import { Product } from '../../../shared/types';
import { Card } from '../../../shared/components/ui';
import { Button } from '../../../shared/components/ui';

interface ProductCardProps {
  product: Product;
  onAddToOrder: (variantId: string, quantity: number, variantTitle: string, price: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToOrder }) => {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<number>(1);

  const userFacingOptions = useMemo(() => {
    return product.options.filter((option) => option.name.toLowerCase() !== 'title');
  }, [product.options]);

  const selectedVariant = useMemo(() => {
    if (product.variants.length === 0) return null;
    
    if (userFacingOptions.length === 0) {
      return product.variants[0];
    }

    const allOptionsSelected = userFacingOptions.every(
      (option) => selectedOptions[option.name]
    );

    if (!allOptionsSelected) {
      return null;
    }

    return product.variants.find((variant) => {
      return userFacingOptions.every((option) => {
        const selectedValue = selectedOptions[option.name];
        return variant.selectedOptions.some(
          (opt) => opt.name === option.name && opt.value === selectedValue
        );
      });
    }) || null;
  }, [product, selectedOptions, userFacingOptions]);

  const getAvailableValues = (optionName: string): string[] => {
    if (userFacingOptions.length === 0) return [];

    const optionIndex = userFacingOptions.findIndex((opt) => opt.name === optionName);
    if (optionIndex === 0) {
      return userFacingOptions[0].values;
    }

    const filteredVariants = product.variants.filter((variant) => {
      return userFacingOptions.slice(0, optionIndex).every((prevOption) => {
        const selectedValue = selectedOptions[prevOption.name];
        return variant.selectedOptions.some(
          (opt) => opt.name === prevOption.name && opt.value === selectedValue
        );
      });
    });

    const availableValues = new Set<string>();
    filteredVariants.forEach((variant) => {
      const option = variant.selectedOptions.find((opt) => opt.name === optionName);
      if (option) {
        availableValues.add(option.value);
      }
    });

    return Array.from(availableValues);
  };

  const handleOptionChange = (optionName: string, value: string) => {
    setSelectedOptions((prev) => {
      const newOptions = { ...prev, [optionName]: value };
      const optionIndex = userFacingOptions.findIndex((opt) => opt.name === optionName);
      userFacingOptions.slice(optionIndex + 1).forEach((opt) => {
        delete newOptions[opt.name];
      });
      return newOptions;
    });
  };

  const handleAdd = () => {
    if (selectedVariant && quantity > 0) {
      onAddToOrder(
        selectedVariant.id,
        quantity,
        selectedVariant.title,
        selectedVariant.price
      );
      setQuantity(1);
      setSelectedOptions({});
    }
  };

  const isVariantAvailable = selectedVariant !== null;
  const isOutOfStock = selectedVariant?.inventoryQuantity === 0;
  const canAddToCart = isVariantAvailable && !isOutOfStock && quantity > 0;

  return (
    <Card hover>
      <div style={{ flex: '1 0 auto' }}>
        <h3 style={{
          marginBottom: '16px',
          fontSize: '20px',
          fontWeight: '600',
          color: '#212529',
          minHeight: '48px',
        }}>
          {product.title}
        </h3>

        {userFacingOptions.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            {userFacingOptions.map((option, index) => {
              const availableValues = getAvailableValues(option.name);
              const isDisabled = index > 0 && !userFacingOptions.slice(0, index).every(
                (opt) => selectedOptions[opt.name]
              );

              return (
                <div key={option.name} style={{ marginBottom: '16px' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#495057',
                  }}>
                    {option.name}
                    {selectedOptions[option.name] && (
                      <span style={{ marginLeft: '8px', color: '#6c757d', fontWeight: '400' }}>
                        : {selectedOptions[option.name]}
                      </span>
                    )}
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {availableValues.map((value) => {
                      const isSelected = selectedOptions[option.name] === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => !isDisabled && handleOptionChange(option.name, value)}
                          disabled={isDisabled}
                          style={{
                            padding: '10px 16px',
                            border: `2px solid ${isSelected ? '#007bff' : '#dee2e6'}`,
                            borderRadius: '6px',
                            backgroundColor: isSelected ? '#007bff' : 'white',
                            color: isSelected ? 'white' : '#495057',
                            cursor: isDisabled ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                            fontWeight: isSelected ? '600' : '400',
                            transition: 'all 0.2s ease',
                            opacity: isDisabled ? 0.5 : 1,
                          }}
                          onMouseEnter={(e) => {
                            if (!isDisabled && !isSelected) {
                              e.currentTarget.style.borderColor = '#007bff';
                              e.currentTarget.style.backgroundColor = '#f8f9fa';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isDisabled && !isSelected) {
                              e.currentTarget.style.borderColor = '#dee2e6';
                              e.currentTarget.style.backgroundColor = 'white';
                            }
                          }}
                        >
                          {value}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{
          marginBottom: '20px',
          padding: '12px',
          backgroundColor: '#f8f9fa',
          borderRadius: '6px',
          minHeight: '80px',
        }}>
          {selectedVariant ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: '#212529',
                  marginBottom: '4px',
                }}>
                  ${selectedVariant.price}
                </div>
                {selectedVariant.inventoryQuantity >= 0 && (
                  <div style={{
                    fontSize: '14px',
                    color: selectedVariant.inventoryQuantity > 0 ? '#28a745' : '#dc3545',
                  }}>
                    {selectedVariant.inventoryQuantity > 0
                      ? `${selectedVariant.inventoryQuantity} in stock`
                      : 'Out of stock'}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{
              fontSize: '14px',
              color: '#6c757d',
              display: 'flex',
              alignItems: 'center',
              height: '100%',
            }}>
              Select options to see price
            </div>
          )}
        </div>

        <div style={{
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minHeight: '40px',
        }}>
          <label style={{ fontSize: '14px', fontWeight: '600', color: '#495057' }}>
            Quantity:
          </label>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            overflow: 'hidden',
          }}>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              style={{
                padding: '8px 12px',
                border: 'none',
                backgroundColor: '#f8f9fa',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                color: '#495057',
              }}
            >
              −
            </button>
            <input
              type="number"
              min="1"
              max={selectedVariant?.inventoryQuantity || undefined}
              value={quantity}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 1;
                const max = selectedVariant?.inventoryQuantity;
                setQuantity(max !== undefined ? Math.min(val, max) : val);
              }}
              style={{
                width: '60px',
                padding: '8px',
                border: 'none',
                textAlign: 'center',
                fontSize: '16px',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={() => {
                const max = selectedVariant?.inventoryQuantity;
                if (max !== undefined) {
                  setQuantity((q) => Math.min(q + 1, max));
                } else {
                  setQuantity((q) => q + 1);
                }
              }}
              disabled={selectedVariant?.inventoryQuantity !== undefined && quantity >= selectedVariant.inventoryQuantity}
              style={{
                padding: '8px 12px',
                border: 'none',
                backgroundColor: '#f8f9fa',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                color: '#495057',
              }}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: '20px' }}>
        <Button
          onClick={handleAdd}
          disabled={!canAddToCart}
          fullWidth
        >
          {!isVariantAvailable
            ? 'Select options'
            : isOutOfStock
            ? 'Out of stock'
            : 'Add to Order'}
        </Button>
      </div>
    </Card>
  );
};

