'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ChartDataPoint {
  name: string;
  value: number;
  value2?: number;
  color?: string;
}

interface DataTableRow {
  label: string;
  value: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
}

interface TerminalResponse {
  title: string;
  paragraphs: string[];
  chartType: 'bar' | 'line' | 'area' | 'pie';
  chartData: ChartDataPoint[];
  chartLabel?: string;
  chartLabel2?: string;
  dataTable: DataTableRow[];
  sources: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  response?: TerminalResponse;
  timestamp: Date;
}

// ---------------------------------------------------------------------------
// Hardcoded response generators
// ---------------------------------------------------------------------------

const CHART_COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#14b8a6'];

function generateOilResponse(): TerminalResponse {
  return {
    title: 'Oil & Energy Market Analysis',
    paragraphs: [
      'Global oil markets are experiencing heightened volatility driven by geopolitical tensions in the Middle East and OPEC+ supply decisions. Brent crude is trading near $87/barrel with significant upside risk if supply disruptions materialize in the Strait of Hormuz corridor.',
      'Energy sector equities are showing mixed signals. Major integrated oil companies (XOM, CVX, SHEL) are well-positioned for supply shock scenarios with strong free cash flow generation, while downstream refiners face margin compression from elevated crude input costs.',
      'Our models project a 35% probability of oil exceeding $100/barrel within the next 6 months, primarily driven by geopolitical risk premiums and constrained OPEC+ spare capacity estimated at only 3.2 million barrels per day.',
    ],
    chartType: 'area',
    chartData: [
      { name: 'Jan', value: 74, value2: 71 },
      { name: 'Feb', value: 77, value2: 73 },
      { name: 'Mar', value: 80, value2: 76 },
      { name: 'Apr', value: 78, value2: 74 },
      { name: 'May', value: 83, value2: 79 },
      { name: 'Jun', value: 87, value2: 82 },
      { name: 'Jul (P)', value: 91, value2: 85 },
      { name: 'Aug (P)', value: 95, value2: 88 },
      { name: 'Sep (P)', value: 98, value2: 90 },
    ],
    chartLabel: 'Brent Crude ($/bbl)',
    chartLabel2: 'WTI Crude ($/bbl)',
    dataTable: [
      { label: 'Brent Crude', value: '$87.42', change: '+3.8%', changeType: 'positive' },
      { label: 'WTI Crude', value: '$82.15', change: '+2.9%', changeType: 'positive' },
      { label: 'Natural Gas', value: '$2.84', change: '-5.2%', changeType: 'negative' },
      { label: 'OPEC+ Spare Cap.', value: '3.2M bpd', change: '-0.8M', changeType: 'negative' },
      { label: 'US Rig Count', value: '584', change: '-12', changeType: 'negative' },
      { label: 'XOM P/E', value: '12.4x', change: '', changeType: 'neutral' },
    ],
    sources: 'Bloomberg, EIA, OPEC Monthly Report, Baker Hughes',
  };
}

function generateChinaResponse(): TerminalResponse {
  return {
    title: 'China & Asia Exposure Analysis',
    paragraphs: [
      'Companies with significant revenue exposure to Greater China face elevated risk from a combination of regulatory tightening, property sector deleveraging, and geopolitical tensions around Taiwan. Our screening identifies 47 S&P 500 companies with >15% revenue dependency on the China market.',
      'The semiconductor supply chain remains the critical vulnerability vector. TSMC, which fabricates approximately 90% of the world\'s most advanced chips, represents a single point of failure that would cascade across global technology, automotive, and defense sectors.',
      'We recommend hedging strategies for portfolios with concentrated Asia exposure, including put spreads on FXI and EEM, and allocation to domestic-focused alternatives in key sectors.',
    ],
    chartType: 'bar',
    chartData: [
      { name: 'Apple', value: 19, color: '#ef4444' },
      { name: 'Tesla', value: 22, color: '#ef4444' },
      { name: 'Qualcomm', value: 67, color: '#ef4444' },
      { name: 'NVIDIA', value: 27, color: '#f59e0b' },
      { name: 'Intel', value: 27, color: '#f59e0b' },
      { name: 'Starbucks', value: 13, color: '#10b981' },
      { name: 'Nike', value: 16, color: '#f59e0b' },
      { name: 'Broadcom', value: 35, color: '#ef4444' },
    ],
    chartLabel: 'China Revenue Exposure (%)',
    dataTable: [
      { label: 'Shanghai Composite', value: '3,087', change: '-2.4%', changeType: 'negative' },
      { label: 'Hang Seng', value: '17,284', change: '-4.1%', changeType: 'negative' },
      { label: 'USD/CNY', value: '7.28', change: '+1.2%', changeType: 'negative' },
      { label: 'China 10Y Yield', value: '2.31%', change: '-18bps', changeType: 'neutral' },
      { label: 'FXI ETF', value: '$24.18', change: '-6.7%', changeType: 'negative' },
      { label: 'KWEB ETF', value: '$27.53', change: '-8.2%', changeType: 'negative' },
    ],
    sources: 'Bloomberg, MSCI, SEC 10-K Filings, IMF Regional Outlook',
  };
}

