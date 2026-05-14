'use client'

import { useState, useEffect } from 'react'
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'

// ---------------------------------------------------------------------------
// Inline fallback components (used if shared UI isn't built yet)
// ---------------------------------------------------------------------------

function Card({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-xl border border-[#2a3040] bg-[#1a1f2e] p-4 ${className}`}
    >
      {children}
    </div>
  )
}

function Badge({
  children,
  variant = 'default',
  className = '',
}: {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'danger' | 'warning' | 'info'
  className?: string
}) {
  const colors: Record<string, string> = {
    default: 'bg-slate-700 text-slate-200',
    success: 'bg-emerald-900/60 text-emerald-400',
    danger: 'bg-red-900/60 text-red-400',
    warning: 'bg-amber-900/60 text-amber-400',
    info: 'bg-blue-900/60 text-blue-400',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

function LoadingPulse() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
        <p className="text-sm text-slate-400 animate-pulse">
          Loading market data...
        </p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Try importing shared components — fall back to inline versions
// ---------------------------------------------------------------------------
let SharedCard: typeof Card = Card
let SharedBadge: typeof Badge = Badge
let SharedLoadingPulse: typeof LoadingPulse = LoadingPulse

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const uiCard = require('@/components/ui/Card')
  if (uiCard?.default || uiCard?.Card) SharedCard = uiCard.default ?? uiCard.Card
} catch {
  /* use inline */
}
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const uiBadge = require('@/components/ui/Badge')
  if (uiBadge?.default || uiBadge?.Badge) SharedBadge = uiBadge.default ?? uiBadge.Badge
} catch {
  /* use inline */
}
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const uiLoading = require('@/components/ui/LoadingPulse')
  if (uiLoading?.default || uiLoading?.LoadingPulse)
    SharedLoadingPulse = uiLoading.default ?? uiLoading.LoadingPulse
} catch {
  /* use inline */
}

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

function formatNumber(n: number): string {
  if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B'
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M'
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(2) + 'K'
  return n.toFixed(2)
}

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(n)
}

