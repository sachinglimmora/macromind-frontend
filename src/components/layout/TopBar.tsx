'use client';

import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

interface TickerItem {
  label: string;
  value: string;
  change: number;
}

const marketTickers: TickerItem[] = [
  { label: 'S&P 500', value: '5,234.18', change: 0.45 },
  { label: 'NASDAQ', value: '16,428.82', change: -0.12 },
  { label: 'DOW', value: '39,150.33', change: 0.28 },
  { label: 'FTSE 100', value: '8,147.03', change: 0.31 },
  { label: 'NIKKEI', value: '38,460.08', change: -0.55 },
  { label: 'EUR/USD', value: '1.0845', change: 0.08 },
  { label: 'BTC/USD', value: '67,432.50', change: 2.14 },
  { label: 'ETH/USD', value: '3,245.80', change: 1.87 },
  { label: 'Gold', value: '2,338.40', change: 0.22 },
  { label: 'Crude Oil', value: '78.52', change: -1.03 },
  { label: 'VIX', value: '13.25', change: -3.42 },
  { label: 'US 10Y', value: '4.425%', change: 0.02 },
];

export default function TopBar() {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: 'America/New_York',
        }) + ' EST'
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Duplicate the ticker items for seamless loop
  const tickerContent = [...marketTickers, ...marketTickers];

  return (
    <div className="fixed top-0 left-[240px] right-0 z-30 flex h-9 items-center border-b border-[var(--border)] bg-[var(--bg-secondary)]/90 backdrop-blur-sm">
      {/* Scrolling ticker */}
      <div className="flex-1 overflow-hidden">
        <div className="flex animate-ticker whitespace-nowrap">
          {tickerContent.map((item, index) => (
            <span key={index} className="inline-flex items-center gap-1.5 px-4 text-xs">
              <span className="font-medium text-[var(--text-muted)]">{item.label}</span>
              <span className="font-semibold text-[var(--text-primary)]">{item.value}</span>
              <span
                className={
                  item.change >= 0
                    ? 'font-medium text-emerald-400'
                    : 'font-medium text-red-400'
                }
              >
                {item.change >= 0 ? '+' : ''}
                {item.change.toFixed(2)}%
              </span>
              <span className="text-[var(--border)] mx-1">|</span>
            </span>
          ))}
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3 border-l border-[var(--border)] px-4">
        <span className="text-xs font-mono font-medium text-[var(--text-muted)] whitespace-nowrap">
          {currentTime}
        </span>
        <button
          className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]"
          aria-label="Search"
        >
          <Search className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