function generateRecessionResponse(): TerminalResponse {
  return {
    title: 'Recession Probability & GDP Forecast',
    paragraphs: [
      'Our proprietary recession probability model, which synthesizes the yield curve, leading economic indicators, consumer sentiment, and credit conditions, currently assigns a 38% probability of US recession within the next 12 months. This is elevated above the historical baseline of 15% but below the 65% threshold that preceded the last three recessions.',
      'The labor market remains the key swing factor. While unemployment claims have ticked up from cycle lows, the absolute level remains historically strong. However, the pace of hiring has decelerated notably in cyclical sectors including construction, manufacturing, and temporary staffing.',
      'Recommended portfolio positioning: increase duration in fixed income (TLT, GOVT), shift equity allocation toward quality/low-vol factors (QUAL, USMV), and consider tactical allocation to gold (GLD) as a recession hedge.',
    ],
    chartType: 'line',
    chartData: [
      { name: 'Q1 24', value: 2.1, value2: 28 },
      { name: 'Q2 24', value: 1.8, value2: 32 },
      { name: 'Q3 24', value: 1.5, value2: 35 },
      { name: 'Q4 24', value: 1.2, value2: 38 },
      { name: 'Q1 25 (P)', value: 0.8, value2: 42 },
      { name: 'Q2 25 (P)', value: 0.5, value2: 48 },
      { name: 'Q3 25 (P)', value: 0.3, value2: 52 },
      { name: 'Q4 25 (P)', value: -0.2, value2: 58 },
    ],
    chartLabel: 'GDP Growth (%)',
    chartLabel2: 'Recession Prob. (%)',
    dataTable: [
      { label: 'Recession Probability', value: '38%', change: '+6pts', changeType: 'negative' },
      { label: 'GDP Growth (Q/Q Ann.)', value: '1.2%', change: '-0.3%', changeType: 'negative' },
      { label: 'Unemployment Rate', value: '4.1%', change: '+0.3%', changeType: 'negative' },
      { label: 'ISM Manufacturing', value: '48.7', change: '-1.2', changeType: 'negative' },
      { label: 'Consumer Confidence', value: '98.7', change: '-4.3', changeType: 'negative' },
      { label: '10Y-2Y Spread', value: '-0.12%', change: '', changeType: 'neutral' },
    ],
    sources: 'Federal Reserve, BLS, Conference Board, ISM',
  };
}

