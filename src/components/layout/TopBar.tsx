'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Search, Bell, Menu } from 'lucide-react';
import { useCommandPalette } from './CommandPalette';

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

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/dashboard': 'Markets Overview',
  '/markets': 'Markets',
  '/portfolio': 'Portfolio',
  '/risk': 'Risk Radar',
  '/terminal': 'AI Terminal',
  '/scenarios': 'Scenarios',
  '/knowledge': 'Knowledge Graph',
  '/reports': 'Reports',
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  // Find best matching prefix
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] && PAGE_TITLES[`/${segments[0]}`]) return PAGE_TITLES[`/${segments[0]}`];
  return 'Glimmora MacroMind';
}

export default function TopBar() {
  const [currentTime, setCurrentTime] = useState('');
  const pathname = usePathname();
  const palette = useCommandPalette();
  const pageTitle = getPageTitle(pathname);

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

  const toggleSidebar = () => {
    window.dispatchEvent(new Event('glimmora:toggle-sidebar'));
  };

  // Duplicate the ticker items for seamless loop
  const tickerContent = [...marketTickers, ...marketTickers];

  return (
    <div
      className="fixed top-0 left-0 right-0 lg:left-[240px] z-30 flex h-9 items-center text-white"
      style={{
        background:
          'linear-gradient(90deg, var(--chrome-bg) 0%, var(--chrome-bg-2) 100%)',
        borderBottom: '1px solid var(--chrome-border)',
        boxShadow: '0 1px 4px rgba(11, 20, 36, 0.18)',
      }}
    >
      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={toggleSidebar}
        className="ml-2 flex h-7 w-7 items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        aria-label="Toggle navigation"
        title="Toggle navigation"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Page title (visible on larger screens — useful orientation cue) */}
      <div className="hidden md:flex items-center gap-2 ml-3 mr-2">
        <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-white/95">
          {pageTitle}
        </span>
        <span className="h-3.5 w-px bg-white/15" />
      </div>

      {/* Bloomberg-orange leading marker */}
      <div className="ml-2 mr-1 flex items-center gap-1.5">
        <span
          className="h-1.5 w-1.5 rounded-full animate-pulse-live"
          style={{
            background: 'var(--accent-orange)',
            boxShadow: '0 0 6px rgba(234, 88, 12, 0.7)',
          }}
        />
        <span className="text-[10px] font-bold tracking-[0.20em] uppercase" style={{ color: '#fb923c' }}>
          Live
        </span>
      </div>
      <span className="mx-2 h-4 w-px bg-white/15" />

      {/* Scrolling ticker */}
      <div className="flex-1 overflow-hidden">
        <div className="flex animate-ticker whitespace-nowrap">
          {tickerContent.map((item, index) => (
            <span key={index} className="inline-flex items-center gap-1.5 px-4 text-xs tabular-nums">
              <span className="font-semibold tracking-wide text-white/55">{item.label}</span>
              <span className="font-bold text-white">{item.value}</span>
              <span
                className={
                  item.change >= 0
                    ? 'font-semibold text-emerald-300'
                    : 'font-semibold text-red-300'
                }
              >
                {item.change >= 0 ? '▲' : '▼'}{Math.abs(item.change).toFixed(2)}%
              </span>
              <span className="text-white/15 mx-1">|</span>
            </span>
          ))}
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 border-l border-white/15 px-3">
        <span className="hidden sm:inline text-[11px] font-mono font-semibold text-white/85 whitespace-nowrap tabular-nums">
          {currentTime}
        </span>
        <button
          type="button"
          onClick={() => palette?.open()}
          className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] px-2 py-[3px] text-[11px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)]/60"
          aria-label="Open quick search"
          title="Quick search (Ctrl/⌘ + K)"
        >
          <Search className="h-3 w-3" />
          <span>Search</span>
          <kbd className="rounded border border-white/20 bg-white/[0.05] px-1 py-px text-[9px] font-bold text-white/85">
            ⌘K
          </kbd>
        </button>
        <button
          type="button"
          onClick={() => palette?.open()}
          className="md:hidden flex h-6 w-6 items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Open quick search"
          title="Quick search"
        >
          <Search className="h-3.5 w-3.5" />
        </button>
        <button
          className="flex h-6 w-6 items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Notifications"
          title="Notifications"
          type="button"
        >
          <Bell className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
