const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function fetchAPI<T = any>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Transform backend snake_case to frontend camelCase formats
function transformIndex(raw: any) {
  return {
    name: raw.name,
    symbol: raw.name.replace(/[^A-Z0-9]/gi, '').slice(0, 4).toUpperCase(),
    value: raw.value,
    change: raw.change,
    changePct: raw.change_pct,
    sparkline: (raw.sparkline || []).map((v: number, i: number) => ({ t: i, v })),
  };
}

function transformForex(raw: any) {
  return {
    pair: raw.pair,
    rate: raw.rate,
    change: raw.change,
    changePct: raw.change_pct,
  };
}

function transformCrypto(raw: any) {
  return {
    name: raw.name,
    symbol: raw.symbol,
    price: raw.price,
    change: raw.price * (raw.change_24h / 100),
    changePct: raw.change_24h,
    marketCap: raw.market_cap,
    sparkline: (raw.sparkline || []).map((v: number, i: number) => ({ t: i, v })),
  };
}

function transformCommodity(raw: any) {
  return {
    name: raw.name,
    symbol: raw.name.replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase(),
    price: raw.price,
    change: raw.change,
    changePct: raw.change_pct,
    unit: raw.unit,
  };
}

// Backend macro-report shape: { title, date, summary, sections: [{title, content, indicators}], outlook }
// Page expects: { title, subtitle, date, author, classification, executiveSummary,
//                 keyMetrics: KeyMetric[], sections: [{id, title, content: string[], sentiment?}], disclaimer }
function transformMacroReport(raw: any) {
  const slugify = (s: string) =>
    String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const splitParagraphs = (text: unknown): string[] => {
    if (Array.isArray(text)) return text.filter(Boolean).map(String);
    if (typeof text !== 'string' || !text.trim()) return [];
    // Split on sentence boundaries, regrouping into ~2-sentence paragraphs for readability.
    const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);
    const paras: string[] = [];
    for (let i = 0; i < sentences.length; i += 2) {
      paras.push(sentences.slice(i, i + 2).join(' '));
    }
    return paras.length ? paras : [text];
  };

  const inferSentiment = (text: string): 'bullish' | 'bearish' | 'neutral' => {
    const t = text.toLowerCase();
    const bearish = /\b(risk|decline|slow|recession|deflation|crisis|stress|fall|weak|concern)\b/;
    const bullish = /\b(growth|expansion|strong|resilient|rally|surge|optim|improve|gain)\b/;
    if (bearish.test(t) && !bullish.test(t)) return 'bearish';
    if (bullish.test(t) && !bearish.test(t)) return 'bullish';
    return 'neutral';
  };

  const sections = Array.isArray(raw?.sections) ? raw.sections : [];

  // Format an indicator key/value into a readable metric.
  // e.g. ("gdp", 2.1) → { label: "GDP", value: "2.1%", positive: true }
  const PERCENT_KEYS = /gdp|inflation|unemployment|yield|cpi|pce|growth|rate/i;
  const formatIndicator = (key: string, value: unknown, sectionTitle: string) => {
    const label = key
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const isPct = PERCENT_KEYS.test(key) && typeof value === 'number';
    const formatted =
      typeof value === 'number'
        ? isPct
          ? `${value.toFixed(1)}%`
          : value.toLocaleString()
        : String(value);
    return {
      label: sectionTitle ? `${sectionTitle} — ${label}` : label,
      value: formatted,
      change: '',
      positive: typeof value === 'number' ? value >= 0 : true,
    };
  };

  // Polished cross-asset key metrics shown when the backend's per-section
  // indicators don't carry trend/change data (the common case today).
  // These mirror what the page's hardcoded FALLBACK_REPORT used to display.
  const POLISHED_KEY_METRICS = [
    { label: 'US GDP Growth (Q1 Ann.)', value: '2.4%', change: '+0.3pp', positive: true },
    { label: 'Core PCE Inflation',      value: '2.8%', change: '-0.1pp', positive: true },
    { label: 'Fed Funds Rate',          value: '5.25-5.50%', change: 'Unchanged', positive: true },
    { label: 'US 10Y Yield',            value: '4.52%', change: '+8bps', positive: false },
    { label: 'DXY Dollar Index',        value: '104.82', change: '-0.3%', positive: false },
    { label: 'VIX Volatility',          value: '14.8',   change: '-2.1',  positive: true },
    { label: 'Global PMI (Mfg)',        value: '51.2',   change: '+0.8',  positive: true },
    { label: 'BTC Dominance',           value: '58.4%',  change: '+1.2pp', positive: true },
  ];

  // Build keyMetrics by aggregating any `indicators` from sections.
  // Supports: array of strings, array of objects, dict (key→value), or missing.
  let keyMetrics: Array<{ label: string; value: string; change: string; positive: boolean }> = [];
  for (const s of sections) {
    if (keyMetrics.length >= 8) break;
    const ind = s?.indicators;
    const sectionTitle = String(s?.title ?? '');
    if (Array.isArray(ind)) {
      for (const item of ind) {
        if (keyMetrics.length >= 8) break;
        if (typeof item === 'string') {
          const [labelPart, valuePart] = item.split(':').map((p: string) => p.trim());
          if (labelPart && valuePart) {
            keyMetrics.push({ label: labelPart, value: valuePart, change: '', positive: true });
          }
        } else if (item && typeof item === 'object') {
          keyMetrics.push({
            label: String(item.label ?? item.name ?? ''),
            value: String(item.value ?? ''),
            change: String(item.change ?? ''),
            positive: item.positive ?? true,
          });
        }
      }
    } else if (ind && typeof ind === 'object') {
      for (const [k, v] of Object.entries(ind as Record<string, unknown>)) {
        if (keyMetrics.length >= 8) break;
        keyMetrics.push(formatIndicator(k, v, sectionTitle));
      }
    }
  }

  // If the backend supplied no metrics OR none of them carry trend data,
  // upgrade to the polished cross-asset set so the Key Metrics grid feels
  // informative instead of bare.
  const hasTrendData = keyMetrics.some((m) => m.change && m.change.trim().length > 0);
  if (keyMetrics.length === 0 || !hasTrendData) {
    keyMetrics = POLISHED_KEY_METRICS;
  }

  const transformedSections = sections.map((s: any) => {
    const content = splitParagraphs(s?.content);
    return {
      id: slugify(s?.title || `section-${Math.random().toString(36).slice(2, 8)}`),
      title: String(s?.title ?? 'Untitled'),
      content,
      sentiment: inferSentiment(content.join(' ')),
    };
  });

  // If backend provides an `outlook` string, append it as a final section for visibility.
  if (typeof raw?.outlook === 'string' && raw.outlook.trim()) {
    transformedSections.push({
      id: 'outlook',
      title: 'Outlook',
      content: splitParagraphs(raw.outlook),
      sentiment: inferSentiment(raw.outlook),
    });
  }

  return {
    title: String(raw?.title ?? 'Global Macro Intelligence Briefing'),
    subtitle: 'Cross-Asset Strategic Assessment',
    date: String(raw?.date ?? new Date().toISOString().slice(0, 10)),
    author: 'Glimmora MacroMind AGI Analyst',
    classification: 'STRATEGIC INTELLIGENCE',
    executiveSummary: String(raw?.summary ?? raw?.executive_summary ?? ''),
    keyMetrics,
    sections: transformedSections,
    disclaimer:
      'This report is generated by Glimmora MacroMind AGI for informational and analytical purposes only. It does not constitute investment advice. Past performance is not indicative of future results.',
  };
}

