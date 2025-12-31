import React from 'react';
import { Navigation } from './Navigation';
import { View } from '../shared/types';

interface HeaderProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onViewChange }) => {
  return (
    <header style={{
      marginBottom: '40px',
      paddingBottom: '24px',
      borderBottom: '2px solid #e1e3e5',
      backgroundColor: 'white',
      padding: '24px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    }}>
      <h1 style={{
        marginBottom: '20px',
        fontSize: '32px',
        fontWeight: '700',
        color: '#212529',
      }}>
        Order Management System
      </h1>
      <Navigation currentView={currentView} onViewChange={onViewChange} />
    </header>
  );
};

