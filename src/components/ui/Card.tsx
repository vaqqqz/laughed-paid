import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export const Card = ({ children, className = '', onClick, hoverable = false }: CardProps) => {
  return (
    <div
      onClick={onClick}
      className={`bg-[#1A1A1A] border border-gray-800 rounded-xl p-4 sm:p-6 ${hoverable ? 'cursor-pointer transition-transform hover:scale-[1.01]' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