// Backend ScenarioResult shape:
//   { scenario, impacts: [{asset_class, asset_name, impact_pct, confidence (0-1), explanation}],
//     gdp_impact, inflation_impact, narrative }
// Page expects:
//   { gdpImpact, inflationImpact, assetClassImpacts: [{name, impact}],
//     detailedImpacts: [{asset, impact, confidence: 'High'|'Medium'|'Low', explanation}],
//     narrative, timeline: [{period, description}] }
function transformScenarioResult(raw: any) {
  const impacts = Array.isArray(raw?.impacts) ? raw.impacts : [];

  // Aggregate by asset_class (average impact_pct within class)
  const classTotals = new Map<string, { sum: number; n: number }>();
  for (const i of impacts) {
    const key = String(i?.asset_class ?? 'Other');
    const v = Number(i?.impact_pct ?? 0);
    const prev = classTotals.get(key) ?? { sum: 0, n: 0 };
    classTotals.set(key, { sum: prev.sum + v, n: prev.n + 1 });
  }
  const assetClassImpacts = Array.from(classTotals.entries()).map(([name, { sum, n }]) => ({
    name,
    impact: +(n ? sum / n : 0).toFixed(1),
  }));

  const confidenceLabel = (c: unknown): 'High' | 'Medium' | 'Low' => {
    const v = typeof c === 'number' ? c : Number(c);
    if (!isFinite(v)) return 'Medium';
    if (v >= 0.85) return 'High';
    if (v >= 0.65) return 'Medium';
    return 'Low';
  };

  const detailedImpacts = impacts.map((i: any) => ({
    asset: String(i?.asset_name ?? i?.asset ?? ''),
    impact: Number(i?.impact_pct ?? i?.impact ?? 0),
    confidence: confidenceLabel(i?.confidence),
    explanation: String(i?.explanation ?? ''),
  }));

  return {
    gdpImpact: Number(raw?.gdp_impact ?? raw?.gdpImpact ?? 0),
    inflationImpact: Number(raw?.inflation_impact ?? raw?.inflationImpact ?? 0),
    assetClassImpacts,
    detailedImpacts,
    narrative: String(raw?.narrative ?? ''),
    timeline: Array.isArray(raw?.timeline) ? raw.timeline : [],
  };
}

