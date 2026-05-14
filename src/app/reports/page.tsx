'use client'

import { useState, useEffect } from 'react'

// ---------------------------------------------------------------------------
// Inline fallback components
// ---------------------------------------------------------------------------

function Card({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode
  className?: string
  id?: string
}) {
  return (
    <div
      id={id}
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
          Generating intelligence report...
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

interface ReportSection {
  id: string
  title: string
  content: string[]
  sentiment?: 'bullish' | 'bearish' | 'neutral'
}

interface KeyMetric {
  label: string
  value: string
  change: string
  positive: boolean
}

interface MacroReport {
  title: string
  subtitle: string
  date: string
  author: string
  classification: string
  executiveSummary: string
  keyMetrics: KeyMetric[]
  sections: ReportSection[]
  disclaimer: string
}

// ---------------------------------------------------------------------------
// Hardcoded fallback report
// ---------------------------------------------------------------------------

const FALLBACK_REPORT: MacroReport = {
  title: 'Global Macro Intelligence Briefing',
  subtitle: 'Weekly Strategic Assessment -- Cross-Asset Analysis',
  date: 'May 10, 2026',
  author: 'Glimmora MacroMind AGI Analyst',
  classification: 'STRATEGIC INTELLIGENCE',
  executiveSummary:
    'Global markets are navigating a complex macro environment characterized by divergent central bank policies, resilient US economic data, and escalating geopolitical tensions. The Federal Reserve is signaling a potential rate pause as inflation shows mixed signals -- core PCE remains sticky at 2.8% while headline CPI has moderated to 3.1%. European markets are buoyed by the ECB\'s dovish pivot, with the DAX reaching near-record levels. Asian markets remain bifurcated: Japan benefits from a weak yen and corporate governance reforms, while China faces continued deflationary pressures despite aggressive fiscal stimulus. Commodity markets are reflecting the supply-side tightening, with oil above $78 on OPEC+ discipline and gold surging past $3,300 on central bank accumulation. The crypto asset class continues its institutional integration phase, with Bitcoin holding firmly above $100K as spot ETF inflows accelerate.',

  keyMetrics: [
    { label: 'US GDP Growth (Q1 Ann.)', value: '2.4%', change: '+0.3pp', positive: true },
    { label: 'Core PCE Inflation', value: '2.8%', change: '-0.1pp', positive: true },
    { label: 'Fed Funds Rate', value: '5.25-5.50%', change: 'Unchanged', positive: true },
    { label: 'US 10Y Yield', value: '4.52%', change: '+8bps', positive: false },
    { label: 'DXY Dollar Index', value: '104.82', change: '-0.3%', positive: false },
    { label: 'VIX Volatility', value: '14.8', change: '-2.1', positive: true },
    { label: 'Global PMI (Mfg)', value: '51.2', change: '+0.8', positive: true },
    { label: 'BTC Dominance', value: '58.4%', change: '+1.2pp', positive: true },
  ],

  sections: [
    {
      id: 'market-outlook',
      title: 'Market Outlook & Positioning',
      sentiment: 'bullish',
      content: [
        'Equity markets continue to display remarkable resilience despite elevated interest rates. The S&P 500 has consolidated above the 5,800 level, supported by strong earnings revisions in the technology and healthcare sectors. Breadth indicators are improving, with the advance-decline line reaching new highs -- a constructive sign that the rally is broadening beyond the mega-cap concentration that characterized 2024-2025.',
        'Our cross-asset momentum models indicate a risk-on regime with moderate conviction. The equity risk premium has compressed to 3.8%, below the 20-year median, but remains supported by robust corporate profitability. Earnings growth for the S&P 500 is tracking at +11% YoY, above consensus expectations of +8.5%.',
        'Fixed income markets present the most significant allocation challenge. The yield curve has normalized after its historic inversion, with the 2s10s spread at +15bps. We recommend maintaining a short-duration bias while selectively adding IG credit exposure in the 3-5 year maturity bucket where spreads offer adequate compensation.',
      ],
    },
    {
      id: 'key-risks',
      title: 'Key Risks & Tail Scenarios',
      sentiment: 'bearish',
      content: [
        'Geopolitical Risk: Escalation in the Middle East represents the primary exogenous shock risk. Any disruption to Strait of Hormuz transit could push oil prices above $100/bbl, triggering an inflation resurgence that would force central banks to reverse course on easing timelines. Our base case assigns a 15% probability to this scenario.',
        'Fiscal Sustainability: US fiscal deficits running at 6.5% of GDP during a period of full employment raise structural concerns. The upcoming Treasury refunding auctions will test market absorption capacity. A failed auction or significant tail concession could trigger a bond market sell-off reminiscent of the October 2023 episode.',
        'China Deflation Spiral: Despite Beijing\'s aggressive stimulus measures, the Chinese economy shows persistent deflationary pressures. Property sector stress continues with a further 12% decline in new home sales YoY. If the deflationary impulse deepens, it could export disinflation globally, complicating Western central bank policy calibration.',
        'AI Capex Bubble Risk: Technology sector valuations are predicated on a sustained AI capital expenditure cycle. Any indication that hyperscaler spending is decelerating could trigger a meaningful de-rating in the semiconductor and infrastructure value chain. Early signals from cloud computing utilization rates warrant monitoring.',
      ],
    },
    {
      id: 'sector-analysis',
      title: 'Sector Analysis',
      sentiment: 'neutral',
      content: [
        'Technology (Overweight): AI infrastructure buildout continues to drive earnings growth. Semiconductor revenues are tracking 25% above prior peak, with data center GPU demand showing no signs of saturation. Software names are benefiting from AI-driven pricing power in enterprise contracts. Key risk is valuation compression if earnings disappoint.',
        'Healthcare (Overweight): Defensive characteristics combined with GLP-1 drug cycle create an attractive risk-reward profile. Large-cap pharma trading at a 15% P/E discount to the broader market with superior earnings visibility. Biotech M&A cycle accelerating as Big Pharma addresses patent cliff concerns.',
        'Energy (Market Weight): OPEC+ discipline maintains a floor under oil prices, but demand growth is moderating as Chinese economic momentum wanes. Natural gas presents asymmetric upside potential heading into the winter hedging season. Favor integrated majors over pure-play E&P given capital discipline focus.',
        'Financials (Market Weight): Net interest margins have stabilized but are unlikely to expand further in a rate-pause environment. Trading revenues remain robust on elevated volatility. Insurance sector benefits from hardening pricing cycle. Regional banks face continued CRE exposure headwinds.',
        'Real Estate (Underweight): Commercial real estate fundamentals remain challenged, particularly in office segment where vacancy rates hover near 20% in major metros. Residential REITs show better dynamics with housing supply deficit providing structural support, but affordability constraints limit upside.',
      ],
    },
    {
      id: 'fx-commodities',
      title: 'FX & Commodities Intelligence',
      sentiment: 'neutral',
      content: [
        'US Dollar: The DXY has softened to the 104-105 range as market participants price in a Fed pause. However, we expect dollar strength to reassert in H2 2026 as rate differentials remain supportive versus EUR and JPY. The key level to watch is 103.50 -- a decisive break below would shift our structural outlook to bearish.',
        'Gold: The yellow metal\'s surge above $3,300 reflects a confluence of central bank accumulation (particularly by China, India, and Turkey), geopolitical hedging demand, and expectations of eventual monetary easing. Our 12-month target is $3,600 with risk skewed to the upside if de-dollarization trends accelerate.',
        'Crude Oil: WTI crude is range-bound between $72-$82, with OPEC+ supply management providing a floor and slowing Chinese demand capping upside. The strategic petroleum reserve rebuild program adds marginal demand. We maintain a neutral stance with a bias toward long positions on dips below $74.',
        'Copper: Dr. Copper is signaling cautious optimism at $4.52/lb, supported by electrification demand and supply-side constraints from underinvestment in new mining capacity. Long-term structural deficit thesis remains intact, with projected shortfall of 4.7 million tonnes by 2030.',
      ],
    },
    {
      id: 'recommendations',
      title: 'Strategic Recommendations',
      sentiment: 'bullish',
      content: [
        '1. Maintain Equity Overweight with Quality Tilt: Favor companies with strong balance sheets, sustainable competitive advantages, and demonstrated pricing power. Target 60-65% equity allocation with a barbell approach -- quality growth (tech/healthcare) complemented by defensive yield (utilities/staples).',
        '2. Duration Management: Keep fixed income duration at 3-4 years, below benchmark. Opportunistically add 10Y+ Treasury exposure on any yield spike above 4.75%. Allocate 15-20% to investment-grade corporate bonds in the 3-5Y segment.',
        '3. Commodity Diversification: Maintain 5-8% allocation to commodities with emphasis on gold (3-4%) and broad commodity index exposure (2-4%). Gold serves as both a geopolitical hedge and a portfolio diversifier with improving correlation characteristics.',
        '4. Alternative Assets: Increase allocation to private credit strategies capturing illiquidity premium of 200-300bps over public markets. Select infrastructure investments targeting the energy transition and digital infrastructure themes.',
        '5. Risk Management: Implement collar strategies on concentrated equity positions. Maintain 8-10% cash allocation for tactical deployment during volatility events. Monitor VIX term structure for signs of complacency -- current sub-15 levels suggest options protection is attractively priced.',
      ],
    },
  ],

  disclaimer:
    'This report is generated by Glimmora MacroMind AGI for informational and analytical purposes only. It does not constitute investment advice, a solicitation, or a recommendation to buy or sell any securities. Past performance is not indicative of future results. All data and projections are based on publicly available information and proprietary AI analysis as of the publication date.',
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function MetricCard({ metric }: { metric: KeyMetric }) {
  // Labels arriving as "Section — Metric" are split for visual hierarchy.
  const hasContext = typeof metric.label === 'string' && metric.label.includes(' — ')
  const [contextPart, namePart] = hasContext
    ? metric.label.split(' — ')
    : ['', metric.label]
  const trend = (metric.change || '').trim()
  const hasTrend = trend.length > 0 && trend !== 'Unchanged' && trend !== '-'

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-xs)] transition-all duration-200 hover:-translate-y-[1px] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)]">
      {/* Accent left bar */}
      <span
        aria-hidden
        className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full ${
          metric.positive ? 'bg-emerald-500/70' : 'bg-red-500/70'
        }`}
      />

      <div className="pl-2.5">
        {contextPart && (
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-faint)] truncate">
            {contextPart}
          </p>
        )}
        <p
          className="text-[10.5px] font-semibold uppercase tracking-[0.10em] text-[var(--text-muted)] line-clamp-1"
          title={namePart}
        >
          {namePart}
        </p>
        <p className="mt-2 text-[22px] font-bold leading-none tracking-tight text-[var(--text-primary)] tabular-nums">
          {metric.value}
        </p>
        {hasTrend && (
          <p
            className={`mt-1.5 inline-flex items-center text-[11px] font-semibold tabular-nums ${
              metric.positive ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            <span className="mr-1">{metric.positive ? '▲' : '▼'}</span>
            {trend}
          </p>
        )}
      </div>
    </div>
  )
}

