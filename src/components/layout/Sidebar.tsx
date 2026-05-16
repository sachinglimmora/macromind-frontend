'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[240px] flex-col border-r border-[var(--border)] bg-gradient-to-b from-[#0d1117] via-[var(--bg-primary)] to-[#0a0e17]">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-[var(--border)]">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-widest text-[var(--text-primary)]">
              GLIMMORA
            </span>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-pulse-live" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
              Live
            </span>
          </div>
          <span className="text-[11px] font-medium tracking-[0.2em] text-[var(--text-muted)] uppercase">
            MacroMind
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-[var(--glow-blue)] text-cyan-300'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]'
              )}
            >
              {/* Active indicator — glowing left border */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-r-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
              )}

              <item.icon
                className={cn(
                  'h-[18px] w-[18px] flex-shrink-0 transition-colors',
                  isActive
                    ? 'text-cyan-400'
                    : 'text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]'
                )}
              />
              <span>{item.label}</span>

              {/* Hover glow effect */}
              {!isActive && (
                <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-[var(--glow-blue)] to-transparent pointer-events-none" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom badge */}
      <div className="border-t border-[var(--border)] px-5 py-4">
        <div className="flex items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/5 px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-purple-400 shadow-[0_0_6px_rgba(139,92,246,0.6)]" />
            <span className="text-[10px] font-bold tracking-[0.25em] text-purple-400 uppercase">
              AGI Intelligence
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
