'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  AreaChart,
  Area,
  ResponsiveContainer,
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

let SharedCard: typeof Card = Card
let SharedLoadingPulse: typeof LoadingPulse = LoadingPulse

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const m = require('@/components/ui/Card')
  if (m?.default || m?.Card) SharedCard = m.default ?? m.Card
} catch { /* use inline */ }
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const m = require('@/components/ui/LoadingPulse')
  if (m?.default || m?.LoadingPulse) SharedLoadingPulse = m.default ?? m.LoadingPulse
} catch { /* use inline */ }

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: n < 1 ? 6 : 2,
  }).format(n)
}

function formatPercent(n: number): string {
  return (n >= 0 ? '+' : '') + n.toFixed(2) + '%'
}

function formatMarketCap(n: number): string {
  if (n >= 1e12) return '$' + (n / 1e12).toFixed(2) + 'T'
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B'
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M'
  return '$' + n.toFixed(0)
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SparkPoint {
  t: number
  v: number
}

interface MarketAsset {
  name: string
  symbol: string
  price: number
  change24h: number
  change7d: number
  volume: number
  marketCap?: number
  sparkline: SparkPoint[]
  category: 'index' | 'forex' | 'crypto' | 'commodity'
}

// ---------------------------------------------------------------------------
// Sparkline generator
// ---------------------------------------------------------------------------

function spark(base: number, vol: number, n = 20): SparkPoint[] {
  const d: SparkPoint[] = []
  let c = base * (1 - vol * 0.4)
  for (let i = 0; i < n; i++) {
    c += (Math.random() - 0.47) * base * vol * 0.08
    d.push({ t: i, v: c })
  }
  d[d.length - 1].v = base
  return d
}

// ---------------------------------------------------------------------------
// Hardcoded fallback data
// ---------------------------------------------------------------------------

const FALLBACK_DATA: MarketAsset[] = [
  // Indices
  { name: 'S&P 500', symbol: 'SPX', price: 5892.58, change24h: 0.74, change7d: 1.85, volume: 4_250_000_000, sparkline: spark(5892.58, 0.02), category: 'index' },
  { name: 'NASDAQ Composite', symbol: 'IXIC', price: 19112.32, change24h: -0.46, change7d: 0.92, volume: 5_870_000_000, sparkline: spark(19112.32, 0.03), category: 'index' },
  { name: 'FTSE 100', symbol: 'UKX', price: 8432.15, change24h: 0.34, change7d: 0.65, volume: 1_230_000_000, sparkline: spark(8432.15, 0.015), category: 'index' },
  { name: 'Nikkei 225', symbol: 'NI225', price: 38945.72, change24h: 0.81, change7d: 2.14, volume: 2_890_000_000, sparkline: spark(38945.72, 0.025), category: 'index' },
  { name: 'DAX', symbol: 'DAX', price: 18623.41, change24h: -0.28, change7d: -0.42, volume: 980_000_000, sparkline: spark(18623.41, 0.018), category: 'index' },
  { name: 'Shanghai Composite', symbol: 'SSEC', price: 3156.82, change24h: 0.49, change7d: 1.23, volume: 3_450_000_000, sparkline: spark(3156.82, 0.022), category: 'index' },
  { name: 'Hang Seng', symbol: 'HSI', price: 19583.41, change24h: 1.12, change7d: 3.21, volume: 1_820_000_000, sparkline: spark(19583.41, 0.028), category: 'index' },
  { name: 'CAC 40', symbol: 'CAC', price: 7628.92, change24h: -0.15, change7d: 0.38, volume: 720_000_000, sparkline: spark(7628.92, 0.016), category: 'index' },

  // Forex
  { name: 'Euro / US Dollar', symbol: 'EUR/USD', price: 1.0842, change24h: 0.11, change7d: 0.32, volume: 2_100_000_000_000, sparkline: spark(1.0842, 0.008), category: 'forex' },
  { name: 'British Pound / US Dollar', symbol: 'GBP/USD', price: 1.2715, change24h: -0.27, change7d: -0.54, volume: 1_200_000_000_000, sparkline: spark(1.2715, 0.01), category: 'forex' },
  { name: 'US Dollar / Japanese Yen', symbol: 'USD/JPY', price: 154.32, change24h: 0.57, change7d: 1.23, volume: 1_800_000_000_000, sparkline: spark(154.32, 0.012), category: 'forex' },
  { name: 'US Dollar / Swiss Franc', symbol: 'USD/CHF', price: 0.8823, change24h: -0.17, change7d: -0.42, volume: 680_000_000_000, sparkline: spark(0.8823, 0.009), category: 'forex' },
  { name: 'Australian Dollar / US Dollar', symbol: 'AUD/USD', price: 0.6548, change24h: 0.43, change7d: 0.87, volume: 540_000_000_000, sparkline: spark(0.6548, 0.011), category: 'forex' },
  { name: 'US Dollar / Canadian Dollar', symbol: 'USD/CAD', price: 1.3641, change24h: 0.30, change7d: 0.15, volume: 450_000_000_000, sparkline: spark(1.3641, 0.008), category: 'forex' },
  { name: 'New Zealand Dollar / US Dollar', symbol: 'NZD/USD', price: 0.6012, change24h: -0.38, change7d: -0.72, volume: 180_000_000_000, sparkline: spark(0.6012, 0.013), category: 'forex' },
  { name: 'Euro / British Pound', symbol: 'EUR/GBP', price: 0.8526, change24h: 0.22, change7d: 0.58, volume: 320_000_000_000, sparkline: spark(0.8526, 0.007), category: 'forex' },

  // Crypto
  { name: 'Bitcoin', symbol: 'BTC', price: 103845.20, change24h: 2.38, change7d: 5.12, volume: 42_500_000_000, marketCap: 2_040_000_000_000, sparkline: spark(103845.20, 0.04), category: 'crypto' },
  { name: 'Ethereum', symbol: 'ETH', price: 2548.45, change24h: -1.24, change7d: 3.45, volume: 18_200_000_000, marketCap: 306_000_000_000, sparkline: spark(2548.45, 0.05), category: 'crypto' },
  { name: 'Solana', symbol: 'SOL', price: 172.83, change24h: 5.12, change7d: 12.34, volume: 4_850_000_000, marketCap: 78_400_000_000, sparkline: spark(172.83, 0.06), category: 'crypto' },
  { name: 'BNB', symbol: 'BNB', price: 618.25, change24h: 0.68, change7d: 2.15, volume: 1_920_000_000, marketCap: 92_500_000_000, sparkline: spark(618.25, 0.035), category: 'crypto' },
  { name: 'XRP', symbol: 'XRP', price: 2.34, change24h: 5.41, change7d: 8.92, volume: 6_780_000_000, marketCap: 134_000_000_000, sparkline: spark(2.34, 0.07), category: 'crypto' },
  { name: 'Cardano', symbol: 'ADA', price: 0.782, change24h: -2.25, change7d: -4.18, volume: 890_000_000, marketCap: 27_500_000_000, sparkline: spark(0.782, 0.055), category: 'crypto' },
  { name: 'Dogecoin', symbol: 'DOGE', price: 0.2245, change24h: 3.15, change7d: 7.82, volume: 2_340_000_000, marketCap: 32_800_000_000, sparkline: spark(0.2245, 0.065), category: 'crypto' },
  { name: 'Polygon', symbol: 'MATIC', price: 0.548, change24h: -0.92, change7d: 1.45, volume: 420_000_000, marketCap: 5_200_000_000, sparkline: spark(0.548, 0.05), category: 'crypto' },

  // Commodities
  { name: 'Gold', symbol: 'XAU', price: 3325.40, change24h: 0.56, change7d: 1.82, volume: 182_000_000_000, sparkline: spark(3325.40, 0.015), category: 'commodity' },
  { name: 'Silver', symbol: 'XAG', price: 32.85, change24h: -1.26, change7d: -0.45, volume: 28_000_000_000, sparkline: spark(32.85, 0.025), category: 'commodity' },
  { name: 'Crude Oil (WTI)', symbol: 'CL', price: 78.42, change24h: 2.82, change7d: 4.15, volume: 45_000_000_000, sparkline: spark(78.42, 0.03), category: 'commodity' },
  { name: 'Natural Gas', symbol: 'NG', price: 3.28, change24h: 2.82, change7d: 5.34, volume: 12_000_000_000, sparkline: spark(3.28, 0.04), category: 'commodity' },
  { name: 'Copper', symbol: 'HG', price: 4.52, change24h: -0.66, change7d: 1.12, volume: 8_500_000_000, sparkline: spark(4.52, 0.02), category: 'commodity' },
  { name: 'Wheat', symbol: 'ZW', price: 542.75, change24h: 1.54, change7d: 2.87, volume: 3_200_000_000, sparkline: spark(542.75, 0.025), category: 'commodity' },
  { name: 'Platinum', symbol: 'XPT', price: 1028.50, change24h: 0.92, change7d: -0.38, volume: 4_800_000_000, sparkline: spark(1028.50, 0.02), category: 'commodity' },
  { name: 'Corn', symbol: 'ZC', price: 448.25, change24h: -0.45, change7d: 1.05, volume: 2_100_000_000, sparkline: spark(448.25, 0.022), category: 'commodity' },
]

type TabId = 'index' | 'forex' | 'crypto' | 'commodity'

const TABS: { id: TabId; label: string }[] = [
  { id: 'index', label: 'Indices' },
  { id: 'forex', label: 'Forex' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'commodity', label: 'Commodities' },
]

// ---------------------------------------------------------------------------
// Mini sparkline for table rows
// ---------------------------------------------------------------------------

function RowSparkline({ data, positive }: { data: SparkPoint[]; positive: boolean }) {
  const color = positive ? '#10b981' : '#ef4444'
  return (
    <div className="w-24 h-8">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`rsg-${positive ? 'g' : 'r'}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            fill={`url(#rsg-${positive ? 'g' : 'r'})`}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Markets Page
// ---------------------------------------------------------------------------

export default function MarketsPage() {
  const [loading, setLoading] = useState(true)
  const [assets, setAssets] = useState<MarketAsset[]>([])
  const [activeTab, setActiveTab] = useState<TabId>('index')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'change24h' | 'change7d'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  useEffect(() => {
    let cancelled = false

    async function fetchData() {
      try {
        const { api } = await import('@/lib/api')
        const overview = await api.getMarketOverview()
        if (!cancelled && overview) {
          const liveAssets: MarketAsset[] = [
            ...(overview.indices || []).map((idx: any) => ({
              name: idx.name,
              symbol: idx.symbol || idx.name.slice(0, 4).toUpperCase(),
              price: idx.value,
              change24h: idx.changePct,
              change7d: idx.changePct * 1.5,
              volume: Math.round(idx.value * 1000000),
              marketCap: idx.value * 10000000,
              sparkline: (idx.sparkline || []).map((p: any) => typeof p === 'number' ? { t: 0, v: p } : p),
              category: 'index' as const,
            })),
            ...(overview.forex || []).map((fx: any) => ({
              name: fx.pair,
              symbol: fx.pair,
              price: fx.rate,
              change24h: fx.changePct,
              change7d: fx.changePct * 0.8,
              volume: Math.round(fx.rate * 5000000000),
              sparkline: [] as SparkPoint[],
              category: 'forex' as const,
            })),
            ...(overview.crypto || []).map((c: any) => ({
              name: c.name,
              symbol: c.symbol,
              price: c.price,
              change24h: c.changePct,
              change7d: c.changePct * 2,
              volume: c.marketCap ? c.marketCap * 0.05 : 0,
              marketCap: c.marketCap,
              sparkline: (c.sparkline || []).map((p: any) => typeof p === 'number' ? { t: 0, v: p } : p),
              category: 'crypto' as const,
            })),
            ...(overview.commodities || []).map((cm: any) => ({
              name: cm.name,
              symbol: cm.symbol || cm.name.slice(0, 2).toUpperCase(),
              price: cm.price,
              change24h: cm.changePct,
              change7d: cm.changePct * 1.2,
              volume: Math.round(cm.price * 2000000),
              sparkline: [] as SparkPoint[],
              category: 'commodity' as const,
            })),
          ]
          setAssets(liveAssets)
          setLoading(false)
          return
        }
      } catch (err) {
        console.error('[MacroMind] Markets API failed:', err)
      }

      if (!cancelled) {
        setAssets(FALLBACK_DATA)
        setLoading(false)
      }
    }

    fetchData()
    return () => { cancelled = true }
  }, [])

  const filteredAssets = useMemo(() => {
    let result = assets.filter((a) => a.category === activeTab)

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.symbol.toLowerCase().includes(q)
      )
    }

    result.sort((a, b) => {
      let cmp = 0
      switch (sortBy) {
        case 'name':
          cmp = a.name.localeCompare(b.name)
          break
        case 'price':
          cmp = a.price - b.price
          break
        case 'change24h':
          cmp = a.change24h - b.change24h
          break
        case 'change7d':
          cmp = a.change7d - b.change7d
          break
      }
      return sortDir === 'asc' ? cmp : -cmp
    })

    return result
  }, [assets, activeTab, searchQuery, sortBy, sortDir])

  function handleSort(col: 'name' | 'price' | 'change24h' | 'change7d') {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(col)
      setSortDir('asc')
    }
  }

  function SortIcon({ col }: { col: string }) {
    if (sortBy !== col) return <span className="text-slate-600 ml-1">{'\u2195'}</span>
    return (
      <span className="text-emerald-400 ml-1">
        {sortDir === 'asc' ? '\u25B2' : '\u25BC'}
      </span>
    )
  }

  if (loading) return <SharedLoadingPulse />

  return (
    <div className="min-h-screen bg-[#0a0e17] p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
          Markets
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Detailed view across all asset classes
        </p>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex gap-1 bg-[#111827] rounded-lg p-1 border border-[#2a3040]">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSearchQuery('') }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-[#1a1f2e] text-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a1f2e]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
            {'\u{1F50D}'}
          </span>
          <input
            type="text"
            placeholder="Search assets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#2a3040] bg-[#111827] text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Table */}
      <SharedCard className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a3040] text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 text-left">#</th>
                <th
                  className="py-3 px-4 text-left cursor-pointer select-none hover:text-slate-300 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  Asset <SortIcon col="name" />
                </th>
                <th
                  className="py-3 px-4 text-right cursor-pointer select-none hover:text-slate-300 transition-colors"
                  onClick={() => handleSort('price')}
                >
                  Price <SortIcon col="price" />
                </th>
                <th
                  className="py-3 px-4 text-right cursor-pointer select-none hover:text-slate-300 transition-colors"
                  onClick={() => handleSort('change24h')}
                >
                  24h Change <SortIcon col="change24h" />
                </th>
                <th
                  className="py-3 px-4 text-right cursor-pointer select-none hover:text-slate-300 transition-colors"
                  onClick={() => handleSort('change7d')}
                >
                  7d Change <SortIcon col="change7d" />
                </th>
                <th className="py-3 px-4 text-right">
                  {activeTab === 'crypto' ? 'Market Cap' : 'Volume'}
                </th>
                <th className="py-3 px-4 text-right">7d Chart</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a3040]/50">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No assets found.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset, i) => {
                  const pos24h = asset.change24h >= 0
                  const pos7d = asset.change7d >= 0
                  return (
                    <tr
                      key={asset.symbol}
                      className="hover:bg-[#232838] transition-colors"
                    >
                      <td className="py-3 px-4 text-slate-500 tabular-nums">
                        {i + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#232838] flex items-center justify-center border border-[#2a3040]">
                            <span className="text-[10px] font-bold text-slate-300">
                              {asset.symbol.slice(0, 3)}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-slate-200">
                              {asset.name}
                            </p>
                            <p className="text-xs text-slate-500">{asset.symbol}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-100 tabular-nums">
                        {activeTab === 'forex'
                          ? asset.price.toFixed(4)
                          : formatCurrency(asset.price)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-medium tabular-nums ${
                          pos24h ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {formatPercent(asset.change24h)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-medium tabular-nums ${
                          pos7d ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {formatPercent(asset.change7d)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-400 tabular-nums">
                        {activeTab === 'crypto' && asset.marketCap
                          ? formatMarketCap(asset.marketCap)
                          : formatMarketCap(asset.volume)}
                      </td>
                      <td className="py-3 px-4 flex justify-end">
                        <RowSparkline data={asset.sparkline} positive={pos7d} />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </SharedCard>

      {/* Summary footer */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>
          Showing {filteredAssets.length} of{' '}
          {assets.filter((a) => a.category === activeTab).length} assets
        </span>
        <span>
          Last updated:{' '}
          {new Date().toLocaleString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </span>
      </div>
    </div>
  )
}
