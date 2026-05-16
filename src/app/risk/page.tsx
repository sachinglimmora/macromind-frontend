"use client";

import React, { useState } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ShieldAlert,
  AlertTriangle,
  Activity,
  ChevronDown,
  ChevronUp,
  Clock,
  TrendingUp,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RiskCategory {
  category: string;
  value: number;
  fullMark: 100;
}

type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

interface RiskAlert {
  id: number;
  severity: Severity;
  title: string;
  description: string;
  affectedAssets: string[];
  timestamp: string;
}

// ---------------------------------------------------------------------------
// Hardcoded data
// ---------------------------------------------------------------------------

const RISK_DATA: RiskCategory[] = [
  { category: "Market Volatility", value: 72, fullMark: 100 },
  { category: "Credit Stress", value: 45, fullMark: 100 },
  { category: "Liquidity Risk", value: 58, fullMark: 100 },
  { category: "Geopolitical Risk", value: 81, fullMark: 100 },
  { category: "Systemic Contagion", value: 38, fullMark: 100 },
  { category: "Currency Instability", value: 63, fullMark: 100 },
  { category: "Inflation Pressure", value: 75, fullMark: 100 },
  { category: "Asset Bubble Risk", value: 55, fullMark: 100 },
];

const OVERALL_RISK = 61;