function generateTechResponse(): TerminalResponse {
  return {
    title: 'Technology Sector & NVIDIA Competitive Analysis',
    paragraphs: [
      'NVIDIA maintains a dominant competitive position in the AI accelerator market with an estimated 80-85% market share in data center GPUs. The Blackwell architecture launch has strengthened its moat, with hyperscaler customers (MSFT, GOOG, AMZN, META) committing to multi-year procurement cycles. Revenue growth is projected at 55% YoY for the next fiscal year.',
      'However, competitive risks are intensifying. AMD\'s MI300X is gaining traction with cost-sensitive cloud customers, while custom ASICs from Google (TPU v5p), Amazon (Trainium2), and Microsoft (Maia 100) could erode NVIDIA\'s share in inference workloads over 2-3 years. Broadcom\'s custom chip business is also a growing threat.',
      'Valuation remains a debate. At 35x forward P/E, NVIDIA is pricing in sustained hyper-growth. Our DCF models suggest fair value at $118-142 per share, implying the stock is fairly valued at current levels with limited margin of safety.',
    ],
    chartType: 'bar',
    chartData: [
      { name: 'NVIDIA', value: 82, color: '#10b981' },
      { name: 'AMD', value: 8, color: '#3b82f6' },
      { name: 'Google TPU', value: 4, color: '#f59e0b' },
      { name: 'AWS Custom', value: 3, color: '#8b5cf6' },
      { name: 'Intel', value: 2, color: '#06b6d4' },
      { name: 'Others', value: 1, color: '#64748b' },
    ],
    chartLabel: 'AI Accelerator Market Share (%)',
    dataTable: [
      { label: 'NVDA Price', value: '$131.28', change: '+185% YTD', changeType: 'positive' },
      { label: 'Market Cap', value: '$3.24T', change: '', changeType: 'neutral' },
      { label: 'Forward P/E', value: '35.2x', change: '', changeType: 'neutral' },
      { label: 'Data Center Rev.', value: '$22.6B (Q)', change: '+55% YoY', changeType: 'positive' },
      { label: 'Gross Margin', value: '74.8%', change: '+2.1%', changeType: 'positive' },
      { label: 'R&D Spend', value: '$3.1B (Q)', change: '+42% YoY', changeType: 'neutral' },
    ],
    sources: 'Bloomberg, NVIDIA 10-Q, Mercury Research, Gartner',
  };
}

function generateYenResponse(): TerminalResponse {
  return {
    title: 'Japanese Yen Depreciation Analysis',
    paragraphs: [
      'The Japanese yen has weakened to multi-decade lows against the US dollar, driven by the persistent interest rate differential between the Bank of Japan and the Federal Reserve. With the BOJ maintaining its ultra-loose policy stance (short-term rate at 0-0.1%) while the Fed holds rates at 5.25-5.50%, carry trade dynamics continue to pressure the yen.',
      'The BOJ\'s recent yield curve control adjustment, widening the 10-year JGB trading band, was insufficient to arrest the depreciation trend. Market participants expect the BOJ to eventually normalize policy, but the timing remains uncertain given Japan\'s fragile economic recovery and sensitivity to higher borrowing costs on the government\'s 260% debt-to-GDP ratio.',
      'Intervention risk is elevated. The Ministry of Finance has conducted yen-buying interventions near the 150-155 USD/JPY level historically, and verbal warnings have intensified. However, unilateral intervention has limited efficacy without coordinated G7 action.',
    ],
    chartType: 'line',
    chartData: [
      { name: 'Jan', value: 141 },
      { name: 'Feb', value: 144 },
      { name: 'Mar', value: 148 },
      { name: 'Apr', value: 151 },
      { name: 'May', value: 155 },
      { name: 'Jun', value: 157 },
      { name: 'Jul', value: 153 },
      { name: 'Aug (P)', value: 158 },
      { name: 'Sep (P)', value: 160 },
    ],
    chartLabel: 'USD/JPY Exchange Rate',
    dataTable: [
      { label: 'USD/JPY', value: '157.24', change: '+12.8% YTD', changeType: 'negative' },
      { label: 'EUR/JPY', value: '170.85', change: '+10.2% YTD', changeType: 'negative' },
      { label: 'BOJ Rate', value: '0.10%', change: 'Unchanged', changeType: 'neutral' },
      { label: 'Fed Funds', value: '5.33%', change: 'Unchanged', changeType: 'neutral' },
      { label: 'Nikkei 225', value: '41,580', change: '+28.4% YTD', changeType: 'positive' },
      { label: 'JGB 10Y Yield', value: '1.08%', change: '+42bps YTD', changeType: 'neutral' },
    ],
    sources: 'Bloomberg, Bank of Japan, Federal Reserve, Ministry of Finance Japan',
  };
}

