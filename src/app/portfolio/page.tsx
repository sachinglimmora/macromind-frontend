'use client'

import { useState, useEffect } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

// ---------------------------------------------------------------------------
// Inline fallback components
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
          Analyzing portfolio...
        </p>
      </div>
    </div>
  )
}

let SharedCard: typeof Card = Card
let SharedBadge: typeof Badge = Badge
let SharedLoadingPulse: typeof LoadingPulse = LoadingPulse

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const m = require('@/components/ui/Card')
  if (m?.default || m?.Card) SharedCard = m.default ?? m.Card
} catch { /* use inline */ }
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const m = require('@/components/ui/Badge')
  if (m?.default || m?.Badge) SharedBadge = m.default ?? m.Badge
} catch { /* use inline */ }
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const m = require('@/components/ui/LoadingPulse')
  if (m?.default || m?.LoadingPulse) SharedLoadingPulse = m.default ?? m.LoadingPulse
} catch { /* use inline */ }

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Holding {
  symbol: string
  name: string
  sector: string
  weight: number
  shares: number
  avgCost: number
  currentPrice: number
  change24h: number
  totalValue: number
  pnl: number
  pnlPct: number
}

interface SectorAllocation {
  name: string
  value: number
}

interface AIRecommendation {
  id: number
  type: 'buy' | 'sell' | 'hold' | 'rebalance'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
}

// ---------------------------------------------------------------------------
// Chart colors
// ---------------------------------------------------------------------------

const PIE_COLORS = [
  '#10b981', // emerald
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#f59e0b', // amber
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#f97316', // orange
  '#14b8a6', // teal
]

// ---------------------------------------------------------------------------
// Hardcoded portfolio data
// ---------------------------------------------------------------------------

const PORTFOLIO_VALUE = 1_250_000

const FALLBACK_HOLDINGS: Holding[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', weight: 15, shares: 850, avgCost: 178.50, currentPrice: 220.85, change24h: 1.24, totalValue: 187_500, pnl: 36_047.50, pnlPct: 23.73 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', weight: 12, shares: 340, avgCost: 385.20, currentPrice: 441.18, change24h: 0.82, totalValue: 150_000, pnl: 19_033.20, pnlPct: 14.53 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', weight: 10, shares: 680, avgCost: 155.40, currentPrice: 183.82, change24h: -0.45, totalValue: 125_000, pnl: 19_325.60, pnlPct: 18.27 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Technology', weight: 8, shares: 480, avgCost: 178.25, currentPrice: 208.33, change24h: 1.56, totalValue: 100_000, pnl: 14_438.40, pnlPct: 16.88 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology', weight: 7, shares: 620, avgCost: 118.50, currentPrice: 141.13, change24h: 2.34, totalValue: 87_500, pnl: 14_030.60, pnlPct: 19.10 },
  { symbol: 'JPM', name: 'JPMorgan Chase', sector: 'Financials', weight: 10, shares: 520, avgCost: 198.40, currentPrice: 240.38, change24h: 0.67, totalValue: 125_000, pnl: 21_829.60, pnlPct: 21.16 },
  { symbol: 'XOM', name: 'Exxon Mobil Corp.', sector: 'Energy', weight: 8, shares: 840, avgCost: 105.25, currentPrice: 119.05, change24h: -0.32, totalValue: 100_000, pnl: 11_592.00, pnlPct: 13.11 },
  { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare', weight: 7, shares: 540, avgCost: 152.80, currentPrice: 161.95, change24h: 0.15, totalValue: 87_500, pnl: 4_941.00, pnlPct: 6.00 },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Disc.', weight: 5, shares: 220, avgCost: 245.60, currentPrice: 284.09, change24h: 3.12, totalValue: 62_500, pnl: 8_467.80, pnlPct: 15.67 },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway', sector: 'Financials', weight: 8, shares: 210, avgCost: 412.50, currentPrice: 476.19, change24h: 0.28, totalValue: 100_000, pnl: 13_374.90, pnlPct: 15.44 },
]

const CASH_WEIGHT = 10
const CASH_VALUE = PORTFOLIO_VALUE * (CASH_WEIGHT / 100)

const FALLBACK_SECTOR_ALLOCATION: SectorAllocation[] = [
  { name: 'Technology', value: 52 },
  { name: 'Financials', value: 18 },
  { name: 'Energy', value: 8 },
  { name: 'Healthcare', value: 7 },
  { name: 'Consumer Disc.', value: 5 },
  { name: 'Cash', value: 10 },
]

