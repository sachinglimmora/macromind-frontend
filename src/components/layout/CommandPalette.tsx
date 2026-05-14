'use client';

import { useEffect, useState, useRef, useMemo, createContext, useContext, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingUp,
  Terminal,
  FlaskConical,
  Network,
  Shield,
  Briefcase,
  FileText,
  Search,
  CornerDownLeft,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

type IconType = React.ComponentType<{ className?: string }>;

interface CommandItem {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: IconType;
  keywords: string[];
}

const COMMANDS: CommandItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Overview of markets and intelligence modules',
    href: '/',
    icon: LayoutDashboard,
    keywords: ['home', 'overview', 'start'],
  },
  {
    id: 'markets',
    label: 'Markets',
    description: 'Indices, forex, crypto and commodities table',
    href: '/markets',
    icon: TrendingUp,
    keywords: ['stocks', 'forex', 'crypto', 'commodities', 'prices', 'tickers'],
  },
  {
    id: 'terminal',
    label: 'AI Terminal',
    description: 'Natural language financial intelligence queries',
    href: '/terminal',
    icon: Terminal,
    keywords: ['chat', 'ai', 'query', 'ask', 'analysis'],
  },
  {
    id: 'scenarios',
    label: 'Scenario Simulator',
    description: 'Run what-if macro economic simulations',
    href: '/scenarios',
    icon: FlaskConical,
    keywords: ['simulate', 'stress test', 'what if', 'recession', 'shock'],
  },
  {
    id: 'knowledge',
    label: 'Knowledge Graph',
    description: 'Explore interconnected financial entities',
    href: '/knowledge',
    icon: Network,
    keywords: ['entities', 'graph', 'connections', 'companies'],
  },
  {
    id: 'risk',
    label: 'Risk Radar',
    description: 'Real-time geopolitical and financial risk monitoring',
    href: '/risk',
    icon: Shield,
    keywords: ['risk', 'alerts', 'monitoring', 'radar'],
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    description: 'AI-powered portfolio analysis and recommendations',
    href: '/portfolio',
    icon: Briefcase,
    keywords: ['holdings', 'positions', 'allocation', 'pnl'],
  },
  {
    id: 'reports',
    label: 'Reports',
    description: 'Macro intelligence briefing and analysis',
    href: '/reports',
    icon: FileText,
    keywords: ['briefing', 'report', 'macro', 'analyst'],
  },
];

// ─── Context for opening the palette from anywhere (e.g. TopBar) ──────────
interface CommandPaletteCtx {
  open: () => void;
}
const Ctx = createContext<CommandPaletteCtx | null>(null);
export function useCommandPalette() {
  return useContext(Ctx);
}

export default function CommandPalette({ children }: { children?: React.ReactNode }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const open = useCallback(() => {
    setQuery('');
    setActiveIndex(0);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  // Global keyboard shortcuts: Cmd/Ctrl + K to open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Autofocus input when palette opens
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter((c) => {
      const hay = `${c.label} ${c.description} ${c.keywords.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  // Reset highlight when query changes
  useEffect(() => { setActiveIndex(0); }, [query]);

  const handleSelect = useCallback((item: CommandItem) => {
    router.push(item.href);
    setIsOpen(false);
  }, [router]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filtered[activeIndex];
      if (item) handleSelect(item);
    } else if (e.key === 'Escape') {
      close();
    }
  };

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[10vh] animate-fade-in-up"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[rgba(11,20,36,0.55)] backdrop-blur-sm"
            aria-hidden
          />

          {/* Panel */}
          <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-[var(--shadow-lg)]">
            {/* Top stripe */}
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{
                background:
                  'linear-gradient(90deg, var(--accent-orange) 0%, #f59e0b 50%, var(--accent-orange) 100%)',
              }}
            />

            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Jump to page or search…"
                className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:outline-none"
                aria-label="Search commands"
              />
              <kbd className="hidden sm:inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-[var(--text-muted)]">No matches for &ldquo;{query}&rdquo;.</p>
                  <p className="mt-1 text-xs text-[var(--text-faint)]">Try a different keyword.</p>
                </div>
              ) : (
                filtered.map((item, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(i)}
                      onClick={() => handleSelect(item)}
                      className={
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ' +
                        (isActive ? 'bg-blue-50' : 'hover:bg-slate-50')
                      }
                    >
                      <div
                        className={
                          'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border ' +
                          (isActive
                            ? 'border-blue-300 bg-white text-blue-700'
                            : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]')
                        }
                      >
                        <item.icon className="h-[18px] w-[18px]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${isActive ? 'text-blue-700' : 'text-[var(--text-primary)]'}`}>
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {item.description}
                        </p>
                      </div>
                      {isActive && (
                        <CornerDownLeft className="h-3.5 w-3.5 text-blue-700" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer with shortcut hints */}
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2 text-[10px] font-medium text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <ArrowUp className="h-3 w-3" />
                <ArrowDown className="h-3 w-3" />
                Navigate
              </span>
              <span className="flex items-center gap-1.5">
                <CornerDownLeft className="h-3 w-3" />
                Select
              </span>
              <span>{filtered.length} {filtered.length === 1 ? 'result' : 'results'}</span>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
