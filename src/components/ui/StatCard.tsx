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
        'group relative overflow-hidden rounded-xl border border-[var(--border)] p-5',
        'shadow-[var(--shadow-card)] transition-all duration-300 ease-out',
        'hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-[2px] hover:border-[var(--border-strong)]',
        className
      )}
      style={{
        background:
          'linear-gradient(180deg, #ffffff 0%, #fbfcfe 100%)',
      }}
    >
      {/* Accent top hairline */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] opacity-90"
        style={{
          background: accentColor
            ? `linear-gradient(90deg, transparent, ${accentColor} 25%, ${accentColor} 75%, transparent)`
            : isPositive
              ? 'linear-gradient(90deg, transparent, var(--accent-green) 25%, var(--accent-green) 75%, transparent)'
              : 'linear-gradient(90deg, transparent, var(--accent-red) 25%, var(--accent-red) 75%, transparent)',
        }}
      />

      {/* Soft inner glow on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: isPositive
            ? 'radial-gradient(circle at top right, rgba(4, 120, 87, 0.06), transparent 60%)'
            : 'radial-gradient(circle at top right, rgba(185, 28, 28, 0.05), transparent 60%)',
        }}
      />

      <div className="relative flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] mb-2">
            {label}
          </p>
          <p className="text-[26px] font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
            {value}
          </p>

          {(change !== undefined || changePercent !== undefined) && (
            <div className="mt-3 flex items-center gap-2">
              {change !== undefined && (
                <span
                  className={cn(
                    'text-sm font-semibold tabular-nums',
                    isPositive ? 'text-emerald-700' : 'text-red-700'
                  )}
                >
                  {isPositive ? '+' : ''}
                  {change.toFixed(2)}
                </span>
              )}
              {changePercent !== undefined && (
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded-md px-2 py-[2px] text-xs font-bold tabular-nums',
                    isPositive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  )}
                >
                  <span className="text-[10px]">{isPositive ? '▲' : '▼'}</span>
                  {formatPercent(changePercent).replace(/^[+-]/, '')}
                </span>
              )}
            </div>
          )}
        </div>

        {sparklineData && sparklineData.length > 1 && (
          <div className="ml-3 flex-shrink-0 opacity-90 group-hover:opacity-100 transition-opacity">
            <MiniChart
              data={sparklineData}
              color={accentColor}
              height={52}
              width={104}
            />
          </div>
        )}
      </div>
    </div>
  );
}
