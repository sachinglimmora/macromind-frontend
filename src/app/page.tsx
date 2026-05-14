'use client';

import Link from 'next/link';
import {
  TrendingUp,
  Terminal,
  FlaskConical,
  Network,
  Shield,
  Briefcase,
  ArrowRight,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';

const quickStats = [
  {
    label: 'S&P 500',
    value: '5,234.18',
    change: 23.45,
    changePercent: 0.45,
    sparkline: [5180, 5195, 5188, 5210, 5205, 5220, 5215, 5230, 5234],
  },
  {
    label: 'NASDAQ',
    value: '16,428.82',
    change: -19.73,
    changePercent: -0.12,
    sparkline: [16500, 16480, 16460, 16450, 16470, 16440, 16430, 16428],
  },
  {
    label: 'BTC/USD',
    value: '67,432.50',
    change: 1412.30,
    changePercent: 2.14,
    sparkline: [65800, 66200, 66100, 66500, 66800, 67100, 67000, 67432],
  },
  {
    label: 'Gold',
    value: '$2,338.40',
    change: 5.12,
    changePercent: 0.22,
    sparkline: [2330, 2332, 2335, 2333, 2336, 2337, 2335, 2338],
    accentColor: 'var(--accent-amber)',
  },
];

const modules = [
  {
    title: 'Markets',
    description: 'Real-time global market data, forex, crypto, and commodities tracking.',
    icon: TrendingUp,
    href: '/markets',
    accent: 'green' as const,
  },
  {
    title: 'AI Terminal',
    description: 'Natural language queries powered by AGI for deep financial analysis.',
    icon: Terminal,
    href: '/terminal',
    accent: 'cyan' as const,
  },
  {
    title: 'Scenario Simulator',
    description: 'Economic digital twin for what-if analysis and stress testing.',
    icon: FlaskConical,
    href: '/scenarios',
    accent: 'purple' as const,
  },
  {
    title: 'Knowledge Graph',
    description: 'Explore interconnected global financial entities and relationships.',
    icon: Network,
    href: '/knowledge',
    accent: 'blue' as const,
  },
  {
    title: 'Risk Radar',
    description: 'Real-time geopolitical and financial risk monitoring dashboard.',
    icon: Shield,
    href: '/risk',
    accent: 'red' as const,
  },
  {
    title: 'Portfolio',
    description: 'AI-powered portfolio analysis, optimization, and stress testing.',
    icon: Briefcase,
    href: '/portfolio',
    accent: 'amber' as const,
  },
];

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
            MacroMind Dashboard
          </h1>
          <Badge variant="success">System Online</Badge>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          AGI-powered global financial intelligence. Real-time analysis across markets, scenarios, and risk vectors.
        </p>
        <div className="hero-divider mt-3" />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickStats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            change={stat.change}
            changePercent={stat.changePercent}
            sparklineData={stat.sparkline}
            accentColor={stat.accentColor}
          />
        ))}
      </div>

      {/* Module Grid */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-4">
          Intelligence Modules
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => (
            <Link key={mod.href} href={mod.href} className="block group">
              <Card accent={mod.accent} className="h-full">
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-gradient-to-br from-slate-50 to-white shadow-[var(--shadow-xs)] transition-all group-hover:scale-105"
                  >
                    <mod.icon className="h-5 w-5 text-[var(--text-secondary)] group-hover:text-blue-700 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                        {mod.title}
                      </h3>
                      <ArrowRight className="h-3.5 w-3.5 text-blue-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Status Footer */}
      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-5 py-3 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-live" />
            <span className="text-xs font-medium text-[var(--text-secondary)]">All Systems Operational</span>
          </div>
          <span className="text-[var(--border-strong)]">|</span>
          <span className="text-xs text-[var(--text-muted)]">
            Data Feed: <span className="text-emerald-700 font-semibold">Connected</span>
          </span>
          <span className="text-[var(--border-strong)]">|</span>
          <span className="text-xs text-[var(--text-muted)]">
            AI Engine: <span className="text-purple-700 font-semibold">Active</span>
          </span>
        </div>
        <span className="text-[10px] font-mono font-semibold text-[var(--text-muted)] tracking-wider">v1.0.0</span>
      </div>
    </div>
  );
}
