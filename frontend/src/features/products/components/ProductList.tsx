import React from 'react';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from './ProductCard';
import { Loading } from '../../../shared/components/ui';
import { ErrorMessage } from '../../../shared/components/ui';

interface ProductListProps {
  onAddToOrder: (variantId: string, quantity: number, variantTitle: string, price: string) => void;
}

export const ProductList: React.FC<ProductListProps> = ({ onAddToOrder }) => {
  const { products, loading, error } = useProducts();

  if (loading) {
    return <Loading message="Loading products..." />;
  }

  if (error) {
    return <ErrorMessage message={`Error: ${error}`} />;
  }

  if (products.length === 0) {
    return <div style={{ padding: '20px' }}>No products found.</div>;
  }

  return (
    <div>
      <div style={{
        marginBottom: '32px',
        paddingBottom: '16px',
        borderBottom: '2px solid #e1e3e5',
      }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#212529',
          marginBottom: '8px',
        }}>
          Products
        </h2>
        <p style={{
          fontSize: '16px',
          color: '#6c757d',
        }}>
          Select options and add items to your order
        </p>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '24px',
        alignItems: 'stretch',
      }}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToOrder={onAddToOrder}
          />
        ))}
      </div>
    </div>
  );
};

