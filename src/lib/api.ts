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
  getMacroReport: () => fetchAPI('/api/analysis/macro-report'),
  getCompany: (ticker: string) => fetchAPI(`/api/analysis/company/${ticker}`),
  simulateScenario: (data: Record<string, unknown>) =>
    fetchAPI('/api/scenarios/simulate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getScenarioTypes: () => fetchAPI('/api/scenarios/types'),
  getKnowledgeGraph: () => fetchAPI('/api/knowledge/graph'),
  searchEntities: (q: string) => fetchAPI(`/api/knowledge/search?q=${q}`),
  getRiskRadar: () => fetchAPI('/api/risk/radar'),
  getNews: (limit = 20) => fetchAPI(`/api/news/?limit=${limit}`),
  getNewsAlerts: () => fetchAPI('/api/news/alerts'),
  analyzePortfolio: (holdings: Record<string, unknown>[]) =>
    fetchAPI('/api/portfolio/analyze', {
      method: 'POST',
      body: JSON.stringify({ holdings }),
    }),
};
