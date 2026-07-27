import React from 'react';
import { cn } from '@/lib/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'gradient' | 'bordered';
  hoverGlow?: boolean;
}

export function Card({
  children,
  className,
  variant = 'glass',
  hoverGlow = true,
  ...props
}: CardProps) {
  const baseStyles = 'rounded-2xl transition-all duration-300 relative overflow-hidden';

  const variants = {
    default: 'bg-slate-900/90 border border-slate-800 text-slate-100 shadow-xl',
    glass:
      'bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 text-slate-100 shadow-xl shadow-slate-950/40',
    gradient:
      'bg-gradient-to-b from-slate-900/90 to-slate-950/90 border border-emerald-500/20 text-slate-100 shadow-2xl',
    bordered:
      'bg-slate-950 border border-slate-800 text-slate-100 shadow-md hover:border-slate-700',
  };

  const hoverStyles = hoverGlow
    ? 'hover:border-emerald-500/40 hover:shadow-emerald-500/5 hover:-translate-y-0.5'
    : '';

  return (
    <div
      className={cn(baseStyles, variants[variant], hoverStyles, className)}
      {...props}
    >
      {children}
    </div>
  );
}
