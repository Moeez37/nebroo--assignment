import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', style, hover = false }) => {
  const baseStyles: React.CSSProperties = {
    border: '1px solid #e1e3e5',
    borderRadius: '12px',
    padding: '24px',
    backgroundColor: 'white',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: hover ? 'box-shadow 0.2s ease' : 'none',
    ...style,
  };

  return (
    <div
      className={className}
      style={baseStyles}
      onMouseEnter={hover ? (e) => {
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
      } : undefined}
      onMouseLeave={hover ? (e) => {
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
      } : undefined}
    >
      {children}
    </div>
  );
};

