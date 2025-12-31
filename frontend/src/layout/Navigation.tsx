import React from 'react';
import { View } from '../shared/types';
import { Button } from '../shared/components/ui';

interface NavigationProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onViewChange }) => {
  return (
    <nav style={{ display: 'flex', gap: '12px' }}>
      <Button
        variant={currentView === 'products' ? 'primary' : 'secondary'}
        onClick={() => onViewChange('products')}
      >
        Products
      </Button>
      <Button
        variant={currentView === 'orders' ? 'primary' : 'secondary'}
        onClick={() => onViewChange('orders')}
      >
        Orders
      </Button>
    </nav>
  );
};