const FALLBACK_RECOMMENDATIONS: AIRecommendation[] = [
  {
    id: 1,
    type: 'rebalance',
    title: 'Reduce Technology Overweight',
    description: 'Portfolio has 52% exposure to Technology sector, significantly above the benchmark weight of 32%. Consider trimming AAPL and GOOGL positions by 3-5% and reallocating to underrepresented sectors like Healthcare and Industrials to improve diversification.',
    impact: 'high',
  },
  {
    id: 2,
    type: 'buy',
    title: 'Add Healthcare Exposure via UNH',
    description: 'UnitedHealth Group (UNH) trades at a compelling 18x forward P/E with 12% EPS growth. Adding a 4-5% position would improve sector diversification and provide defensive characteristics during potential market volatility.',
    impact: 'medium',
  },
  {
    id: 3,
    type: 'hold',
    title: 'Maintain JPM Position',
    description: 'JPMorgan continues to demonstrate best-in-class execution with strong NII growth and disciplined capital allocation. Current valuation at 12.5x forward earnings remains attractive relative to historical average of 13.8x.',
    impact: 'low',
  },
  {
    id: 4,
    type: 'sell',
    title: 'Consider Reducing TSLA Volatility Exposure',
    description: 'TSLA exhibits a 90-day realized volatility of 62%, significantly elevating portfolio risk relative to its 5% weight. Consider implementing a covered call strategy or reducing position to 3% to lower portfolio beta from 1.18 to 1.08.',
    impact: 'medium',
  },
  {
    id: 5,
    type: 'buy',
    title: 'Deploy Cash into Investment Grade Bonds',
    description: 'With 10% cash allocation and IG yields at 5.2%, consider deploying 5% of the cash position into a short-duration IG bond ETF (e.g., VCSH) to capture income while maintaining liquidity for tactical opportunities.',
    impact: 'medium',
  },
]

const RISK_SCORE = 68
const DIVERSIFICATION_SCORE = 54
const SHARPE_RATIO = 1.42
const BETA = 1.18
const MAX_DRAWDOWN = -12.4

// ---------------------------------------------------------------------------
// Custom tooltip for charts
// ---------------------------------------------------------------------------

interface TooltipProps {
  active?: boolean
  payload?: Array<{ name: string; value: number; payload?: Record<string, unknown> }>
  label?: string
}

function CustomPieTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[#2a3040] bg-[#1a1f2e] px-3 py-2 shadow-xl">
      <p className="text-xs font-semibold text-slate-200">{payload[0].name}</p>
      <p className="text-xs text-slate-400">{payload[0].value}%</p>
    </div>
  )
}

function CustomBarTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[#2a3040] bg-[#1a1f2e] px-3 py-2 shadow-xl">
      <p className="text-xs font-semibold text-slate-200">{label}</p>
      <p className="text-xs text-emerald-400">{payload[0].value}%</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Risk Gauge component
// ---------------------------------------------------------------------------

function RiskGauge({ score, label }: { score: number; label: string }) {
  const getColor = (s: number) => {
    if (s <= 30) return { bar: 'bg-emerald-400', text: 'text-emerald-400', label: 'LOW' }
    if (s <= 50) return { bar: 'bg-blue-400', text: 'text-blue-400', label: 'MODERATE' }
    if (s <= 70) return { bar: 'bg-amber-400', text: 'text-amber-400', label: 'ELEVATED' }
    if (s <= 85) return { bar: 'bg-orange-400', text: 'text-orange-400', label: 'HIGH' }
    return { bar: 'bg-red-400', text: 'text-red-400', label: 'CRITICAL' }
  }

  const c = getColor(score)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
        <span className={`text-xs font-bold ${c.text}`}>{c.label}</span>
      </div>
      <div className="relative h-3 w-full rounded-full bg-[#111827] overflow-hidden">
        {/* Gradient segments */}
        <div className="absolute inset-0 flex">
          <div className="h-full w-[30%] bg-emerald-900/30" />
          <div className="h-full w-[20%] bg-blue-900/30" />
          <div className="h-full w-[20%] bg-amber-900/30" />
          <div className="h-full w-[15%] bg-orange-900/30" />
          <div className="h-full w-[15%] bg-red-900/30" />
        </div>
        {/* Fill bar */}
        <div
          className={`absolute top-0 left-0 h-full rounded-full ${c.bar} transition-all duration-1000`}
          style={{ width: `${score}%` }}
        />
        {/* Indicator */}
        <div
          className="absolute top-0 h-full w-0.5 bg-white shadow-lg transition-all duration-1000"
          style={{ left: `${score}%` }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-slate-600">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
      <p className="text-2xl font-bold text-slate-100 text-center tabular-nums">
        {score}<span className="text-sm text-slate-500">/100</span>
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Recommendation Card
// ---------------------------------------------------------------------------

function RecommendationCard({ rec }: { rec: AIRecommendation }) {
  const typeStyles: Record<string, { badge: 'success' | 'danger' | 'warning' | 'info'; icon: string }> = {
    buy: { badge: 'success', icon: '\u25B2' },
    sell: { badge: 'danger', icon: '\u25BC' },
    hold: { badge: 'info', icon: '\u25CF' },
    rebalance: { badge: 'warning', icon: '\u21C4' },
  }
  const impactColors: Record<string, string> = {
    high: 'text-red-400',
    medium: 'text-amber-400',
    low: 'text-slate-400',
  }

  const style = typeStyles[rec.type]

  return (
    <SharedCard className="hover:bg-[#1e2438] transition-colors">
      <div className="flex items-start gap-3">
        <span className="text-lg mt-0.5">{style.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <SharedBadge variant={style.badge}>
              {rec.type.toUpperCase()}
            </SharedBadge>
            <span className={`text-[10px] font-bold uppercase tracking-wider ${impactColors[rec.impact]}`}>
              {rec.impact} impact
            </span>
          </div>
          <h4 className="text-sm font-bold text-slate-200 mb-1.5">{rec.title}</h4>
          <p className="text-xs text-slate-400 leading-5">{rec.description}</p>
        </div>
      </div>
    </SharedCard>
  )
}

// ---------------------------------------------------------------------------
// Main Portfolio Page
// ---------------------------------------------------------------------------

export default function PortfolioPage() {
  const [loading, setLoading] = useState(true)
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [sectors, setSectors] = useState<SectorAllocation[]>([])
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([])

  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      try {
        const { api } = await import('@/lib/api')
        const data = await api.analyzePortfolio([])
        if (!cancelled && data) {
          setHoldings(data.holdings ?? FALLBACK_HOLDINGS)
          setSectors(data.sectors ?? FALLBACK_SECTOR_ALLOCATION)
          setRecommendations(data.recommendations ?? FALLBACK_RECOMMENDATIONS)
          setLoading(false)
          return
        }
      } catch (err) {
        console.error('[MacroMind] Portfolio API failed:', err)
      }

      if (!cancelled) {
        setHoldings(FALLBACK_HOLDINGS)
        setSectors(FALLBACK_SECTOR_ALLOCATION)
        setRecommendations(FALLBACK_RECOMMENDATIONS)
        setLoading(false)
      }
    }

    fetchData()
    return () => { cancelled = true
    }
  }, [])

  const totalPnl = holdings.reduce((sum, h) => sum + h.pnl, 0)
  const totalPnlPct = (totalPnl / (PORTFOLIO_VALUE - totalPnl)) * 100

  const barData = holdings.map((h) => ({
    symbol: h.symbol,
    weight: h.weight,
  }))
  barData.push({ symbol: 'Cash', weight: CASH_WEIGHT })

  if (loading) return <SharedLoadingPulse />

  return (
    <div className="min-h-screen bg-[#0a0e17] p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
            Portfolio Intelligence
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            AI-powered portfolio analysis &amp; recommendations
          </p>
        </div>
        <SharedBadge variant="info">DEMO PORTFOLIO</SharedBadge>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SharedCard>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
            Portfolio Value
          </p>
          <p className="text-xl font-bold text-slate-100 tabular-nums">
            ${(PORTFOLIO_VALUE / 1000).toFixed(0)}K
          </p>
        </SharedCard>
        <SharedCard>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
            Total P&amp;L
          </p>
          <p className="text-xl font-bold text-emerald-400 tabular-nums">
            +${(totalPnl / 1000).toFixed(1)}K
          </p>
          <p className="text-xs text-emerald-400 tabular-nums">
            +{totalPnlPct.toFixed(2)}%
          </p>
        </SharedCard>
        <SharedCard>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
            Sharpe Ratio
          </p>
          <p className="text-xl font-bold text-blue-400 tabular-nums">
            {SHARPE_RATIO}
          </p>
        </SharedCard>
        <SharedCard>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
            Beta
          </p>
          <p className="text-xl font-bold text-amber-400 tabular-nums">
            {BETA}
          </p>
          <p className="text-xs text-slate-500">
            Max DD: {MAX_DRAWDOWN}%
          </p>
        </SharedCard>
      </div>

      {/* Charts row: Pie + Bar + Risk */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sector Pie Chart */}
        <SharedCard>
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
            Sector Allocation
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sectors}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  stroke="none"
                >
                  {sectors.map((_, i) => (
                    <Cell
                      key={`cell-${i}`}
                      fill={PIE_COLORS[i % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-xs text-slate-400">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SharedCard>

        {/* Holdings Bar Chart */}
        <SharedCard>
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
            Holding Weights
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left: 8, right: 16 }}>
                <XAxis
                  type="number"
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  tickLine={false}
                  axisLine={{ stroke: '#2a3040' }}
                  domain={[0, 20]}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <YAxis
                  type="category"
                  dataKey="symbol"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar
                  dataKey="weight"
                  radius={[0, 4, 4, 0]}
                  fill="#3b82f6"
                  barSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SharedCard>

        {/* Risk Gauges */}
        <SharedCard className="space-y-6">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Risk Analysis
          </h3>
          <RiskGauge score={RISK_SCORE} label="Overall Risk Score" />
          <div className="border-t border-[#2a3040] pt-4">
            <RiskGauge score={DIVERSIFICATION_SCORE} label="Diversification Score" />
          </div>
        </SharedCard>
      </div>

      {/* Holdings Table */}
      <SharedCard className="!p-0 overflow-hidden">
        <div className="px-5 pt-4 pb-2 border-b border-[#2a3040] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Holdings Detail
          </h3>
          <span className="text-xs text-slate-500">
            {holdings.length} positions + Cash
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a3040] text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 text-left">Asset</th>
                <th className="py-3 px-4 text-right">Weight</th>
                <th className="py-3 px-4 text-right">Shares</th>
                <th className="py-3 px-4 text-right">Avg Cost</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">24h</th>
                <th className="py-3 px-4 text-right">Value</th>
                <th className="py-3 px-4 text-right">P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a3040]/50">
              {holdings.map((h) => {
                const pos24h = h.change24h >= 0
                const posPnl = h.pnl >= 0
                return (
                  <tr
                    key={h.symbol}
                    className="hover:bg-[#232838] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#232838] flex items-center justify-center border border-[#2a3040]">
                          <span className="text-[10px] font-bold text-slate-300">
                            {h.symbol.slice(0, 3)}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-200">
                            {h.symbol}
                          </p>
                          <p className="text-xs text-slate-500">{h.sector}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-300 tabular-nums">
                      {h.weight}%
                    </td>
                    <td className="py-3 px-4 text-right text-slate-300 tabular-nums">
                      {h.shares.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400 tabular-nums">
                      ${h.avgCost.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-100 font-bold tabular-nums">
                      ${h.currentPrice.toFixed(2)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-medium tabular-nums ${
                        pos24h ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {pos24h ? '+' : ''}
                      {h.change24h.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right text-slate-200 tabular-nums">
                      ${h.totalValue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p
                        className={`font-bold tabular-nums ${
                          posPnl ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {posPnl ? '+' : ''}${h.pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p
                        className={`text-xs tabular-nums ${
                          posPnl ? 'text-emerald-400/70' : 'text-red-400/70'
                        }`}
                      >
                        {posPnl ? '+' : ''}
                        {h.pnlPct.toFixed(2)}%
                      </p>
                    </td>
                  </tr>
                )
              })}
              {/* Cash row */}
              <tr className="hover:bg-[#232838] transition-colors bg-[#111827]/50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-[#2a3040]">
                      <span className="text-[10px] font-bold text-slate-400">$</span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-300">Cash</p>
                      <p className="text-xs text-slate-500">USD</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-right text-slate-300 tabular-nums">
                  {CASH_WEIGHT}%
                </td>
                <td className="py-3 px-4 text-right text-slate-500">-</td>
                <td className="py-3 px-4 text-right text-slate-500">-</td>
                <td className="py-3 px-4 text-right text-slate-500">-</td>
                <td className="py-3 px-4 text-right text-slate-500">-</td>
                <td className="py-3 px-4 text-right text-slate-200 tabular-nums">
                  ${CASH_VALUE.toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right text-slate-500">-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SharedCard>

      {/* AI Recommendations */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-purple-400 rounded-full" />
          <h2 className="text-lg font-bold text-slate-100">
            AI Recommendations
          </h2>
          <span className="text-xs text-slate-500 ml-auto">
            Generated by MacroMind AGI
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {recommendations.map((rec) => (
            <RecommendationCard key={rec.id} rec={rec} />
          ))}
        </div>
      </section>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#2a3040] pt-4 pb-8">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          <span className="text-xs text-slate-500">
            AI-Powered Analysis -- Not Financial Advice
          </span>
        </div>
        <span className="text-xs text-slate-600">
          Last analyzed:{' '}
          {new Date().toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  )
}