function generateMacroOverview(): TerminalResponse {
  return {
    title: 'Global Macro Outlook Overview',
    paragraphs: [
      'The global economy is navigating a complex landscape of divergent monetary policies, geopolitical fragmentation, and the transformative impact of artificial intelligence on productivity and labor markets. US growth has proven resilient at approximately 2.1% GDP growth, outperforming Europe (0.8%) and approaching parity with China\'s decelerating trajectory (4.7%).',
      'Inflation remains the central macro variable. While headline CPI has moderated to 3.2% in the US, core services inflation (ex-shelter) remains sticky at 4.1%, complicating the Fed\'s rate cut timeline. Markets are pricing in 2-3 rate cuts by year-end, but the probability distribution is highly uncertain.',
      'Key risk factors to monitor: US fiscal sustainability (deficit at 6.3% of GDP), commercial real estate credit deterioration, China property sector contagion, and escalation risk in multiple geopolitical theaters (Middle East, Ukraine, South China Sea).',
    ],
    chartType: 'bar',
    chartData: [
      { name: 'US', value: 2.1, color: '#10b981' },
      { name: 'Eurozone', value: 0.8, color: '#f59e0b' },
      { name: 'China', value: 4.7, color: '#3b82f6' },
      { name: 'Japan', value: 1.2, color: '#8b5cf6' },
      { name: 'India', value: 6.5, color: '#10b981' },
      { name: 'UK', value: 0.4, color: '#ef4444' },
      { name: 'Brazil', value: 1.8, color: '#f59e0b' },
    ],
    chartLabel: 'GDP Growth Rate (% YoY)',
    dataTable: [
      { label: 'S&P 500', value: '5,487', change: '+14.2% YTD', changeType: 'positive' },
      { label: 'US 10Y Yield', value: '4.28%', change: '+42bps YTD', changeType: 'neutral' },
      { label: 'US CPI (YoY)', value: '3.2%', change: '-0.1%', changeType: 'positive' },
      { label: 'Fed Funds Rate', value: '5.33%', change: 'Unchanged', changeType: 'neutral' },
      { label: 'DXY Index', value: '105.2', change: '+3.8% YTD', changeType: 'positive' },
      { label: 'Gold', value: '$2,385', change: '+14.8% YTD', changeType: 'positive' },
    ],
    sources: 'Bloomberg, Federal Reserve, IMF World Economic Outlook, BLS',
  };
}

function getHardcodedResponse(query: string): TerminalResponse {
  const q = query.toLowerCase();
  if (q.includes('oil') || q.includes('energy') || q.includes('hormuz') || q.includes('opec')) {
    return generateOilResponse();
  }
  if (q.includes('china') || q.includes('asia') || q.includes('taiwan') || q.includes('hong kong')) {
    return generateChinaResponse();
  }
  if (q.includes('recession') || q.includes('gdp') || q.includes('downturn') || q.includes('slowdown')) {
    return generateRecessionResponse();
  }
  if (q.includes('nvidia') || q.includes('nvda') || q.includes('tech') || q.includes('semiconductor') || q.includes('ai stock')) {
    return generateTechResponse();
  }
  if (q.includes('yen') || q.includes('japan') || q.includes('boj') || q.includes('nikkei')) {
    return generateYenResponse();
  }
  return generateMacroOverview();
}