const ALERTS: RiskAlert[] = [
  {
    id: 1,
    severity: "CRITICAL",
    title: "Chinese Property Sector Contagion Risk",
    description:
      "Evergrande-style defaults spreading to smaller developers. Credit stress indicators rising across the sector with offshore bond yields exceeding 30%.",
    affectedAssets: ["Chinese banks", "Emerging market bonds", "AUD", "Iron ore"],
    timestamp: "2 minutes ago",
  },
  {
    id: 2,
    severity: "HIGH",
    title: "US Treasury Yield Curve Inversion Deepening",
    description:
      "10Y-2Y spread at -45bps, historically precedes recession by 12-18 months. Credit markets beginning to price in downturn probability.",
    affectedAssets: ["US equities", "Banks", "Consumer discretionary"],
    timestamp: "14 minutes ago",
  },
  {
    id: 3,
    severity: "HIGH",
    title: "Middle East Geopolitical Escalation",
    description:
      "Rising tensions threatening oil supply routes through Strait of Hormuz. Insurance premiums for tanker traffic surging 400%.",
    affectedAssets: ["Crude oil", "Shipping", "Defense stocks", "Gold"],
    timestamp: "27 minutes ago",
  },
  {
    id: 4,
    severity: "HIGH",
    title: "Japanese Yen Carry Trade Unwinding",
    description:
      "BoJ policy shift triggering rapid unwinding of yen-funded positions. Volatility spillovers detected across G10 currency pairs.",
    affectedAssets: ["JPY", "Emerging markets", "Global equity volatility"],
    timestamp: "41 minutes ago",
  },
  {
    id: 5,
    severity: "MEDIUM",
    title: "European Energy Supply Vulnerability",
    description:
      "Natural gas storage below seasonal averages ahead of winter. LNG spot prices trending 35% above forward curve.",
    affectedAssets: ["European utilities", "EUR", "Manufacturing"],
    timestamp: "1 hour ago",
  },
  {
    id: 6,
    severity: "MEDIUM",
    title: "AI/Tech Concentration Risk",
    description:
      'Magnificent 7 stocks represent 30% of S&P 500 market cap. Historically elevated concentration increases systemic drawdown risk.',
    affectedAssets: ["NASDAQ", "Tech ETFs", "Semiconductor supply chain"],
    timestamp: "1 hour ago",
  },
  {
    id: 7,
    severity: "MEDIUM",
    title: "Global Shipping Disruption",
    description:
      "Red Sea attacks forcing 60% of container traffic to reroute via Cape of Good Hope. Transit times increased 10-14 days on average.",
    affectedAssets: ["Shipping rates", "Consumer goods", "Inflation"],
    timestamp: "2 hours ago",
  },
  {
    id: 8,
    severity: "LOW",
    title: "Emerging Market Debt Rollover Risk",
    description:
      "Several EM countries facing large debt maturations in Q4. Refinancing costs elevated due to strong USD and higher base rates.",
    affectedAssets: ["EM bonds", "Local currencies", "Commodity exporters"],
    timestamp: "3 hours ago",
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SEVERITY_CONFIG: Record<
  Severity,
  { bg: string; text: string; border: string; dot: string; glow: string }
> = {
  CRITICAL: {
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/30",
    dot: "bg-red-500",
    glow: "shadow-[0_0_12px_rgba(239,68,68,0.3)]",
  },
  HIGH: {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    border: "border-orange-500/30",
    dot: "bg-orange-500",
    glow: "shadow-[0_0_8px_rgba(249,115,22,0.2)]",
  },
  MEDIUM: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/30",
    dot: "bg-amber-500",
    glow: "",
  },
  LOW: {
    bg: "bg-green-500/10",
    text: "text-green-400",
    border: "border-green-500/30",
    dot: "bg-green-500",
    glow: "",
  },
};

function riskLabel(score: number): { label: string; color: string } {
  if (score <= 30) return { label: "LOW", color: "#10b981" };
  if (score <= 60) return { label: "MODERATE", color: "#f59e0b" };
  if (score <= 80) return { label: "ELEVATED", color: "#f97316" };
  return { label: "CRITICAL", color: "#ef4444" };
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function RiskGauge({ score }: { score: number }) {
  const { label, color } = riskLabel(score);
  const circumference = 2 * Math.PI * 54;
  const progress = (score / 100) * circumference * 0.75; // 270 degrees

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[160px] h-[160px]">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-[135deg]">
          {/* Background arc */}
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="#1a1f2e"
            strokeWidth="8"
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={`${progress} ${circumference - progress}`}
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 6px ${color})`,
              transition: "stroke-dasharray 1s ease",
            }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold font-mono" style={{ color }}>
            {score}
          </span>
          <span className="text-[10px] font-medium text-[#94a3b8] tracking-wider">/100</span>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span
          className="w-2 h-2 rounded-full animate-pulse"
          style={{ backgroundColor: color }}
        />
        <span className="text-sm font-semibold tracking-wide" style={{ color }}>
          {label}
        </span>
      </div>
      <p className="text-[11px] text-[#64748b] mt-1">Systemic Risk Score</p>
    </div>
  );
}

function AlertCard({ alert }: { alert: RiskAlert }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = SEVERITY_CONFIG[alert.severity];

  return (
    <div
      className={`rounded-lg border ${cfg.border} ${cfg.bg} ${cfg.glow} p-4 transition-all hover:brightness-110`}
    >
      <div className="flex items-start gap-3">
        {/* Severity dot + pulse */}
        <div className="relative mt-1 flex-shrink-0">
          <span className={`block w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
          {alert.severity === "CRITICAL" && (
            <span className={`absolute inset-0 w-2.5 h-2.5 rounded-full ${cfg.dot} animate-ping`} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${cfg.text} ${cfg.bg} border ${cfg.border}`}
            >
              {alert.severity}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-[#64748b]">
              <Clock className="w-3 h-3" />
              {alert.timestamp}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-[#e2e8f0] mb-1">{alert.title}</h3>

          {/* Description */}
          <p
            className={`text-xs text-[#94a3b8] leading-relaxed ${
              expanded ? "" : "line-clamp-2"
            }`}
          >
            {alert.description}
          </p>

          {/* Expand toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-[10px] text-[#64748b] hover:text-[#94a3b8] mt-1 transition-colors"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3 h-3" /> Less
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3" /> More
              </>
            )}
          </button>

          {/* Affected assets */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {alert.affectedAssets.map((asset) => (
              <span
                key={asset}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#1a1f2e] border border-[#2a3040] text-[#94a3b8]"
              >
                {asset}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Custom tooltip for recharts
function RadarTooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: RiskCategory }>;
}) {
  if (!active || !payload || !payload[0]) return null;
  const data = payload[0].payload;
  const { color } = riskLabel(data.value);
  return (
    <div className="rounded-lg border border-[#2a3040] bg-[#1a1f2e] px-3 py-2 shadow-xl">
      <p className="text-xs font-semibold text-[#e2e8f0]">{data.category}</p>
      <p className="text-lg font-bold font-mono mt-0.5" style={{ color }}>
        {data.value}
        <span className="text-[10px] text-[#64748b] font-normal">/100</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Risk breakdown bars
// ---------------------------------------------------------------------------

function RiskBreakdown() {
  return (
    <div className="space-y-2.5 mt-4">
      {RISK_DATA.map((r) => {
        const { color } = riskLabel(r.value);
        return (
          <div key={r.category}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[11px] text-[#94a3b8]">{r.category}</span>
              <span className="text-[11px] font-mono font-semibold" style={{ color }}>
                {r.value}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#1a1f2e] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${r.value}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function RiskRadarPage() {
  const criticalCount = ALERTS.filter((a) => a.severity === "CRITICAL").length;
  const highCount = ALERTS.filter((a) => a.severity === "HIGH").length;

  return (
    <div className="min-h-screen bg-[#0a0e17] text-[#e2e8f0]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#2a3040] bg-[#0d1220]">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6 text-red-400" />
          <h1 className="text-xl font-bold tracking-tight">Financial Risk Radar</h1>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
            </span>
            <span className="text-xs font-semibold text-red-400 tracking-widest uppercase">
              Live Monitoring
            </span>
          </div>

          {/* Quick stats */}
          <div className="hidden md:flex items-center gap-4 text-xs text-[#94a3b8]">
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
              <span>
                <strong className="text-red-400">{criticalCount}</strong> Critical
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-orange-400" />
              <span>
                <strong className="text-orange-400">{highCount}</strong> High
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#64748b]" />
              <span>{ALERTS.length} Active Alerts</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col lg:flex-row gap-6 p-6">
        {/* Left panel — Radar + Gauge */}
        <div className="lg:w-[40%] space-y-6">
          {/* Radar chart card */}
          <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[#94a3b8] tracking-wider uppercase">
                Risk Radar
              </h2>
              <span className="text-[10px] text-[#64748b]">8 dimensions</span>
            </div>

            <ResponsiveContainer width="100%" height={320}>
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={RISK_DATA}>
                <PolarGrid stroke="#2a3040" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  tickLine={false}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: "#64748b", fontSize: 9 }}
                  axisLine={false}
                  tickCount={5}
                />
                <Radar
                  name="Risk"
                  dataKey="value"
                  stroke="#f97316"
                  fill="#f97316"
                  fillOpacity={0.15}
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#f97316", strokeWidth: 0 }}
                />
                <Tooltip content={<RadarTooltipContent />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Gauge + breakdown */}
          <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-5">
            <h2 className="text-sm font-semibold text-[#94a3b8] tracking-wider uppercase mb-4">
              Overall Systemic Risk
            </h2>
            <RiskGauge score={OVERALL_RISK} />
            <RiskBreakdown />
          </div>
        </div>

        {/* Right panel — Alerts */}
        <div className="lg:w-[60%]">
          <div className="rounded-xl border border-[#2a3040] bg-[#111827] p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-[#94a3b8] tracking-wider uppercase">
                Active Risk Alerts
              </h2>
              <span className="text-[10px] text-[#64748b]">
                Sorted by severity
              </span>
            </div>

            <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
              {ALERTS.map((alert) => (
                <AlertCard key={alert.id} alert={alert} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
