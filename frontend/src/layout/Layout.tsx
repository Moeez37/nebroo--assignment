import React from 'react';
import { Header } from './Header';
import { View } from '../shared/types';

interface LayoutProps {
  currentView: View;
  onViewChange: (view: View) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onViewChange, children }) => {
  return (
    <div className="container">
      <Header currentView={currentView} onViewChange={onViewChange} />
      {children}
    </div>
  );
};