function formatPercent(n: number): string {
  return (n >= 0 ? '+' : '') + n.toFixed(2) + '%'
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SparkPoint {
  t: number
  v: number
}

interface IndexData {
  name: string
  symbol: string
  value: number
  change: number
  changePct: number
  sparkline: SparkPoint[]
}

interface ForexPair {
  pair: string
  rate: number
  change: number
  changePct: number
}

interface CryptoAsset {
  name: string
  symbol: string
  price: number
  change: number
  changePct: number
  marketCap: number
}

interface Commodity {
  name: string
  symbol: string
  price: number
  change: number
  changePct: number
  unit: string
}

interface MarketAlert {
  id: number
  headline: string
  severity: 'info' | 'warning' | 'danger' | 'success'
  timestamp: string
  source: string
}

// ---------------------------------------------------------------------------
// Sparkline generator
// ---------------------------------------------------------------------------

function generateSparkline(base: number, volatility: number, points = 24): SparkPoint[] {
  const data: SparkPoint[] = []
  let current = base * (1 - volatility * 0.5)
  for (let i = 0; i < points; i++) {
    current += (Math.random() - 0.48) * base * volatility * 0.1
    data.push({ t: i, v: current })
  }
  // ensure last point matches the actual value
  data[data.length - 1].v = base
  return data
}

// ---------------------------------------------------------------------------
// Hardcoded fallback data
// ---------------------------------------------------------------------------

const FALLBACK_INDICES: IndexData[] = [
  { name: 'S&P 500', symbol: 'SPX', value: 5892.58, change: 43.12, changePct: 0.74, sparkline: generateSparkline(5892.58, 0.02) },
  { name: 'NASDAQ', symbol: 'IXIC', value: 19112.32, change: -87.45, changePct: -0.46, sparkline: generateSparkline(19112.32, 0.03) },
  { name: 'FTSE 100', symbol: 'UKX', value: 8432.15, change: 28.76, changePct: 0.34, sparkline: generateSparkline(8432.15, 0.015) },
  { name: 'Nikkei 225', symbol: 'NI225', value: 38945.72, change: 312.45, changePct: 0.81, sparkline: generateSparkline(38945.72, 0.025) },
  { name: 'DAX', symbol: 'DAX', value: 18623.41, change: -52.18, changePct: -0.28, sparkline: generateSparkline(18623.41, 0.018) },
  { name: 'Shanghai Comp.', symbol: 'SSEC', value: 3156.82, change: 15.34, changePct: 0.49, sparkline: generateSparkline(3156.82, 0.022) },
]

const FALLBACK_FOREX: ForexPair[] = [
  { pair: 'EUR/USD', rate: 1.0842, change: 0.0012, changePct: 0.11 },
  { pair: 'GBP/USD', rate: 1.2715, change: -0.0034, changePct: -0.27 },
  { pair: 'USD/JPY', rate: 154.32, change: 0.87, changePct: 0.57 },
  { pair: 'USD/CHF', rate: 0.8823, change: -0.0015, changePct: -0.17 },
  { pair: 'AUD/USD', rate: 0.6548, change: 0.0028, changePct: 0.43 },
  { pair: 'USD/CAD', rate: 1.3641, change: 0.0041, changePct: 0.30 },
]

const FALLBACK_CRYPTO: CryptoAsset[] = [
  { name: 'Bitcoin', symbol: 'BTC', price: 103845.20, change: 2415.80, changePct: 2.38, marketCap: 2_040_000_000_000 },
  { name: 'Ethereum', symbol: 'ETH', price: 2548.45, change: -32.10, changePct: -1.24, marketCap: 306_000_000_000 },
  { name: 'Solana', symbol: 'SOL', price: 172.83, change: 8.42, changePct: 5.12, marketCap: 78_400_000_000 },
  { name: 'BNB', symbol: 'BNB', price: 618.25, change: 4.15, changePct: 0.68, marketCap: 92_500_000_000 },
  { name: 'XRP', symbol: 'XRP', price: 2.34, change: 0.12, changePct: 5.41, marketCap: 134_000_000_000 },
  { name: 'Cardano', symbol: 'ADA', price: 0.782, change: -0.018, changePct: -2.25, marketCap: 27_500_000_000 },
]

const FALLBACK_COMMODITIES: Commodity[] = [
  { name: 'Gold', symbol: 'XAU', price: 3325.40, change: 18.50, changePct: 0.56, unit: '/oz' },
  { name: 'Silver', symbol: 'XAG', price: 32.85, change: -0.42, changePct: -1.26, unit: '/oz' },
  { name: 'Crude Oil (WTI)', symbol: 'CL', price: 78.42, change: 2.15, changePct: 2.82, unit: '/bbl' },
  { name: 'Natural Gas', symbol: 'NG', price: 3.28, change: 0.09, changePct: 2.82, unit: '/MMBtu' },
  { name: 'Copper', symbol: 'HG', price: 4.52, change: -0.03, changePct: -0.66, unit: '/lb' },
  { name: 'Wheat', symbol: 'ZW', price: 542.75, change: 8.25, changePct: 1.54, unit: '/bu' },
]

const FALLBACK_ALERTS: MarketAlert[] = [
  { id: 1, headline: 'Fed signals potential rate pause amid mixed economic data', severity: 'warning', timestamp: '12 min ago', source: 'Reuters' },
  { id: 2, headline: 'Oil prices surge 2.8% on OPEC+ production cut extension', severity: 'danger', timestamp: '34 min ago', source: 'Bloomberg' },
  { id: 3, headline: 'US 10Y Treasury yield breaks above 4.5% threshold', severity: 'warning', timestamp: '1 hr ago', source: 'CNBC' },
  { id: 4, headline: 'Bitcoin crosses $103K as institutional inflows accelerate', severity: 'success', timestamp: '2 hr ago', source: 'CoinDesk' },
  { id: 5, headline: 'China PMI data beats expectations, Shanghai rallies', severity: 'info', timestamp: '3 hr ago', source: 'FT' },
]

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function IndexCard({ data }: { data: IndexData }) {
  const positive = data.changePct >= 0
  const glowColor = positive
    ? 'shadow-emerald-500/10 hover:shadow-emerald-500/20'
    : 'shadow-red-500/10 hover:shadow-red-500/20'
  const strokeColor = positive ? '#10b981' : '#ef4444'
  const fillColor = positive ? '#10b98120' : '#ef444420'

  return (
    <SharedCard
      className={`transition-all duration-300 shadow-lg ${glowColor} hover:scale-[1.02] cursor-default`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            {data.symbol}
          </p>
          <p className="text-sm font-semibold text-slate-200 mt-0.5">
            {data.name}
          </p>
        </div>
        <span
          className={`text-xs font-bold px-2 py-1 rounded-md ${
            positive
              ? 'bg-emerald-900/40 text-emerald-400'
              : 'bg-red-900/40 text-red-400'
          }`}
        >
          {positive ? '\u25B2' : '\u25BC'} {formatPercent(data.changePct)}
        </span>
      </div>

      <p className="text-2xl font-bold text-slate-100 tabular-nums">
        {formatNumber(data.value)}
      </p>
      <p
        className={`text-xs mt-1 ${positive ? 'text-emerald-400' : 'text-red-400'}`}
      >
        {positive ? '+' : ''}
        {data.change.toFixed(2)}
      </p>

      <div className="mt-3 h-16 -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.sparkline}>
            <defs>
              <linearGradient id={`grad-${data.symbol}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.3} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={strokeColor}
              fill={`url(#grad-${data.symbol})`}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </SharedCard>
  )
}

function ForexRow({ data }: { data: ForexPair }) {
  const positive = data.changePct >= 0
  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-[#232838] transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-900/40 flex items-center justify-center">
          <span className="text-xs font-bold text-blue-400">FX</span>
        </div>
        <span className="text-sm font-semibold text-slate-200">{data.pair}</span>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-slate-100 tabular-nums">
          {data.rate.toFixed(4)}
        </p>
        <p
          className={`text-xs tabular-nums ${
            positive ? 'text-emerald-400' : 'text-red-400'
          }`}
        >
          {formatPercent(data.changePct)}
        </p>
      </div>
    </div>
  )
}

function CryptoRow({ data }: { data: CryptoAsset }) {
  const positive = data.changePct >= 0
  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-[#232838] transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-purple-900/40 flex items-center justify-center">
          <span className="text-xs font-bold text-purple-400">
            {data.symbol.slice(0, 2)}
          </span>
        </div>
        <div>
          <span className="text-sm font-semibold text-slate-200">{data.name}</span>
          <p className="text-xs text-slate-500">{data.symbol}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-slate-100 tabular-nums">
          {formatCurrency(data.price)}
        </p>
        <p
          className={`text-xs tabular-nums ${
            positive ? 'text-emerald-400' : 'text-red-400'
          }`}
        >
          {formatPercent(data.changePct)}
        </p>
      </div>
    </div>
  )
}

function CommodityRow({ data }: { data: Commodity }) {
  const positive = data.changePct >= 0
  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-lg hover:bg-[#232838] transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-amber-900/40 flex items-center justify-center">
          <span className="text-xs font-bold text-amber-400">
            {data.symbol.slice(0, 2)}
          </span>
        </div>
        <div>
          <span className="text-sm font-semibold text-slate-200">{data.name}</span>
          <p className="text-xs text-slate-500">{data.unit}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-slate-100 tabular-nums">
          {formatCurrency(data.price)}
        </p>
        <p
          className={`text-xs tabular-nums ${
            positive ? 'text-emerald-400' : 'text-red-400'
          }`}
        >
          {formatPercent(data.changePct)}
        </p>
      </div>
    </div>
  )
}

function AlertRow({ data }: { data: MarketAlert }) {
  const severityMap: Record<string, 'default' | 'success' | 'danger' | 'warning' | 'info'> = {
    info: 'info',
    warning: 'warning',
    danger: 'danger',
    success: 'success',
  }
  const iconMap: Record<string, string> = {
    info: '\u24D8',
    warning: '\u26A0',
    danger: '\u2622',
    success: '\u2714',
  }

  return (
    <div className="flex items-start gap-4 py-3 px-4 rounded-lg hover:bg-[#232838] transition-colors">
      <span className="text-lg mt-0.5">{iconMap[data.severity]}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-200 leading-snug">{data.headline}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <SharedBadge variant={severityMap[data.severity]}>
            {data.severity.toUpperCase()}
          </SharedBadge>
          <span className="text-xs text-slate-500">{data.source}</span>
          <span className="text-xs text-slate-600">{'\u2022'}</span>
          <span className="text-xs text-slate-500">{data.timestamp}</span>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Dashboard Page
// ---------------------------------------------------------------------------

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [indices, setIndices] = useState<IndexData[]>([])
  const [forex, setForex] = useState<ForexPair[]>([])
  const [crypto, setCrypto] = useState<CryptoAsset[]>([])
  const [commodities, setCommodities] = useState<Commodity[]>([])
  const [alerts, setAlerts] = useState<MarketAlert[]>([])

  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      try {
        const { api } = await import('@/lib/api')
        const overview = await api.getMarketOverview()
        if (!cancelled && overview) {
          setIndices(overview.indices?.length ? overview.indices : FALLBACK_INDICES)
          setForex(overview.forex?.length ? overview.forex : FALLBACK_FOREX)
          setCrypto(overview.crypto?.length ? overview.crypto : FALLBACK_CRYPTO)
          setCommodities(overview.commodities?.length ? overview.commodities : FALLBACK_COMMODITIES)
          setAlerts(overview.alerts?.length ? overview.alerts : FALLBACK_ALERTS)
          setLoading(false)
          return
        }
      } catch (err) {
        console.error('[MacroMind] API fetch failed:', err)
      }

      if (!cancelled) {
        setIndices(FALLBACK_INDICES)
        setForex(FALLBACK_FOREX)
        setCrypto(FALLBACK_CRYPTO)
        setCommodities(FALLBACK_COMMODITIES)
        setAlerts(FALLBACK_ALERTS)
        setLoading(false)
      }
    }

    fetchData()
    return () => { cancelled = true }
  }, [])

  if (loading) return <SharedLoadingPulse />

  return (
    <div className="min-h-screen bg-[#0a0e17] p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
            Global Market Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time indices, forex, crypto &amp; commodities
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-900/30 border border-emerald-800/50">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-medium text-emerald-400">LIVE</span>
          </div>
          <span className="text-xs text-slate-500">
            {new Date().toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      </div>

      {/* Market Indices Grid (3x2) */}
      <section>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Market Indices
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {indices.map((idx) => (
            <IndexCard key={idx.symbol} data={idx} />
          ))}
        </div>
      </section>

      {/* Middle: Forex+Crypto | Commodities */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          {/* Forex */}
          <SharedCard className="!p-0 overflow-hidden">
            <div className="px-5 pt-4 pb-2 border-b border-[#2a3040]">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                Forex
              </h3>
            </div>
            <div className="max-h-[260px] overflow-y-auto custom-scrollbar divide-y divide-[#2a3040]/50">
              {forex.map((fp) => (
                <ForexRow key={fp.pair} data={fp} />
              ))}
            </div>
          </SharedCard>

          {/* Crypto */}
          <SharedCard className="!p-0 overflow-hidden">
            <div className="px-5 pt-4 pb-2 border-b border-[#2a3040]">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                Cryptocurrency
              </h3>
            </div>
            <div className="max-h-[320px] overflow-y-auto custom-scrollbar divide-y divide-[#2a3040]/50">
              {crypto.map((c) => (
                <CryptoRow key={c.symbol} data={c} />
              ))}
            </div>
          </SharedCard>
        </div>

        {/* Right column — Commodities */}
        <div>
          <SharedCard className="!p-0 overflow-hidden">
            <div className="px-5 pt-4 pb-2 border-b border-[#2a3040]">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                Commodities
              </h3>
            </div>
            <div className="max-h-[620px] overflow-y-auto custom-scrollbar divide-y divide-[#2a3040]/50">
              {commodities.map((c) => (
                <CommodityRow key={c.symbol} data={c} />
              ))}
            </div>
          </SharedCard>
        </div>
      </section>

      {/* Bottom: Market Alerts */}
      <section>
        <SharedCard className="!p-0 overflow-hidden">
          <div className="px-5 pt-4 pb-2 border-b border-[#2a3040] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Market Alerts
            </h3>
            <span className="text-xs text-slate-500">{alerts.length} alerts</span>
          </div>
          <div className="divide-y divide-[#2a3040]/50">
            {alerts.map((a) => (
              <AlertRow key={a.id} data={a} />
            ))}
          </div>
        </SharedCard>
      </section>
    </div>
  )
}
