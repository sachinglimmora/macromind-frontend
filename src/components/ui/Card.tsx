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
  green: 'hover:border-emerald-300',
  blue: 'hover:border-blue-300',
  purple: 'hover:border-purple-300',
  amber: 'hover:border-amber-300',
  cyan: 'hover:border-cyan-300',
  red: 'hover:border-red-300',
};

const accentTopBar: Record<string, string> = {
  green: 'from-emerald-500 to-emerald-300',
  blue: 'from-blue-600 to-blue-400',
  purple: 'from-purple-600 to-purple-400',
  amber: 'from-amber-500 to-amber-300',
  cyan: 'from-cyan-600 to-cyan-400',
  red: 'from-red-600 to-red-400',
};

const accentTextColors: Record<string, string> = {
  green: 'text-emerald-700',
  blue: 'text-blue-700',
  purple: 'text-purple-700',
  amber: 'text-amber-700',
  cyan: 'text-cyan-700',
  red: 'text-red-700',
};

export default function Card({ title, subtitle, children, className, accent, id }: CardProps) {
  return (
    <div
      id={id}
      className={cn(
        'group relative overflow-hidden rounded-xl border border-[var(--border)] p-5',
        'shadow-[var(--shadow-card)] transition-all duration-300 ease-out',
        'hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-[2px] hover:border-[var(--border-strong)]',
        accent && accentBorderColors[accent],
        className
      )}
      style={{
        background:
          'linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%)',
      }}
    >
      {accent && (
        <span
          aria-hidden
          className={cn(
            'absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-80',
            accentTopBar[accent]
          )}
        />
      )}
      {(title || subtitle) && (
        <div className="mb-4">
          {title && (
            <h3
              className={cn(
                'text-[11px] font-bold tracking-[0.14em] uppercase',
                accent ? accentTextColors[accent] : 'text-[var(--text-muted)]'
              )}
            >
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-1 text-xs text-[var(--text-muted)]">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
