'use client';

import { cn } from '@/lib/utils';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  accent?: 'green' | 'blue' | 'purple' | 'amber' | 'cyan' | 'red';
  id?: string;
}

const accentBorderColors: Record<string, string> = {
  green: 'hover:border-emerald-500/40',
  blue: 'hover:border-blue-500/40',
  purple: 'hover:border-purple-500/40',
  amber: 'hover:border-amber-500/40',
  cyan: 'hover:border-cyan-500/40',
  red: 'hover:border-red-500/40',
};

const accentGlowColors: Record<string, string> = {
  green: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.08)]',
  blue: 'hover:shadow-[0_0_20px_rgba(59,130,246,0.08)]',
  purple: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.08)]',
  amber: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.08)]',
  cyan: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.08)]',
  red: 'hover:shadow-[0_0_20px_rgba(239,68,68,0.08)]',
};

const accentTextColors: Record<string, string> = {
  green: 'text-emerald-400',
  blue: 'text-blue-400',
  purple: 'text-purple-400',
  amber: 'text-amber-400',
  cyan: 'text-cyan-400',
  red: 'text-red-400',
};

export default function Card({ title, subtitle, children, className, accent, id }: CardProps) {
  return (
    <div
      id={id}
      className={cn(
        'rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5',
        'transition-all duration-300 ease-out',
        'hover:bg-[var(--bg-card-hover)]',
        'backdrop-blur-sm bg-opacity-80',
        accent && accentBorderColors[accent],
        accent && accentGlowColors[accent],
        className
      )}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && (
            <h3
              className={cn(
                'text-sm font-semibold tracking-wide uppercase',
                accent ? accentTextColors[accent] : 'text-[var(--text-secondary)]'
              )}
            >
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
