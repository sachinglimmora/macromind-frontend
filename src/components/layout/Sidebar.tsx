'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  TrendingUp,
  Terminal,
  FlaskConical,
  Network,
  Shield,
  Briefcase,
  FileText,
  Sparkles,
  X,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { label: 'Markets', icon: TrendingUp, href: '/markets' },
  { label: 'Terminal', icon: Terminal, href: '/terminal' },
  { label: 'Scenarios', icon: FlaskConical, href: '/scenarios' },
  { label: 'Knowledge Graph', icon: Network, href: '/knowledge' },
  { label: 'Risk Radar', icon: Shield, href: '/risk' },
  { label: 'Portfolio', icon: Briefcase, href: '/portfolio' },
  { label: 'Reports', icon: FileText, href: '/reports' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Listen for global toggle event from TopBar hamburger
  useEffect(() => {
    const handler = () => setIsMobileOpen((v) => !v);
    window.addEventListener('glimmora:toggle-sidebar', handler);
    return () => window.removeEventListener('glimmora:toggle-sidebar', handler);
  }, []);

  // Escape closes
  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsMobileOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileOpen]);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        aria-hidden
        onClick={() => setIsMobileOpen(false)}
        className={cn(
          'fixed inset-0 z-30 bg-[rgba(11,20,36,0.5)] backdrop-blur-sm transition-opacity lg:hidden',
          isMobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      />

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-screen w-[240px] flex-col text-white',
          'transition-transform duration-300 ease-out lg:translate-x-0',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        style={{
          background:
            'linear-gradient(180deg, var(--chrome-bg-2) 0%, var(--chrome-bg) 60%, #07101d 100%)',
          boxShadow: 'var(--shadow-chrome)',
        }}
        aria-label="Main navigation"
      >
        {/* Top accent stripe (Bloomberg orange) */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, var(--accent-orange) 0%, #f59e0b 50%, var(--accent-orange) 100%)',
          }}
        />

        {/* Mobile close button */}
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Brand */}
        <div className="border-b border-[var(--chrome-border)] px-5 pt-6 pb-5">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-extrabold tracking-[0.18em] text-white">
              GLIMMORA
            </span>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-pulse-live" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-[0.24em] text-[var(--accent-orange)] uppercase">
              MacroMind
            </span>
            <span className="text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
              • Live
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-orange)]/60',
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-[var(--chrome-text)] hover:bg-white/[0.06] hover:text-white'
                )}
              >
                {isActive && (
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full"
                    style={{
                      background: 'var(--accent-orange)',
                      boxShadow: '0 0 8px rgba(234, 88, 12, 0.55)',
                    }}
                  />
                )}

                <item.icon
                  className={cn(
                    'h-[18px] w-[18px] flex-shrink-0 transition-colors',
                    isActive
                      ? 'text-[var(--accent-orange)]'
                      : 'text-white/60 group-hover:text-white'
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Keyboard shortcut hint */}
        <div className="px-4 pt-2 pb-1">
          <div className="flex items-center justify-between rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
            <span className="text-[10px] font-semibold tracking-wider text-white/55 uppercase">
              Quick nav
            </span>
            <kbd className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 text-[9px] font-bold text-white/80">
              ⌘ K
            </kbd>
          </div>
        </div>

        {/* Bottom badge */}
        <div className="border-t border-[var(--chrome-border)] px-4 py-3">
          <div
            className="flex items-center justify-center gap-2 rounded-lg px-3 py-2"
            style={{
              background:
                'linear-gradient(135deg, rgba(124, 58, 237, 0.22) 0%, rgba(99, 102, 241, 0.18) 100%)',
              border: '1px solid rgba(167, 139, 250, 0.30)',
              boxShadow: '0 0 12px rgba(124, 58, 237, 0.15) inset',
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-purple-200" />
            <span className="text-[10px] font-bold tracking-[0.18em] text-purple-100 uppercase">
              AGI Intelligence
            </span>
          </div>
          <p className="mt-2 text-center text-[10px] font-medium tracking-wider text-white/35 uppercase">
            v1.0.0
          </p>
        </div>
      </aside>
    </>
  );
}
