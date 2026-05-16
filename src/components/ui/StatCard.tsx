'use client';

import { cn } from '@/lib/utils';
import { formatPercent } from '@/lib/utils';
import MiniChart from './MiniChart';

interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  changePercent?: number;
  sparklineData?: number[];
  accentColor?: string;
  className?: string;
}

export default function StatCard({
  label,
  value,
  change,
  changePercent,
  sparklineData,
  accentColor,
  className,
}: StatCardProps) {
  const isPositive = (changePercent ?? change ?? 0) >= 0;

  return (
    <div
      className={cn(
        'group relative rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5',
        'transition-all duration-300 ease-out',
        'hover:bg-[var(--bg-card-hover)]',
        'hover:shadow-[0_0_20px_rgba(59,130,246,0.06)]',
        'backdrop-blur-sm bg-opacity-80',
        className
      )}
    >
      {/* Accent top line */}
      <div
        className="absolute top-0 left-3 right-3 h-px opacity-60"
        style={{
          background: accentColor
            ? `linear-gradient(90deg, transparent, ${accentColor}, transparent)`
            : isPositive
              ? 'linear-gradient(90deg, transparent, var(--accent-green), transparent)'
              : 'linear-gradient(90deg, transparent, var(--accent-red), transparent)',
        }}
      />

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-2">
            {label}
          </p>
          <p className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {value}
          </p>

          {(change !== undefined || changePercent !== undefined) && (
            <div className="mt-2 flex items-center gap-2">
              {change !== undefined && (
                <span
                  className={cn(
                    'text-sm font-medium',
                    isPositive ? 'text-emerald-400' : 'text-red-400'
                  )}
                >
                  {isPositive ? '+' : ''}
                  {change.toFixed(2)}
                </span>
              )}
              {changePercent !== undefined && (
                <span
                  className={cn(
                    'inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-semibold',
                    isPositive
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-red-500/10 text-red-400'
                  )}
                >
                  {formatPercent(changePercent)}
                </span>
              )}
            </div>
          )}
        </div>

        {sparklineData && sparklineData.length > 1 && (
          <div className="ml-3 flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
            <MiniChart
              data={sparklineData}
              color={accentColor}
              height={48}
              width={100}
            />
          </div>
        )}
      </div>
    </div>
  );
}
