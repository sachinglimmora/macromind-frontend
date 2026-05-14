'use client';

import { cn } from '@/lib/utils';

interface LoadingPulseProps {
  className?: string;
  lines?: number;
  variant?: 'card' | 'stat' | 'chart' | 'text';
}

const skeleton = 'animate-pulse rounded bg-slate-200/70';

export default function LoadingPulse({ className, lines = 3, variant = 'card' }: LoadingPulseProps) {
  if (variant === 'stat') {
    return (
      <div
        className={cn(
          'rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow-card)]',
          className
        )}
      >
        <div className={cn('mb-3 h-3 w-20', skeleton)} />
        <div className={cn('mb-2 h-8 w-28', skeleton)} />
        <div className={cn('h-3 w-16', skeleton)} />
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div
        className={cn(
          'rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-[var(--shadow-card)]',
          className
        )}
      >
        <div className={cn('mb-4 h-4 w-32', skeleton)} />
        <div className={cn('h-40 w-full', skeleton)} />
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className={cn('space-y-2', className)}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn('h-3', skeleton)}
            style={{ width: `${Math.max(40, 100 - i * 20)}%` }}
          />
        ))}
      </div>
    );
  }

  // Default: full-page spinner used by most pages
  return (
    <div className={cn('flex min-h-[60vh] items-center justify-center', className)}>
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 rounded-full border-[3px] border-slate-200" />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-blue-600 animate-spin" />
        </div>
        <p className="text-sm font-medium text-[var(--text-muted)] tracking-wide">
          Loading market data…
        </p>
      </div>
    </div>
  );
}
