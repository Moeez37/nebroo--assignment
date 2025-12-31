import React, { useState, useRef } from 'react';
import { ProductList } from '../features/products';
import { OrderForm, OrderFormRef, OrderList, OrderModify } from '../features/orders';
import { Layout } from '../layout';
import { Order, View } from '../shared/types';
import '../App.css';

function App() {
  const [currentView, setCurrentView] = useState<View>('products');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const orderFormRef = useRef<OrderFormRef | null>(null);

  const handleAddToOrder = (variantId: string, quantity: number, variantTitle: string, price: string) => {
    if (orderFormRef.current) {
      orderFormRef.current.addItem(variantId, quantity, variantTitle, price);
    }
  };

  const handleOrderCreated = () => {
    setRefreshTrigger((prev) => prev + 1);
    setCurrentView('orders');
  };

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    setCurrentView('modify');
  };

  const handleOrderModified = () => {
    setRefreshTrigger((prev) => prev + 1);
    setSelectedOrder(null);
    setCurrentView('orders');
  };

  const handleCancelModify = () => {
    setSelectedOrder(null);
    setCurrentView('orders');
  };

  const handleViewChange = (view: View) => {
    setCurrentView(view);
    setSelectedOrder(null);
  };

  return (
    <Layout currentView={currentView} onViewChange={handleViewChange}>
      {currentView === 'products' && (
        <div>
          <OrderForm ref={orderFormRef} onOrderCreated={handleOrderCreated} />
          <ProductList onAddToOrder={handleAddToOrder} />
        </div>
      )}

      {currentView === 'orders' && (
        <div>
          <OrderList
            onSelectOrder={handleSelectOrder}
            refreshTrigger={refreshTrigger}
          />
        </div>
      )}

      {currentView === 'modify' && selectedOrder && (
        <div>
          <OrderModify
            order={selectedOrder}
            onOrderModified={handleOrderModified}
            onCancel={handleCancelModify}
          />
        </div>
      )}
    </Layout>
  );
}

export default App;