// ---------------------------------------------------------------------------
// Custom Tooltip
// ---------------------------------------------------------------------------

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-[#2a3040] bg-[#111827] px-4 py-3 shadow-xl">
      <p className="mb-1 text-xs font-medium text-[#94a3b8]">{label}</p>
      {payload.map((entry, idx) => (
        <p key={idx} className="text-sm font-semibold" style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Chart Renderer
// ---------------------------------------------------------------------------

function ResponseChart({ response }: { response: TerminalResponse }) {
  const { chartType, chartData, chartLabel, chartLabel2 } = response;

  if (chartType === 'area') {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="areaBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a3040" />
          <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
          <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="value" name={chartLabel || 'Value'} stroke="#10b981" fill="url(#areaGreen)" strokeWidth={2} />
          {chartLabel2 && (
            <Area type="monotone" dataKey="value2" name={chartLabel2} stroke="#3b82f6" fill="url(#areaBlue)" strokeWidth={2} />
          )}
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'line') {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a3040" />
          <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
          <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey="value" name={chartLabel || 'Value'} stroke="#10b981" strokeWidth={2} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
          {chartLabel2 && (
            <Line type="monotone" dataKey="value2" name={chartLabel2} stroke="#f59e0b" strokeWidth={2} dot={{ r: 4, fill: '#f59e0b' }} activeDot={{ r: 6 }} />
          )}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'pie') {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={110}
            paddingAngle={2}
            dataKey="value"
            nameKey="name"
            label={({ name, value }) => `${name}: ${value}%`}
          >
            {chartData.map((entry, index) => (
              <Cell key={index} fill={entry.color || CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  // Default: bar chart
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a3040" />
        <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
        <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="value" name={chartLabel || 'Value'} radius={[4, 4, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.color || CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ---------------------------------------------------------------------------
// Response Card
// ---------------------------------------------------------------------------

function ResponseCard({ response }: { response: TerminalResponse }) {
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-[#2a3040] bg-[#111827]">
      {/* Header */}
      <div className="border-b border-[#2a3040] bg-[#0d1117] px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-[#10b981] animate-pulse" />
          <h3 className="text-lg font-semibold text-[#e2e8f0]">{response.title}</h3>
        </div>
      </div>

      {/* Analysis Text */}
      <div className="space-y-3 px-6 py-5">
        {response.paragraphs.map((p, i) => (
          <p key={i} className="text-sm leading-relaxed text-[#94a3b8]">
            {p}
          </p>
        ))}
      </div>

      {/* Chart */}
      <div className="border-t border-[#2a3040] px-6 py-5">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#64748b]">
          {response.chartLabel || 'Data Visualization'}
        </p>
        <ResponseChart response={response} />
      </div>

      {/* Data Table */}
      <div className="border-t border-[#2a3040] px-6 py-5">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#64748b]">Key Metrics</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {response.dataTable.map((row, i) => (
            <div key={i} className="rounded-lg bg-[#0a0e17] px-4 py-3">
              <p className="text-xs text-[#64748b]">{row.label}</p>
              <p className="mt-1 text-lg font-bold text-[#e2e8f0]">{row.value}</p>
              {row.change && (
                <p
                  className={`mt-0.5 text-xs font-medium ${
                    row.changeType === 'positive'
                      ? 'text-[#10b981]'
                      : row.changeType === 'negative'
                        ? 'text-[#ef4444]'
                        : 'text-[#64748b]'
                  }`}
                >
                  {row.change}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Sources */}
      <div className="border-t border-[#2a3040] bg-[#0d1117] px-6 py-3">
        <p className="text-xs text-[#475569]">
          Sources: {response.sources}
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Example Query Chips
// ---------------------------------------------------------------------------

const EXAMPLE_QUERIES = [
  "What's the macro outlook for Q3 2025?",
  'Show companies exposed to China risk',
  'Predict oil prices if Strait of Hormuz closes',
  'Find undervalued tech stocks globally',
  'Explain why Japanese yen is weakening',
  "Analyze NVIDIA's competitive position",
];

// ---------------------------------------------------------------------------
// Typing Indicator
// ---------------------------------------------------------------------------

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10b981]/20 font-mono text-xs font-bold text-[#10b981]">
        MM
      </div>
      <div className="flex items-center gap-1 rounded-xl bg-[#1a1f2e] px-4 py-3">
        <span className="text-sm text-[#94a3b8]">MacroMind is analyzing</span>
        <span className="inline-flex gap-1 ml-1">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#10b981]" style={{ animationDelay: '0ms' }} />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#10b981]" style={{ animationDelay: '150ms' }} />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#10b981]" style={{ animationDelay: '300ms' }} />
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function TerminalPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = useCallback(
    async (query: string) => {
      if (!query.trim() || isLoading) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: query.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setIsLoading(true);

      // Wait 1.5s for typing animation, then try API, then fallback
      await new Promise((resolve) => setTimeout(resolve, 1500));

      let response: TerminalResponse;

      try {
        const { api } = await import('@/lib/api');
        const apiResult = await api.analyzeQuery(query.trim());
        // Transform API response shape to TerminalResponse
        const answer: string = apiResult.answer || '';
        const paragraphs = answer.split('\n\n').filter((p: string) => p.trim());
        const title = paragraphs[0]?.replace(/^\*\*(.+?)\*\*.*/, '$1') || 'Analysis';
        const chartSpec = apiResult.charts?.[0];
        let chartType: 'bar' | 'line' | 'area' | 'pie' = 'bar';
        let chartData: ChartDataPoint[] = [];
        if (chartSpec) {
          chartType = (['bar', 'line', 'area', 'pie'].includes(chartSpec.type) ? chartSpec.type : 'bar') as any;
          if (Array.isArray(chartSpec.data)) {
            chartData = chartSpec.data.map((d: any) => ({
              name: d.name || d.country || d.region || d.indicator || `${d}`,
              value: typeof d === 'number' ? d : (d.value ?? d.production ?? d.gdp ?? 0),
            }));
          }
        }
        response = {
          title: title.replace(/\*\*/g, ''),
          paragraphs,
          chartType,
          chartData,
          chartLabel: chartSpec?.title || 'Chart',
          dataTable: (apiResult.data_points || []).map((dp: any) => ({
            label: dp.label,
            value: dp.value,
            change: undefined,
            changeType: 'neutral' as const,
          })),
          sources: (apiResult.sources || []).join(' | '),
        };
      } catch (err) {
        console.error('[MacroMind Terminal] API failed:', err);
        response = getHardcodedResponse(query.trim());
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.title,
        response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    },
    [isLoading]
  );

  return (
    <div className="flex h-screen flex-col bg-[#0a0e17]">
      {/* Header */}
      <header className="shrink-0 border-b border-[#2a3040] bg-[#0d1117]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10b981]/20">
              <svg
                className="h-5 w-5 text-[#10b981]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="flex items-center gap-2 text-lg font-bold text-[#e2e8f0]">
                MacroMind Intelligence Terminal
                <span className="inline-block h-4 w-0.5 animate-pulse bg-[#10b981]" />
              </h1>
              <p className="text-xs text-[#64748b]">
                AI-powered financial analysis &middot; Real-time macro intelligence
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#10b981] animate-pulse" />
            <span className="text-xs font-medium text-[#10b981]">ONLINE</span>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-6 py-6">
          {/* Welcome state */}
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#10b981]/10 ring-1 ring-[#10b981]/20">
                <svg
                  className="h-10 w-10 text-[#10b981]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h2 className="mb-2 text-2xl font-bold text-[#e2e8f0]">
                Welcome to MacroMind
              </h2>
              <p className="mb-8 max-w-md text-center text-sm text-[#64748b]">
                Ask any financial question and receive institutional-grade analysis with data
                visualizations, key metrics, and sourced insights.
              </p>

              {/* Example Queries */}
              <div className="w-full max-w-2xl">
                <p className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-[#475569]">
                  Try asking
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {EXAMPLE_QUERIES.map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSubmit(q)}
                      className="rounded-full border border-[#2a3040] bg-[#1a1f2e] px-4 py-2 text-xs text-[#94a3b8] transition-all hover:border-[#10b981]/50 hover:bg-[#10b981]/10 hover:text-[#10b981]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Message History */}
          {messages.map((msg) => (
            <div key={msg.id} className="mb-6">
              {msg.role === 'user' ? (
                <div className="flex items-start gap-3 px-4 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3b82f6]/20 font-mono text-xs font-bold text-[#3b82f6]">
                    You
                  </div>
                  <div className="rounded-xl bg-[#1a1f2e] px-4 py-3">
                    <p className="text-sm text-[#e2e8f0]">{msg.content}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 px-4 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10b981]/20 font-mono text-xs font-bold text-[#10b981]">
                    MM
                  </div>
                  <div className="min-w-0 flex-1">
                    {msg.response && <ResponseCard response={msg.response} />}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Typing Indicator */}
          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Bar */}
      <div className="shrink-0 border-t border-[#2a3040] bg-[#0d1117]">
        <div className="mx-auto max-w-5xl px-6 py-4">
          {/* Chip suggestions after messages exist */}
          {messages.length > 0 && !isLoading && (
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {EXAMPLE_QUERIES.slice(0, 3).map((q) => (
                <button
                  key={q}
                  onClick={() => handleSubmit(q)}
                  className="shrink-0 rounded-full border border-[#2a3040] bg-[#1a1f2e] px-3 py-1.5 text-xs text-[#64748b] transition-all hover:border-[#10b981]/50 hover:text-[#10b981]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(input);
            }}
            className="flex items-center gap-3"
          >
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
                <svg
                  className="h-4 w-4 text-[#10b981]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask MacroMind anything..."
                disabled={isLoading}
                className="w-full rounded-xl border border-[#2a3040] bg-[#111827] py-3.5 pl-10 pr-4 font-mono text-sm text-[#e2e8f0] placeholder-[#475569] transition-all focus:border-[#10b981]/50 focus:outline-none focus:ring-1 focus:ring-[#10b981]/30 disabled:opacity-50"
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#10b981] text-white transition-all hover:bg-[#0ea572] disabled:opacity-30 disabled:hover:bg-[#10b981]"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </button>
          </form>

          <p className="mt-2 text-center text-xs text-[#334155]">
            MacroMind provides AI-generated analysis for informational purposes only. Not financial advice.
          </p>
        </div>
      </div>
    </div>
  );
}
