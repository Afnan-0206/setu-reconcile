import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Badge } from './Badge';

interface SectionTitleProps {
  badge?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  className?: string;
}

export function SectionTitle({
  badge,
  title,
  subtitle,
  center = true,
  className,
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 mb-12 sm:mb-16',
        center && 'items-center text-center',
        className
      )}
    >
      {badge && (
        <Badge variant="emerald" className="self-center">
          {badge}
        </Badge>
      )}
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="max-w-2xl text-base sm:text-lg text-slate-400 font-normal leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
