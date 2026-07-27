import React from 'react';
import { cn } from '@/lib/utils/cn';
import { ConfidenceTier } from '@/lib/types';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?: 'emerald' | 'amber' | 'slate' | 'indigo' | 'tier';
  tier?: ConfidenceTier;
  icon?: React.ReactNode;
}

export function Badge({
  children,
  className,
  variant = 'emerald',
  tier,
  icon,
  ...props
}: BadgeProps) {
  let colorStyles = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

  if (variant === 'amber') {
    colorStyles = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  } else if (variant === 'indigo') {
    colorStyles = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
  } else if (variant === 'slate') {
    colorStyles = 'bg-slate-800/80 text-slate-300 border-slate-700/60';
  } else if (variant === 'tier' && tier) {
    switch (tier) {
      case 'EXACT':
        colorStyles = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
        break;
      case 'HIGH':
        colorStyles = 'bg-teal-500/15 text-teal-300 border-teal-500/30';
        break;
      case 'MEDIUM':
        colorStyles = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
        break;
      case 'LOW':
      case 'UNMATCHED':
        colorStyles = 'bg-rose-500/15 text-rose-400 border-rose-500/30';
        break;
    }
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border tracking-wide uppercase',
        colorStyles,
        className
      )}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