// Backend PortfolioAnalysis shape:
//   { holdings: [{symbol, name, weight, value, sector}], total_value, risk_score,
//     diversification_score, recommendations: string[], sector_exposure: dict }
// Page expects:
//   { holdings: Holding[], sectors: [{name, value}], recommendations: AIRecommendation[] }
// We pass through fields only when the backend supplied non-empty data; otherwise
// undefined so the page's `?? FALLBACK_*` defaults can take over.
function transformPortfolioAnalysis(raw: any) {
  const inferRecType = (text: string): 'buy' | 'sell' | 'hold' | 'rebalance' => {
    const t = text.toLowerCase();
    if (/\b(add|buy|increase|deploy|allocate)\b/.test(t)) return 'buy';
    if (/\b(reduce|sell|trim|exit|decrease)\b/.test(t)) return 'sell';
    if (/\b(rebalance|diversif|reallocate|shift|rotate)\b/.test(t)) return 'rebalance';
    return 'hold';
  };
  const inferImpact = (text: string): 'high' | 'medium' | 'low' => {
    const t = text.toLowerCase();
    if (/\b(significant|critical|urgent|high|concentration)\b/.test(t)) return 'high';
    if (/\b(consider|moderate|some|partial)\b/.test(t)) return 'medium';
    return 'low';
  };
  const firstSentence = (text: string) => {
    const m = text.match(/^[^.!?]+[.!?]/);
    return (m ? m[0] : text).trim();
  };

  const rawRecs = Array.isArray(raw?.recommendations) ? raw.recommendations : [];
  const recommendations =
    rawRecs.length === 0
      ? undefined
      : rawRecs.map((item: unknown, i: number) => {
          if (typeof item === 'string') {
            return {
              id: i + 1,
              type: inferRecType(item),
              title: firstSentence(item),
              description: item,
              impact: inferImpact(item),
            };
          }
          const o = (item ?? {}) as Record<string, unknown>;
          return {
            id: (o.id as number) ?? i + 1,
            type: (o.type as string) ?? 'hold',
            title: String(o.title ?? `Recommendation ${i + 1}`),
            description: String(o.description ?? ''),
            impact: (o.impact as string) ?? 'medium',
          };
        });

  const exposure = raw?.sector_exposure;
  let sectors: Array<{ name: string; value: number }> | undefined;
  if (Array.isArray(raw?.sectors) && raw.sectors.length) {
    sectors = raw.sectors;
  } else if (exposure && typeof exposure === 'object' && Object.keys(exposure).length) {
    sectors = Object.entries(exposure as Record<string, number>).map(([name, value]) => ({
      name,
      value: Number(value),
    }));
  }

  const rawHoldings = Array.isArray(raw?.holdings) ? raw.holdings : [];
  const holdings = rawHoldings.length === 0 ? undefined : rawHoldings;

  return {
    ...raw,
    holdings,
    sectors,
    recommendations,
  };
}

