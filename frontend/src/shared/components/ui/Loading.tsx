import React from 'react';

interface LoadingProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Loading: React.FC<LoadingProps> = ({ message = 'Loading...', size = 'md' }) => {
  const fontSize = size === 'sm' ? '14px' : size === 'lg' ? '20px' : '16px';

  return (
    <div style={{
      padding: '20px',
      textAlign: 'center',
      fontSize,
      color: '#6c757d',
    }}>
      {message}
    </div>
  );
};