function SectionBlock({ section }: { section: ReportSection }) {
  const sentimentColors: Record<string, { bg: string; text: string; label: string }> = {
    bullish: { bg: 'bg-emerald-900/40', text: 'text-emerald-400', label: 'BULLISH' },
    bearish: { bg: 'bg-red-900/40', text: 'text-red-400', label: 'BEARISH' },
    neutral: { bg: 'bg-slate-700/40', text: 'text-slate-300', label: 'NEUTRAL' },
  }

  const s = section.sentiment ? sentimentColors[section.sentiment] : null

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h3 className="text-lg font-bold text-slate-100">{section.title}</h3>
        {s && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${s.bg} ${s.text} uppercase tracking-wider`}>
            {s.label}
          </span>
        )}
      </div>
      <div className="space-y-3">
        {section.content.map((paragraph, i) => (
          <p key={i} className="text-sm leading-7 text-slate-300">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Table of Contents Navigation
// ---------------------------------------------------------------------------

function TableOfContents({
  sections,
  activeSection,
  onNavigate,
}: {
  sections: ReportSection[]
  activeSection: string
  onNavigate: (id: string) => void
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
        Contents
      </p>
      <button
        onClick={() => onNavigate('executive-summary')}
        className={`block w-full text-left text-xs py-1.5 px-3 rounded transition-colors ${
          activeSection === 'executive-summary'
            ? 'text-emerald-400 bg-emerald-900/20'
            : 'text-slate-400 hover:text-slate-200 hover:bg-[#232838]'
        }`}
      >
        Executive Summary
      </button>
      <button
        onClick={() => onNavigate('key-metrics')}
        className={`block w-full text-left text-xs py-1.5 px-3 rounded transition-colors ${
          activeSection === 'key-metrics'
            ? 'text-emerald-400 bg-emerald-900/20'
            : 'text-slate-400 hover:text-slate-200 hover:bg-[#232838]'
        }`}
      >
        Key Metrics
      </button>
      {sections.map((s) => (
        <button
          key={s.id}
          onClick={() => onNavigate(s.id)}
          className={`block w-full text-left text-xs py-1.5 px-3 rounded transition-colors ${
            activeSection === s.id
              ? 'text-emerald-400 bg-emerald-900/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#232838]'
          }`}
        >
          {s.title}
        </button>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Reports Page
// ---------------------------------------------------------------------------

export default function ReportsPage() {
  const [loading, setLoading] = useState(true)
  const [report, setReport] = useState<MacroReport | null>(null)
  const [activeSection, setActiveSection] = useState('executive-summary')

  useEffect(() => {
    let cancelled = false

    async function fetchReport() {
      try {
        const { api } = await import('@/lib/api')
        const data = await api.getMacroReport()
        if (!cancelled && data) {
          setReport(data as MacroReport)
          setLoading(false)
          return
        }
      } catch (err) {
        console.error('[MacroMind] Reports API failed:', err)
      }

      if (!cancelled) {
        setReport(FALLBACK_REPORT)
        setLoading(false)
      }
    }

    fetchReport()
    return () => { cancelled = true }
  }, [])

  function scrollTo(id: string) {
    setActiveSection(id)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (loading) return <SharedLoadingPulse />
  if (!report) return null

  return (
    <div className="min-h-screen bg-[#0a0e17] p-6">
      {/* Report header */}
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Classification & Meta */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <SharedBadge variant="warning" className="mb-3">
              {report.classification}
            </SharedBadge>
            <h1 className="text-3xl font-bold text-slate-100 tracking-tight leading-tight">
              {report.title}
            </h1>
            <p className="text-sm text-slate-400 mt-2">{report.subtitle}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm text-slate-400">{report.date}</p>
            <p className="text-xs text-slate-500 mt-1">{report.author}</p>
          </div>
        </div>

        {/* Content area with sidebar TOC */}
        <div className="flex gap-8">
          {/* Sidebar TOC -- hidden on mobile */}
          <aside className="hidden lg:block w-56 shrink-0 sticky top-6 self-start">
            <SharedCard>
              <TableOfContents
                sections={report.sections}
                activeSection={activeSection}
                onNavigate={scrollTo}
              />
            </SharedCard>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-8">
            {/* Executive Summary */}
            <SharedCard id="executive-summary">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-6 bg-emerald-400 rounded-full" />
                  <h2 className="text-lg font-bold text-slate-100">
                    Executive Summary
                  </h2>
                </div>
                <p className="text-sm leading-7 text-slate-300">
                  {report.executiveSummary}
                </p>
              </div>
            </SharedCard>

            {/* Key Metrics Grid */}
            <div id="key-metrics">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-6 bg-blue-400 rounded-full" />
                <h2 className="text-lg font-bold text-slate-100">Key Metrics</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {report.keyMetrics.map((m) => (
                  <MetricCard key={m.label} metric={m} />
                ))}
              </div>
            </div>

            {/* Report Sections */}
            {report.sections.map((section) => (
              <SharedCard key={section.id} id={section.id}>
                <SectionBlock section={section} />
              </SharedCard>
            ))}

            {/* Disclaimer */}
            <div className="border-t border-[#2a3040] pt-6">
              <p className="text-xs text-slate-600 leading-5 italic">
                {report.disclaimer}
              </p>
            </div>

            {/* Report footer */}
            <div className="flex items-center justify-between border-t border-[#2a3040] pt-4 pb-8">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-slate-500">
                  AI-Generated Analysis
                </span>
              </div>
              <span className="text-xs text-slate-600">
                Glimmora MacroMind v2.0
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
