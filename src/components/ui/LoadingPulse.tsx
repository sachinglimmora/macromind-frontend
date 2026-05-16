'use client';

import { cn } from '@/lib/utils';

interface LoadingPulseProps {
  className?: string;
  lines?: number;
  variant?: 'card' | 'stat' | 'chart' | 'text';
}

export default function LoadingPulse({ className, lines = 3, variant = 'card' }: LoadingPulseProps) {
  if (variant === 'stat') {
    return (
      <div
        className={cn(
          'rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5',
          className
        )}
      >
        <div className="mb-3 h-3 w-20 animate-pulse rounded bg-[var(--border)]" />
        <div className="mb-2 h-8 w-28 animate-pulse rounded bg-[var(--border)]" />
        <div className="h-3 w-16 animate-pulse rounded bg-[var(--border)]" />
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div
        className={cn(
          'rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5',
          className
        )}
      >
        <div className="mb-4 h-4 w-32 animate-pulse rounded bg-[var(--border)]" />
        <div className="h-40 w-full animate-pulse rounded bg-[var(--border)]" />
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className={cn('space-y-2', className)}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className="h-3 animate-pulse rounded bg-[var(--border)]"
            style={{ width: `${Math.max(40, 100 - i * 20)}%` }}
          />
        ))}
      </div>
    );
  }

  // Default card variant
  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5',
        className
      )}
    >
      <div className="mb-4 h-4 w-1/3 animate-pulse rounded bg-[var(--border)]" />
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className="h-3 animate-pulse rounded bg-[var(--border)]"
            style={{ width: `${Math.max(50, 100 - i * 15)}%` }}
          />
        ))}
      </div>
    </div>
  );
}
