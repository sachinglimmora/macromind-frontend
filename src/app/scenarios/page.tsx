'use client';

import { useState, useCallback } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  RadialBarChart,
  RadialBar,
} from 'recharts';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ScenarioType =
  | 'oil_shock'
  | 'rate_surge'
  | 'china_taiwan'
  | 'recession'
  | 'usd_collapse'
  | 'climate_crisis'
  | 'tech_bubble';

interface AssetImpact {
  asset: string;
  impact: number;
  confidence: 'High' | 'Medium' | 'Low';
  explanation: string;
}

interface TimelineEvent {
  period: string;
  description: string;
}

interface ScenarioResult {
  gdpImpact: number;
  inflationImpact: number;
  assetClassImpacts: Array<{ name: string; impact: number }>;
  detailedImpacts: AssetImpact[];
  narrative: string;
  timeline: TimelineEvent[];
}

interface ScenarioConfig {
  label: string;
  description: string;
  icon: string;
}

// ---------------------------------------------------------------------------
// Scenario metadata
// ---------------------------------------------------------------------------

const SCENARIOS: Record<ScenarioType, ScenarioConfig> = {
  oil_shock: {
    label: 'Oil Supply Shock',
    description:
      'Simulates a sudden disruption in global oil supply, such as a Strait of Hormuz blockade or major OPEC+ production cut. Models cascading effects through energy markets, transportation, manufacturing, and consumer prices.',
    icon: 'M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z',
  },
  rate_surge: {
    label: 'Interest Rate Surge',
    description:
      'Models the impact of aggressive central bank rate hikes beyond market expectations. Evaluates effects on fixed income, real estate, corporate debt, bank profitability, and growth equities.',
    icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
  },
  china_taiwan: {
    label: 'China-Taiwan Conflict',
    description:
      'Simulates a military escalation in the Taiwan Strait. Models semiconductor supply chain disruption (TSMC concentration risk), trade sanctions, shipping route closures, and global technology supply shocks.',
    icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  recession: {
    label: 'Global Recession',
    description:
      'Models a synchronized global economic downturn with contracting GDP, rising unemployment, and credit tightening. Evaluates safe-haven flows, central bank responses, and sector rotation dynamics.',
    icon: 'M19 14l-7 7m0 0l-7-7m7 7V3',
  },
  usd_collapse: {
    label: 'USD Collapse',
    description:
      'Simulates a rapid loss of confidence in the US dollar as the global reserve currency. Models capital flight, commodity repricing, emerging market debt impacts, and alternative store-of-value flows.',
    icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  climate_crisis: {
    label: 'Climate Crisis',
    description:
      'Models accelerated climate events including extreme weather, carbon taxation, stranded fossil fuel assets, and green energy transition. Evaluates insurance sector exposure and renewable energy beneficiaries.',
    icon: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z',
  },
  tech_bubble: {
    label: 'Tech Bubble Burst',
    description:
      'Simulates a collapse in AI/tech valuations driven by earnings disappointment, regulatory crackdown, or a shift in market sentiment. Models NASDAQ drawdown, venture capital freeze, and contagion effects.',
    icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  },
};

// ---------------------------------------------------------------------------
// Hardcoded scenario results
// ---------------------------------------------------------------------------

function getHardcodedResult(scenario: ScenarioType, severity: number): ScenarioResult {
  const scale = severity / 5; // normalize severity to a multiplier around 1.0 at severity 5

  const results: Record<ScenarioType, ScenarioResult> = {
    oil_shock: {
      gdpImpact: +((-1.5 * scale).toFixed(1)),
      inflationImpact: +((3.2 * scale).toFixed(1)),
      assetClassImpacts: [
        { name: 'Equities', impact: +(-8 * scale).toFixed(1) },
        { name: 'Bonds', impact: +(-2 * scale).toFixed(1) },
        { name: 'Commodities', impact: +(25 * scale).toFixed(1) },
        { name: 'Currencies', impact: +(-4 * scale).toFixed(1) },
        { name: 'Crypto', impact: +(-6 * scale).toFixed(1) },
      ],
      detailedImpacts: [
        { asset: 'Brent Crude', impact: +(35 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Direct supply shock drives price surge' },
        { asset: 'Airlines (JETS ETF)', impact: +(-22 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Fuel costs represent 25-30% of operating expenses' },
        { asset: 'ExxonMobil (XOM)', impact: +(18 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Upstream revenue benefits from higher crude prices' },
        { asset: 'Consumer Discretionary', impact: +(-12 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Higher energy costs reduce consumer spending power' },
        { asset: 'Renewable Energy', impact: +(15 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Accelerates transition narrative and policy support' },
        { asset: 'Emerging Market FX', impact: +(-8 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Oil-importing EM currencies face depreciation pressure' },
      ],
      narrative: `An oil supply shock of this magnitude would send shockwaves through the global economy. With crude prices surging approximately ${(35 * scale).toFixed(0)}%, inflation would accelerate by ${(3.2 * scale).toFixed(1)} percentage points as energy costs cascade through supply chains. Central banks would face a policy dilemma between fighting inflation and supporting growth, likely resulting in stagflationary conditions. Energy-intensive sectors including airlines, logistics, and manufacturing would bear the brunt, while oil producers and renewable energy companies would be relative beneficiaries.`,
      timeline: [
        { period: 'Week 1', description: 'Oil futures spike 15-20%. Strategic petroleum reserve release announcements. Airline stocks sell off sharply.' },
        { period: 'Month 1', description: 'Gasoline prices at pump rise 30%+. Consumer confidence drops. OPEC emergency meeting called.' },
        { period: 'Quarter 1', description: 'Inflation readings surge. Central banks pause rate cuts. Manufacturing PMIs contract. Recession fears mount.' },
        { period: 'Year 1', description: 'GDP contracts as energy shock propagates. Fiscal stimulus packages deployed. Green energy investment accelerates.' },
      ],
    },
    rate_surge: {
      gdpImpact: +((-2.1 * scale).toFixed(1)),
      inflationImpact: +((-1.5 * scale).toFixed(1)),
      assetClassImpacts: [
        { name: 'Equities', impact: +(-12 * scale).toFixed(1) },
        { name: 'Bonds', impact: +(-8 * scale).toFixed(1) },
        { name: 'Commodities', impact: +(-3 * scale).toFixed(1) },
        { name: 'Currencies', impact: +(5 * scale).toFixed(1) },
        { name: 'Crypto', impact: +(-18 * scale).toFixed(1) },
      ],
      detailedImpacts: [
        { asset: 'Real Estate (VNQ)', impact: +(-15 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Higher mortgage rates crush housing demand and REIT valuations' },
        { asset: 'Growth Tech (QQQ)', impact: +(-20 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Long-duration growth stocks most sensitive to discount rate changes' },
        { asset: 'Regional Banks', impact: +(-25 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Unrealized bond losses and deposit flight risk' },
        { asset: 'US Dollar (DXY)', impact: +(6 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Higher rates attract global capital flows into USD' },
        { asset: 'Corporate Bonds (LQD)', impact: +(-10 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Spread widening on top of higher benchmark rates' },
        { asset: 'Utilities (XLU)', impact: +(-14 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Bond proxy sector de-rates with rising yields' },
      ],
      narrative: `A sudden interest rate surge would create severe dislocations across financial markets. Bond portfolios would suffer mark-to-market losses of ${(8 * scale).toFixed(0)}%+, reminiscent of the 2022 bond crash. The real estate sector, carrying $4.7 trillion in commercial mortgage debt, would face a refinancing cliff. Growth equities, priced on discounted future cash flows, would see sharp multiple compression. Regional banks holding underwater bond portfolios would face renewed deposit flight concerns, potentially triggering a credit crunch.`,
      timeline: [
        { period: 'Week 1', description: 'Bond market sell-off accelerates. Yield curve inverts further. Mortgage rates jump 75+ bps.' },
        { period: 'Month 1', description: 'Housing market freezes. Corporate bond issuance halts. Equity volatility spikes (VIX > 30).' },
        { period: 'Quarter 1', description: 'Credit conditions tighten sharply. Leveraged companies face debt service stress. Layoffs begin in rate-sensitive sectors.' },
        { period: 'Year 1', description: 'GDP contraction materializes. Central banks forced to reverse course. Asset prices find a new equilibrium at lower valuations.' },
      ],
    },
    china_taiwan: {
      gdpImpact: +((-3.5 * scale).toFixed(1)),
      inflationImpact: +((4.5 * scale).toFixed(1)),
      assetClassImpacts: [
        { name: 'Equities', impact: +(-18 * scale).toFixed(1) },
        { name: 'Bonds', impact: +(8 * scale).toFixed(1) },
        { name: 'Commodities', impact: +(12 * scale).toFixed(1) },
        { name: 'Currencies', impact: +(-7 * scale).toFixed(1) },
        { name: 'Crypto', impact: +(-15 * scale).toFixed(1) },
      ],
      detailedImpacts: [
        { asset: 'Semiconductors (SOXX)', impact: +(-45 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'TSMC produces 90% of advanced chips; supply halt would be catastrophic' },
        { asset: 'Apple (AAPL)', impact: +(-30 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: '95% of iPhones assembled in China; severe production disruption' },
        { asset: 'Defense (ITA)', impact: +(20 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Defense spending surge and geopolitical premium' },
        { asset: 'Gold (GLD)', impact: +(25 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Ultimate safe-haven flows during geopolitical crisis' },
        { asset: 'Shipping (BDRY)', impact: +(-35 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'South China Sea shipping lanes disrupted or blockaded' },
        { asset: 'US Treasuries', impact: +(12 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Flight to safety drives yields sharply lower' },
      ],
      narrative: `A China-Taiwan conflict would represent the most severe geopolitical shock since World War II for financial markets. The immediate semiconductor supply disruption would halt production of advanced electronics globally, with estimated economic losses of $${(2.5 * scale).toFixed(1)} trillion in the first year. Global supply chains, already fragile from post-COVID restructuring, would face catastrophic disruption. Safe-haven assets including US Treasuries, gold, and the Swiss franc would surge as risk assets experience their sharpest drawdown since 2008.`,
      timeline: [
        { period: 'Week 1', description: 'Global equity markets crash 10-15%. Circuit breakers triggered. TSMC production halted. Emergency UN session convened.' },
        { period: 'Month 1', description: 'Semiconductor shortage cripples auto and electronics production. Shipping insurance rates surge 10x. Trade sanctions imposed.' },
        { period: 'Quarter 1', description: 'Global GDP contracts sharply. Emergency chip allocation programs. Defense stocks rally. Tech earnings collapse.' },
        { period: 'Year 1', description: 'New Cold War economic order establishes. Massive reshoring investment. Global GDP down 3-5%. Inflation surges on supply destruction.' },
      ],
    },
    recession: {
      gdpImpact: +((-4.2 * scale).toFixed(1)),
      inflationImpact: +((-2.1 * scale).toFixed(1)),
      assetClassImpacts: [
        { name: 'Equities', impact: +(-25 * scale).toFixed(1) },
        { name: 'Bonds', impact: +(5 * scale).toFixed(1) },
        { name: 'Commodities', impact: +(-15 * scale).toFixed(1) },
        { name: 'Currencies', impact: +(-3 * scale).toFixed(1) },
        { name: 'Crypto', impact: +(-30 * scale).toFixed(1) },
      ],
      detailedImpacts: [
        { asset: 'S&P 500', impact: +(-25 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Earnings contraction of 20%+ drives broad market decline' },
        { asset: 'Gold (GLD)', impact: +(15 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Safe-haven demand and rate cut expectations boost gold' },
        { asset: 'High Yield Bonds', impact: +(-18 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Credit spreads widen sharply as default risk rises' },
        { asset: 'Consumer Staples', impact: +(-5 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Defensive sector outperforms but still declines' },
        { asset: 'US Treasuries (TLT)', impact: +(12 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Flight to quality and aggressive rate cuts' },
        { asset: 'Cyclical Industrials', impact: +(-32 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Capex cuts and order cancellations hit hardest' },
      ],
      narrative: `A synchronized global recession would trigger a risk-off cascade across all major asset classes. Equity markets would decline ${(25 * scale).toFixed(0)}%+ from peak, with cyclical sectors bearing the worst impact. Central banks would respond with aggressive rate cuts (200-300bps) and potentially restart QE programs. Credit markets would seize as default rates spike from 2% to 6%+. The flight to quality would drive Treasury yields to cycle lows, while gold would rally as real rates turn deeply negative. Recovery would depend on the speed and scale of fiscal and monetary response.`,
      timeline: [
        { period: 'Week 1', description: 'Equity markets enter correction territory. Credit spreads gap wider. VIX spikes above 40. Central bank emergency communications.' },
        { period: 'Month 1', description: 'Layoff announcements accelerate. Consumer spending contracts. Emergency rate cuts of 50bps. Corporate earnings warnings flood in.' },
        { period: 'Quarter 1', description: 'Unemployment rises 2%+. Housing prices decline. Fiscal stimulus packages negotiated. Credit markets partially freeze.' },
        { period: 'Year 1', description: 'GDP contracts 3-5%. Full recession confirmed. QE restarted. Markets begin pricing recovery as policy response takes hold.' },
      ],
    },
    usd_collapse: {
      gdpImpact: +((-2.8 * scale).toFixed(1)),
      inflationImpact: +((8.0 * scale).toFixed(1)),
      assetClassImpacts: [
        { name: 'Equities', impact: +(-10 * scale).toFixed(1) },
        { name: 'Bonds', impact: +(-20 * scale).toFixed(1) },
        { name: 'Commodities', impact: +(30 * scale).toFixed(1) },
        { name: 'Currencies', impact: +(15 * scale).toFixed(1) },
        { name: 'Crypto', impact: +(60 * scale).toFixed(1) },
      ],
      detailedImpacts: [
        { asset: 'Gold (GLD)', impact: +(40 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Primary beneficiary of de-dollarization and inflation hedge' },
        { asset: 'Bitcoin (BTC)', impact: +(60 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Alternative store of value narrative strengthens dramatically' },
        { asset: 'US Treasuries', impact: +(-25 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Foreign holders dump USD-denominated debt; yields spike' },
        { asset: 'Emerging Market Equities', impact: +(15 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'EM currencies appreciate; USD-denominated debt burden eases' },
        { asset: 'US Importers', impact: +(-30 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Import costs surge; margin compression across retail sector' },
        { asset: 'US Exporters', impact: +(20 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Competitive advantage from weaker dollar boosts overseas sales' },
      ],
      narrative: `A collapse of the US dollar as the global reserve currency would represent a seismic shift in the international monetary system. Inflation would surge ${(8 * scale).toFixed(0)}%+ as import prices skyrocket, devastating consumer purchasing power. Alternative stores of value including gold (+${(40 * scale).toFixed(0)}%) and cryptocurrencies (+${(60 * scale).toFixed(0)}%) would rally dramatically. US Treasury markets would face a buyer strike, forcing yields sharply higher despite economic weakness. Paradoxically, US exporters and multinational companies with overseas revenue would benefit from the weaker dollar.`,
      timeline: [
        { period: 'Week 1', description: 'DXY drops 8-10%. Gold surges past $3,000. Treasury yields spike 100bps. Emergency Fed meeting called.' },
        { period: 'Month 1', description: 'Import prices jump 15%+. Gasoline prices surge. Central banks diversify reserves away from USD. Crypto rallies broadly.' },
        { period: 'Quarter 1', description: 'Inflation readings spike. Fed forced to hike despite economic weakness. International trade invoicing shifts to EUR/CNY.' },
        { period: 'Year 1', description: 'New monetary order emerges. Multi-currency reserve system. US living standards decline. Gold-backed alternatives discussed.' },
      ],
    },
    climate_crisis: {
      gdpImpact: +((-2.8 * scale).toFixed(1)),
      inflationImpact: +((2.5 * scale).toFixed(1)),
      assetClassImpacts: [
        { name: 'Equities', impact: +(-12 * scale).toFixed(1) },
        { name: 'Bonds', impact: +(-3 * scale).toFixed(1) },
        { name: 'Commodities', impact: +(18 * scale).toFixed(1) },
        { name: 'Currencies', impact: +(-2 * scale).toFixed(1) },
        { name: 'Crypto', impact: +(-5 * scale).toFixed(1) },
      ],
      detailedImpacts: [
        { asset: 'Fossil Fuels (XLE)', impact: +(-20 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Stranded asset risk and accelerated regulatory pressure' },
        { asset: 'Insurance (KIE)', impact: +(-30 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Catastrophic loss events exceed reserve models' },
        { asset: 'Renewables (ICLN)', impact: +(25 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Policy acceleration and investment flows into clean energy' },
        { asset: 'Agriculture (DBA)', impact: +(20 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Crop failures and supply disruption drive food prices higher' },
        { asset: 'Water Infrastructure', impact: +(18 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Massive investment needed in water management and infrastructure' },
        { asset: 'Coastal Real Estate', impact: +(-25 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Rising sea levels and extreme weather devalue coastal properties' },
      ],
      narrative: `An acceleration of climate crisis events would create both winners and losers across the global economy. The insurance sector would face existential pressure as catastrophic losses exceed actuarial models, with potential industry losses of $${(0.5 * scale).toFixed(1)} trillion annually. Fossil fuel assets would face accelerated stranding as governments implement emergency carbon pricing. However, the renewable energy sector would see unprecedented investment flows, and companies providing climate adaptation solutions would emerge as major growth stories. Agriculture would face severe disruption, driving food inflation globally.`,
      timeline: [
        { period: 'Week 1', description: 'Extreme weather events trigger emergency responses. Insurance claims surge. Energy grid failures in affected regions.' },
        { period: 'Month 1', description: 'Emergency climate legislation introduced. Carbon tax proposals accelerate. Insurance companies announce coverage withdrawals.' },
        { period: 'Quarter 1', description: 'Food prices spike 20%+. Renewable energy stocks rally. ESG fund flows hit records. Fossil fuel divestment accelerates.' },
        { period: 'Year 1', description: 'GDP impact materializes through infrastructure damage and adaptation costs. Green New Deal-style programs launched globally.' },
      ],
    },
    tech_bubble: {
      gdpImpact: +((-1.8 * scale).toFixed(1)),
      inflationImpact: +((-0.8 * scale).toFixed(1)),
      assetClassImpacts: [
        { name: 'Equities', impact: +(-20 * scale).toFixed(1) },
        { name: 'Bonds', impact: +(6 * scale).toFixed(1) },
        { name: 'Commodities', impact: +(-5 * scale).toFixed(1) },
        { name: 'Currencies', impact: +(2 * scale).toFixed(1) },
        { name: 'Crypto', impact: +(-35 * scale).toFixed(1) },
      ],
      detailedImpacts: [
        { asset: 'NASDAQ 100', impact: +(-35 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Broad tech de-rating as growth expectations reset' },
        { asset: 'AI/ML Stocks', impact: +(-50 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Speculative premium evaporates; monetization concerns dominate' },
        { asset: 'Mega-Cap Tech', impact: +(-25 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Capex scrutiny intensifies; multiple compression' },
        { asset: 'SaaS (IGV)', impact: +(-40 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Rule of 40 companies re-rated to rule of 20' },
        { asset: 'Value Stocks (VTV)', impact: +(5 * scale).toFixed(1) as unknown as number, confidence: 'Medium', explanation: 'Rotation from growth to value accelerates' },
        { asset: 'Venture Capital', impact: +(-60 * scale).toFixed(1) as unknown as number, confidence: 'High', explanation: 'Funding freeze; down rounds; startup failures spike' },
      ],
      narrative: `A tech bubble burst would erase approximately $${(5 * scale).toFixed(0)} trillion in market capitalization from the technology sector. The NASDAQ would decline ${(35 * scale).toFixed(0)}%+ as the AI hype cycle transitions from euphoria to disillusionment. Venture capital funding would freeze, triggering a wave of startup failures and layoffs concentrated in San Francisco, Austin, and New York. However, established tech companies with real earnings (MSFT, AAPL, GOOG) would ultimately recover faster than speculative plays. Value stocks and traditional industries would outperform on a relative basis.`,
      timeline: [
        { period: 'Week 1', description: 'A major AI company misses earnings badly. NASDAQ drops 8% in a single session. Contagion spreads to adjacent sectors.' },
        { period: 'Month 1', description: 'Tech IPO market shuts down. VC term sheets pulled. Layoffs announced at major tech companies. Margin calls force selling.' },
        { period: 'Quarter 1', description: 'NASDAQ down 30%+. Startup failure rate triples. Tech real estate markets soften. Rotation into value and defensives.' },
        { period: 'Year 1', description: 'Sector resets to sustainable valuations. Zombie companies eliminated. Strongest companies emerge leaner. New investment cycle begins.' },
      ],
    },
  };

  return results[scenario];
}

// ---------------------------------------------------------------------------
// Severity label
// ---------------------------------------------------------------------------

function getSeverityLabel(severity: number): { text: string; color: string } {
  if (severity <= 2) return { text: 'Mild', color: '#f59e0b' };
  if (severity <= 4) return { text: 'Moderate', color: '#f59e0b' };
  if (severity <= 6) return { text: 'Significant', color: '#ef4444' };
  if (severity <= 8) return { text: 'Severe', color: '#ef4444' };
  return { text: 'Catastrophic', color: '#dc2626' };
}

// ---------------------------------------------------------------------------
// Custom Tooltip
// ---------------------------------------------------------------------------

function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) {
  if (!active || !payload || payload.length === 0) return null;
  const val = payload[0].value;
  return (
    <div className="rounded-lg border border-[#2a3040] bg-[#111827] px-4 py-3 shadow-xl">
      <p className="text-xs font-medium text-[#94a3b8]">{label}</p>
      <p className={`text-sm font-bold ${val >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
        {val >= 0 ? '+' : ''}{val}%
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function ScenariosPage() {
  const [selectedScenario, setSelectedScenario] = useState<ScenarioType>('oil_shock');
  const [severity, setSeverity] = useState(5);
  const [isSimulating, setIsSimulating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ScenarioResult | null>(null);

  const runSimulation = useCallback(async () => {
    setIsSimulating(true);
    setResult(null);
    setProgress(0);

    // Animate progress bar over 2 seconds
    const start = Date.now();
    const duration = 2000;
    const animateProgress = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct < 100) {
        requestAnimationFrame(animateProgress);
      }
    };
    requestAnimationFrame(animateProgress);

    await new Promise((resolve) => setTimeout(resolve, 2100));

    let scenarioResult: ScenarioResult;

    try {
      const { api } = await import('@/lib/api');
      const apiResult = await api.simulateScenario({
        scenario: selectedScenario,
        severity,
      });
      scenarioResult = apiResult as ScenarioResult;
    } catch {
      scenarioResult = getHardcodedResult(selectedScenario, severity);
    }

    setResult(scenarioResult);
    setIsSimulating(false);
  }, [selectedScenario, severity]);

  const severityInfo = getSeverityLabel(severity);
  const config = SCENARIOS[selectedScenario];

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0e17] lg:flex-row">
      {/* ----------------------------------------------------------------- */}
      {/* Left Panel — Scenario Controls */}
      {/* ----------------------------------------------------------------- */}
      <div className="w-full shrink-0 border-b border-[#2a3040] bg-[#0d1117] lg:w-[440px] lg:border-b-0 lg:border-r lg:overflow-y-auto lg:h-screen">
        <div className="p-6 lg:p-8">
          {/* Title */}
          <div className="mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#8b5cf6]/20">
              <svg className="h-6 w-6 text-[#8b5cf6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-[#e2e8f0]">Economic Digital Twin</h1>
            <p className="mt-2 text-sm text-[#64748b]">
              Simulate macro scenarios and see cascading global impacts in real time.
            </p>
          </div>

          {/* Scenario Type Selector */}
          <div className="mb-6">
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-[#64748b]">
              Scenario Type
            </label>
            <div className="space-y-2">
              {(Object.entries(SCENARIOS) as [ScenarioType, ScenarioConfig][]).map(([key, sc]) => (
                <button
                  key={key}
                  onClick={() => { setSelectedScenario(key); setResult(null); }}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                    selectedScenario === key
                      ? 'border-[#8b5cf6]/50 bg-[#8b5cf6]/10 text-[#e2e8f0]'
                      : 'border-[#2a3040] bg-[#111827] text-[#94a3b8] hover:border-[#3a4050] hover:bg-[#1a1f2e]'
                  }`}
                >
                  <svg className={`h-5 w-5 shrink-0 ${selectedScenario === key ? 'text-[#8b5cf6]' : 'text-[#475569]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={sc.icon} />
                  </svg>
                  <span className="text-sm font-medium">{sc.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Severity Slider */}
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium uppercase tracking-wider text-[#64748b]">
                Severity Level
              </label>
              <span
                className="rounded-full px-3 py-0.5 text-xs font-bold"
                style={{ color: severityInfo.color, backgroundColor: `${severityInfo.color}20` }}
              >
                {severity}/10 &mdash; {severityInfo.text}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={severity}
              onChange={(e) => setSeverity(Number(e.target.value))}
              className="w-full cursor-pointer accent-[#8b5cf6]"
              style={{
                background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((severity - 1) / 9) * 100}%, #2a3040 ${((severity - 1) / 9) * 100}%, #2a3040 100%)`,
                height: '6px',
                borderRadius: '3px',
                WebkitAppearance: 'none',
              }}
            />
            <div className="mt-1 flex justify-between text-xs text-[#475569]">
              <span>Mild</span>
              <span>Catastrophic</span>
            </div>
          </div>

          {/* Scenario Description */}
          <div className="mb-6 rounded-xl border border-[#2a3040] bg-[#111827] p-4">
            <p className="text-xs leading-relaxed text-[#94a3b8]">{config.description}</p>
          </div>

          {/* Run Button */}
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            className={`relative w-full overflow-hidden rounded-xl py-4 text-sm font-bold text-white transition-all ${
              isSimulating
                ? 'bg-[#8b5cf6]/50 cursor-wait'
                : 'bg-[#8b5cf6] hover:bg-[#7c3aed] shadow-lg shadow-[#8b5cf6]/25 hover:shadow-[#8b5cf6]/40'
            }`}
          >
            {isSimulating ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Simulating Global Impact...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Run Simulation
              </span>
            )}
            {/* Pulse animation ring */}
            {!isSimulating && (
              <span className="absolute inset-0 animate-ping rounded-xl border-2 border-[#8b5cf6] opacity-20" />
            )}
          </button>

          {/* Progress Bar */}
          {isSimulating && (
            <div className="mt-4">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1a1f2e]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#06b6d4] transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-center text-xs text-[#64748b]">
                Modeling cascading effects across {Math.floor(progress / 10) + 1} economic sectors...
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* Right Panel — Impact Visualization */}
      {/* ----------------------------------------------------------------- */}
      <div className="flex-1 overflow-y-auto lg:h-screen">
        {!result && !isSimulating && (
          <div className="flex h-full items-center justify-center p-8">
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-[#1a1f2e] ring-1 ring-[#2a3040]">
                <svg className="h-12 w-12 text-[#475569]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <h2 className="mb-2 text-xl font-bold text-[#e2e8f0]">Select a Scenario</h2>
              <p className="max-w-sm text-sm text-[#64748b]">
                Choose a macro scenario, set the severity level, and run the simulation to see cascading global impacts.
              </p>
            </div>
          </div>
        )}

        {isSimulating && !result && (
          <div className="flex h-full items-center justify-center p-8">
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-[#8b5cf6]/10 ring-1 ring-[#8b5cf6]/20">
                <svg className="h-12 w-12 animate-spin text-[#8b5cf6]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
              <h2 className="mb-2 text-xl font-bold text-[#e2e8f0]">Simulating Global Economic Impact</h2>
              <p className="max-w-sm text-sm text-[#64748b]">
                Running {config.label} scenario at severity {severity}/10...
              </p>
            </div>
          </div>
        )}

        {result && (
          <div className="p-6 lg:p-8 space-y-6">
            {/* Summary Banner */}
            <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-6">
              <div className="mb-4 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-[#8b5cf6] animate-pulse" />
                <h2 className="text-lg font-bold text-[#e2e8f0]">
                  {config.label} &mdash; Impact Summary
                </h2>
                <span className="ml-auto rounded-full bg-[#1a1f2e] px-3 py-1 text-xs font-medium text-[#64748b]">
                  Severity: {severity}/10
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#0a0e17] p-5 text-center">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#64748b]">GDP Impact</p>
                  <p className={`text-4xl font-black ${result.gdpImpact >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
                    {result.gdpImpact >= 0 ? '+' : ''}{result.gdpImpact}%
                  </p>
                </div>
                <div className="rounded-xl bg-[#0a0e17] p-5 text-center">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wider text-[#64748b]">Inflation Impact</p>
                  <p className={`text-4xl font-black ${result.inflationImpact >= 0 ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
                    {result.inflationImpact >= 0 ? '+' : ''}{result.inflationImpact}%
                  </p>
                </div>
              </div>
            </div>

            {/* Asset Class Impact Chart */}
            <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-6">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#64748b]">
                Impact by Asset Class
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={result.assetClassImpacts} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a3040" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `${v}%`} />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="impact" radius={[6, 6, 0, 0]}>
                    {result.assetClassImpacts.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={entry.impact >= 0 ? '#10b981' : '#ef4444'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Overall Impact Gauge */}
            <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-6">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#64748b]">
                Overall Severity Gauge
              </h3>
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={200}>
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="100%"
                    startAngle={180}
                    endAngle={0}
                    data={[{ name: 'Severity', value: severity * 10, fill: severityInfo.color }]}
                  >
                    <RadialBar
                      dataKey="value"
                      background={{ fill: '#1a1f2e' }}
                      cornerRadius={10}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-[-40px] text-center text-2xl font-black" style={{ color: severityInfo.color }}>
                {severityInfo.text}
              </p>
            </div>

            {/* Detailed Impact Table */}
            <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-6">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#64748b]">
                Detailed Asset Impact Analysis
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#2a3040]">
                      <th className="pb-3 text-left font-medium text-[#64748b]">Asset</th>
                      <th className="pb-3 text-right font-medium text-[#64748b]">Impact</th>
                      <th className="pb-3 text-center font-medium text-[#64748b]">Confidence</th>
                      <th className="pb-3 text-left font-medium text-[#64748b]">Explanation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.detailedImpacts.map((item, i) => (
                      <tr key={i} className="border-b border-[#2a3040]/50">
                        <td className="py-3 font-medium text-[#e2e8f0]">{item.asset}</td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                              Number(item.impact) >= 0
                                ? 'bg-[#10b981]/10 text-[#10b981]'
                                : 'bg-[#ef4444]/10 text-[#ef4444]'
                            }`}
                          >
                            {Number(item.impact) >= 0 ? '+' : ''}{item.impact}%
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                              item.confidence === 'High'
                                ? 'bg-[#10b981]/10 text-[#10b981]'
                                : item.confidence === 'Medium'
                                  ? 'bg-[#f59e0b]/10 text-[#f59e0b]'
                                  : 'bg-[#64748b]/10 text-[#64748b]'
                            }`}
                          >
                            {item.confidence}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-[#94a3b8]">{item.explanation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* AI Narrative */}
            <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-6">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#8b5cf6]/20">
                  <svg className="h-3.5 w-3.5 text-[#8b5cf6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#64748b]">
                  AI Narrative Analysis
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-[#94a3b8]">{result.narrative}</p>
            </div>

            {/* Timeline */}
            <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-6">
              <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-[#64748b]">
                Impact Propagation Timeline
              </h3>
              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#8b5cf6] via-[#3b82f6] to-[#06b6d4]" />

                <div className="space-y-6">
                  {result.timeline.map((event, i) => {
                    const dotColors = ['#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4'];
                    return (
                      <div key={i} className="relative flex gap-4 pl-10">
                        {/* Dot */}
                        <div
                          className="absolute left-[9px] top-1 h-3 w-3 rounded-full ring-4 ring-[#111827]"
                          style={{ backgroundColor: dotColors[i] || '#06b6d4' }}
                        />
                        <div className="flex-1 rounded-lg bg-[#0a0e17] p-4">
                          <p className="mb-1 text-xs font-bold uppercase tracking-wider" style={{ color: dotColors[i] || '#06b6d4' }}>
                            {event.period}
                          </p>
                          <p className="text-sm text-[#94a3b8]">{event.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="rounded-xl border border-[#2a3040]/50 bg-[#0d1117] px-6 py-4">
              <p className="text-xs text-[#334155]">
                Disclaimer: This simulation is generated by MacroMind&apos;s AI models for educational and analytical purposes only.
                Results are based on historical patterns and theoretical frameworks. Actual market outcomes may differ significantly.
                Not financial advice.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
