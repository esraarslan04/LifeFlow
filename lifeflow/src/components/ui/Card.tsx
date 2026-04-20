import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  variant?: 'white' | 'glass' | 'primary';
  className?: string;
  key?: React.Key;
}

export default function Card({ children, className, variant = 'white', ...props }: CardProps) {
  const variants = {
    white: "bg-white border border-[#E5E5E5] shadow-sm",
    glass: "bg-white/40 backdrop-blur-md border border-white/20",
    primary: "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary-shadow)] border-transparent",
  };

  return (
    <div 
      className={cn("rounded-[28px] p-3 md:p-6 transition-all duration-300", variants[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
}
