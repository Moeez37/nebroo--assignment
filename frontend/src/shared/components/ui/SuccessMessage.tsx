import React from 'react';

interface SuccessMessageProps {
  message: string;
  onDismiss?: () => void;
}

export const SuccessMessage: React.FC<SuccessMessageProps> = ({ message, onDismiss }) => {
  return (
    <div style={{
      padding: '16px',
      backgroundColor: '#d4edda',
      border: '1px solid #c3e6cb',
      borderRadius: '6px',
      marginBottom: '20px',
      color: '#155724',
      fontSize: '14px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <span>{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
            color: '#155724',
            padding: '0 8px',
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};