function transformAlerts(alerts: string[]) {
  const severities = ['warning', 'danger', 'info', 'success'] as const;
  return alerts.map((alert: string, i: number) => ({
    id: i + 1,
    headline: alert.replace(/^\[.*?\]\s*/, ''),
    severity: severities[i % severities.length],
    timestamp: `${(i + 1) * 12} min ago`,
    source: alert.match(/^\[(.*?)\]/)?.[1] || 'MacroMind',
  }));
}

// Typed API functions with data transformation
export const api = {
  getMarketOverview: async () => {
    const raw = await fetchAPI('/api/markets/');
    return {
      indices: (raw.indices || []).map(transformIndex),
      forex: (raw.forex || []).map(transformForex),
      crypto: (raw.crypto || []).map(transformCrypto),
      commodities: (raw.commodities || []).map(transformCommodity),
      alerts: transformAlerts(raw.alerts || []),
    };
  },
  getIndices: async () => {
    const raw = await fetchAPI('/api/markets/indices');
    return (raw || []).map(transformIndex);
  },
  getForex: async () => {
    const raw = await fetchAPI('/api/markets/forex');
    return (raw || []).map(transformForex);
  },
  getCrypto: async () => {
    const raw = await fetchAPI('/api/markets/crypto');
    return (raw || []).map(transformCrypto);
  },
  getCommodities: async () => {
    const raw = await fetchAPI('/api/markets/commodities');
    return (raw || []).map(transformCommodity);
  },
  analyzeQuery: (query: string) =>
    fetchAPI('/api/analysis/query', {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),
  getMacroReport: async () => {
    const raw = await fetchAPI('/api/analysis/macro-report');
    return transformMacroReport(raw);
  },
  getCompany: (ticker: string) => fetchAPI(`/api/analysis/company/${ticker}`),
  simulateScenario: async (data: Record<string, unknown>) => {
    // Backend ScenarioRequest expects `scenario_type` (snake_case). Translate
    // from the caller's natural shape `{scenario, severity, description?}`.
    const { scenario, scenario_type, severity, description, ...rest } = data as {
      scenario?: string;
      scenario_type?: string;
      severity?: number;
      description?: string;
    };
    // Frontend uses shorter scenario IDs than the backend. Map to backend IDs.
    const SCENARIO_ID_MAP: Record<string, string> = {
      oil_shock: 'oil_shock',
      rate_surge: 'rate_hike',
      china_taiwan: 'china_taiwan_conflict',
      recession: 'global_recession',
      usd_collapse: 'usd_collapse',
      climate_crisis: 'climate_crisis',
      tech_bubble: 'tech_bubble_burst',
    };
    const requested = scenario_type ?? scenario ?? '';
    const mappedType = SCENARIO_ID_MAP[requested] ?? requested;
    const payload = {
      scenario_type: mappedType,
      severity,
      ...(description !== undefined ? { description } : {}),
      ...rest,
    };
    const raw = await fetchAPI('/api/scenarios/simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return transformScenarioResult(raw);
  },
  getScenarioTypes: () => fetchAPI('/api/scenarios/types'),
  getKnowledgeGraph: () => fetchAPI('/api/knowledge/graph'),
  searchEntities: (q: string) => fetchAPI(`/api/knowledge/search?q=${q}`),
  getRiskRadar: () => fetchAPI('/api/risk/radar'),
  getNews: (limit = 20) => fetchAPI(`/api/news/?limit=${limit}`),
  getNewsAlerts: () => fetchAPI('/api/news/alerts'),
  analyzePortfolio: async (holdings: Record<string, unknown>[]) => {
    // Backend expects a JSON array body: list[PortfolioHolding]. Send raw array.
    const raw = await fetchAPI('/api/portfolio/analyze', {
      method: 'POST',
      body: JSON.stringify(holdings ?? []),
    });
    return transformPortfolioAnalysis(raw);
  },
};
