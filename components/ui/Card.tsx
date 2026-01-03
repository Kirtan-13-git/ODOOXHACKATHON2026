import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className, onClick }) => {
  return (
    <div className={`bg-white shadow-md rounded-lg overflow-hidden ${className || ''}`} onClick={onClick}>
      {children}
    </div>
  );
};

export const CardHeader: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div className={`p-4 sm:p-6 border-b border-gray-200 ${className || ''}`}>
      {children}
    </div>
  );
};

export const CardContent: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div className={`p-4 sm:p-6 ${className || ''}`}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div className={`px-4 py-3 sm:px-6 bg-gray-50 border-t border-gray-200 ${className || ''}`}>
      {children}
    </div>
  );
};


export default Card;