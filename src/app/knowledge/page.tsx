"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Search, Filter, ZoomIn, ZoomOut, Maximize2, Info, X } from "lucide-react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface GraphNode {
  id: string;
  label: string;
  type: "Company" | "Bank" | "Government" | "Commodity" | "Index";
  sector?: string;
  country?: string;
  market_cap?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
  strength: number;
}

// ---------------------------------------------------------------------------
// Colour map
// ---------------------------------------------------------------------------

const NODE_COLORS: Record<GraphNode["type"], string> = {
  Company: "#3b82f6",
  Bank: "#8b5cf6",
  Government: "#f59e0b",
  Commodity: "#10b981",
  Index: "#06b6d4",
};

const NODE_COLORS_DIM: Record<GraphNode["type"], string> = {
  Company: "rgba(59,130,246,0.2)",
  Bank: "rgba(139,92,246,0.2)",
  Government: "rgba(245,158,11,0.2)",
  Commodity: "rgba(16,185,129,0.2)",
  Index: "rgba(6,182,212,0.2)",
};

// ---------------------------------------------------------------------------
// Hardcoded data
// ---------------------------------------------------------------------------

function makeNodes(): GraphNode[] {
  const defs: Omit<GraphNode, "x" | "y" | "vx" | "vy">[] = [
    // Companies
    { id: "AAPL", label: "Apple", type: "Company", sector: "Technology", country: "USA", market_cap: 3200 },
    { id: "MSFT", label: "Microsoft", type: "Company", sector: "Technology", country: "USA", market_cap: 3100 },
    { id: "NVDA", label: "NVIDIA", type: "Company", sector: "Semiconductors", country: "USA", market_cap: 2800 },
    { id: "TSMC", label: "TSMC", type: "Company", sector: "Semiconductors", country: "Taiwan", market_cap: 900 },
    { id: "SMSN", label: "Samsung", type: "Company", sector: "Electronics", country: "South Korea", market_cap: 380 },
    { id: "TM", label: "Toyota", type: "Company", sector: "Automotive", country: "Japan", market_cap: 300 },
    { id: "ARAMCO", label: "Saudi Aramco", type: "Company", sector: "Energy", country: "Saudi Arabia", market_cap: 1800 },
    { id: "SHEL", label: "Shell", type: "Company", sector: "Energy", country: "UK", market_cap: 220 },
    { id: "NESN", label: "Nestle", type: "Company", sector: "Consumer Staples", country: "Switzerland", market_cap: 260 },
    { id: "MC", label: "LVMH", type: "Company", sector: "Luxury", country: "France", market_cap: 340 },
    { id: "BABA", label: "Alibaba", type: "Company", sector: "E-Commerce", country: "China", market_cap: 200 },
    { id: "TCEHY", label: "Tencent", type: "Company", sector: "Technology", country: "China", market_cap: 420 },
    { id: "TSLA", label: "Tesla", type: "Company", sector: "Automotive / Energy", country: "USA", market_cap: 780 },
    { id: "JPM", label: "JPMorgan Chase", type: "Company", sector: "Banking", country: "USA", market_cap: 580 },
    { id: "GS", label: "Goldman Sachs", type: "Company", sector: "Investment Banking", country: "USA", market_cap: 150 },
    { id: "HSBC", label: "HSBC", type: "Company", sector: "Banking", country: "UK", market_cap: 160 },
    { id: "BHP", label: "BHP Group", type: "Company", sector: "Mining", country: "Australia", market_cap: 150 },
    { id: "RIO", label: "Rio Tinto", type: "Company", sector: "Mining", country: "Australia", market_cap: 110 },
    { id: "VOW", label: "Volkswagen", type: "Company", sector: "Automotive", country: "Germany", market_cap: 65 },
    { id: "SIE", label: "Siemens", type: "Company", sector: "Industrial", country: "Germany", market_cap: 140 },
    // Banks / Institutions
    { id: "FED", label: "Federal Reserve", type: "Bank", sector: "Central Bank", country: "USA", market_cap: 0 },
    { id: "ECB", label: "ECB", type: "Bank", sector: "Central Bank", country: "Eurozone", market_cap: 0 },
    { id: "BOJ", label: "Bank of Japan", type: "Bank", sector: "Central Bank", country: "Japan", market_cap: 0 },
    { id: "PBOC", label: "People's Bank of China", type: "Bank", sector: "Central Bank", country: "China", market_cap: 0 },
    { id: "IMF", label: "IMF", type: "Bank", sector: "Supranational", country: "Global", market_cap: 0 },
    { id: "WB", label: "World Bank", type: "Bank", sector: "Supranational", country: "Global", market_cap: 0 },
    // Commodities
    { id: "OIL", label: "Crude Oil", type: "Commodity", sector: "Energy", country: "Global", market_cap: 0 },
    { id: "NG", label: "Natural Gas", type: "Commodity", sector: "Energy", country: "Global", market_cap: 0 },
    { id: "GOLD", label: "Gold", type: "Commodity", sector: "Precious Metal", country: "Global", market_cap: 0 },
    { id: "COPPER", label: "Copper", type: "Commodity", sector: "Industrial Metal", country: "Global", market_cap: 0 },
    { id: "LITHIUM", label: "Lithium", type: "Commodity", sector: "Battery Metal", country: "Global", market_cap: 0 },
    { id: "WHEAT", label: "Wheat", type: "Commodity", sector: "Agriculture", country: "Global", market_cap: 0 },
    // Indices
    { id: "SPX", label: "S&P 500", type: "Index", sector: "US Equities", country: "USA", market_cap: 0 },
    { id: "NDX", label: "NASDAQ", type: "Index", sector: "US Tech Equities", country: "USA", market_cap: 0 },
    { id: "NKY", label: "Nikkei 225", type: "Index", sector: "Japanese Equities", country: "Japan", market_cap: 0 },
    { id: "SHCOMP", label: "Shanghai Composite", type: "Index", sector: "Chinese Equities", country: "China", market_cap: 0 },
  ];

  return defs.map((d) => ({
    ...d,
    x: Math.random() * 800 + 100,
    y: Math.random() * 500 + 100,
    vx: 0,
    vy: 0,
  }));
}

const EDGES: GraphEdge[] = [
  // Supply chain
  { source: "AAPL", target: "TSMC", relationship: "semiconductor supply", strength: 0.95 },
  { source: "AAPL", target: "SMSN", relationship: "display supply", strength: 0.7 },
  { source: "NVDA", target: "TSMC", relationship: "chip fabrication", strength: 0.98 },
  { source: "TSLA", target: "LITHIUM", relationship: "raw material dependency", strength: 0.9 },
  { source: "TSLA", target: "NVDA", relationship: "AI chip supply", strength: 0.6 },
  { source: "TSLA", target: "SMSN", relationship: "battery cell supply", strength: 0.55 },
  { source: "MSFT", target: "NVDA", relationship: "AI infrastructure", strength: 0.85 },
  { source: "MSFT", target: "AAPL", relationship: "tech ecosystem competition", strength: 0.45 },
  // Energy
  { source: "ARAMCO", target: "OIL", relationship: "primary producer", strength: 0.99 },
  { source: "SHEL", target: "OIL", relationship: "oil production", strength: 0.85 },
  { source: "SHEL", target: "NG", relationship: "LNG production", strength: 0.75 },
  { source: "ARAMCO", target: "NG", relationship: "gas production", strength: 0.6 },
  // Mining
  { source: "BHP", target: "COPPER", relationship: "mining production", strength: 0.9 },
  { source: "BHP", target: "LITHIUM", relationship: "lithium mining", strength: 0.55 },
  { source: "RIO", target: "COPPER", relationship: "copper production", strength: 0.75 },
  { source: "RIO", target: "BHP", relationship: "mining industry peer", strength: 0.5 },
  // Central banks & regulation
  { source: "JPM", target: "FED", relationship: "regulatory oversight", strength: 0.95 },
  { source: "GS", target: "FED", relationship: "regulatory oversight", strength: 0.9 },
  { source: "HSBC", target: "ECB", relationship: "regulatory framework", strength: 0.7 },
  { source: "HSBC", target: "PBOC", relationship: "China operations", strength: 0.55 },
  { source: "FED", target: "SPX", relationship: "monetary policy impact", strength: 0.9 },
  { source: "FED", target: "NDX", relationship: "interest rate sensitivity", strength: 0.88 },
  { source: "FED", target: "GOLD", relationship: "safe haven inverse", strength: 0.8 },
  { source: "ECB", target: "MC", relationship: "eurozone monetary policy", strength: 0.5 },
  { source: "ECB", target: "SIE", relationship: "eurozone monetary policy", strength: 0.5 },
  { source: "ECB", target: "VOW", relationship: "eurozone monetary policy", strength: 0.5 },
  { source: "BOJ", target: "NKY", relationship: "monetary policy impact", strength: 0.92 },
  { source: "BOJ", target: "TM", relationship: "yen policy impact", strength: 0.65 },
  { source: "PBOC", target: "SHCOMP", relationship: "monetary policy control", strength: 0.95 },
  { source: "PBOC", target: "BABA", relationship: "regulatory oversight", strength: 0.8 },
  { source: "PBOC", target: "TCEHY", relationship: "regulatory oversight", strength: 0.8 },
  // Geopolitical
  { source: "TSMC", target: "PBOC", relationship: "geopolitical risk", strength: 0.85 },
  { source: "BABA", target: "SHCOMP", relationship: "index constituent", strength: 0.7 },
  { source: "TCEHY", target: "SHCOMP", relationship: "index constituent", strength: 0.7 },
  // Index constituents
  { source: "AAPL", target: "SPX", relationship: "index constituent (7%)", strength: 0.85 },
  { source: "MSFT", target: "SPX", relationship: "index constituent (7%)", strength: 0.85 },
  { source: "NVDA", target: "NDX", relationship: "index constituent", strength: 0.8 },
  { source: "AAPL", target: "NDX", relationship: "index constituent", strength: 0.8 },
  { source: "TSLA", target: "NDX", relationship: "index constituent", strength: 0.65 },
  { source: "TM", target: "NKY", relationship: "index constituent", strength: 0.75 },
  // Country/HQ links
  { source: "JPM", target: "SPX", relationship: "index constituent", strength: 0.6 },
  { source: "GS", target: "SPX", relationship: "index constituent", strength: 0.5 },
  // Cross-sector
  { source: "VOW", target: "SIE", relationship: "German industrial alliance", strength: 0.5 },
  { source: "VOW", target: "TSLA", relationship: "EV competition", strength: 0.55 },
  { source: "NESN", target: "WHEAT", relationship: "agricultural commodity dependency", strength: 0.65 },
  { source: "NESN", target: "ECB", relationship: "eurozone monetary exposure", strength: 0.35 },
  { source: "MC", target: "TCEHY", relationship: "luxury digital distribution", strength: 0.4 },
  // IMF / World Bank
  { source: "IMF", target: "FED", relationship: "global coordination", strength: 0.7 },
  { source: "IMF", target: "ECB", relationship: "global coordination", strength: 0.7 },
  { source: "IMF", target: "BOJ", relationship: "global coordination", strength: 0.65 },
  { source: "IMF", target: "PBOC", relationship: "global coordination", strength: 0.6 },
  { source: "WB", target: "IMF", relationship: "institutional partnership", strength: 0.8 },
  { source: "WB", target: "GOLD", relationship: "reserve asset", strength: 0.55 },
  // Additional commodity links
  { source: "SMSN", target: "LITHIUM", relationship: "battery production", strength: 0.6 },
  { source: "SMSN", target: "TSMC", relationship: "semiconductor peer competition", strength: 0.55 },
  { source: "SHEL", target: "COPPER", relationship: "energy transition metals", strength: 0.35 },
  { source: "OIL", target: "GOLD", relationship: "inflation hedge correlation", strength: 0.45 },
];

// ---------------------------------------------------------------------------
// Force simulation helpers
// ---------------------------------------------------------------------------

const WIDTH = 1100;
const HEIGHT = 650;
const CENTER_X = WIDTH / 2;
const CENTER_Y = HEIGHT / 2;

function nodeRadius(node: GraphNode): number {
  if (!node.market_cap || node.market_cap === 0) return 18;
  if (node.market_cap > 2000) return 32;
  if (node.market_cap > 1000) return 28;
  if (node.market_cap > 500) return 24;
  if (node.market_cap > 200) return 20;
  return 16;
}

function runSimulation(nodes: GraphNode[], edges: GraphEdge[], iterations: number) {
  const nodeMap = new Map<string, GraphNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  for (let iter = 0; iter < iterations; iter++) {
    const alpha = 1 - iter / iterations;
    const strength = alpha * 0.3;

    // Repulsion between all node pairs
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 1) dist = 1;
        const repulse = (8000 * strength) / (dist * dist);
        const fx = (dx / dist) * repulse;
        const fy = (dy / dist) * repulse;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }

    // Spring attraction along edges
    for (const edge of edges) {
      const a = nodeMap.get(edge.source);
      const b = nodeMap.get(edge.target);
      if (!a || !b) continue;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 1) dist = 1;
      const idealDist = 120 + (1 - edge.strength) * 80;
      const attract = (dist - idealDist) * strength * 0.05;
      const fx = (dx / dist) * attract;
      const fy = (dy / dist) * attract;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    }

    // Centering force
    for (const n of nodes) {
      n.vx += (CENTER_X - n.x) * strength * 0.01;
      n.vy += (CENTER_Y - n.y) * strength * 0.01;
    }

    // Apply velocity with damping
    for (const n of nodes) {
      n.vx *= 0.6;
      n.vy *= 0.6;
      n.x += n.vx;
      n.y += n.vy;
      // Keep within bounds
      n.x = Math.max(40, Math.min(WIDTH - 40, n.x));
      n.y = Math.max(40, Math.min(HEIGHT - 40, n.y));
    }
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

type FilterType = "All" | "Companies" | "Banks" | "Governments" | "Commodities" | "Indices";

const FILTER_MAP: Record<FilterType, GraphNode["type"][]> = {
  All: ["Company", "Bank", "Government", "Commodity", "Index"],
  Companies: ["Company"],
  Banks: ["Bank"],
  Governments: ["Government"],
  Commodities: ["Commodity"],
  Indices: ["Index"],
};

export default function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  // Initialise and run simulation once
  useEffect(() => {
    const n = makeNodes();
    runSimulation(n, EDGES, 300);
    setNodes(n);
  }, []);

  // Filtered nodes/edges based on filter + search
  const { filteredNodes, filteredEdges, filteredNodeIds } = useMemo(() => {
    const allowedTypes = FILTER_MAP[activeFilter];
    let fNodes = nodes.filter((n) => allowedTypes.includes(n.type));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      fNodes = fNodes.filter(
        (n) =>
          n.label.toLowerCase().includes(q) ||
          n.id.toLowerCase().includes(q) ||
          (n.sector && n.sector.toLowerCase().includes(q)) ||
          (n.country && n.country.toLowerCase().includes(q))
      );
    }
    const ids = new Set(fNodes.map((n) => n.id));
    const fEdges = EDGES.filter((e) => ids.has(e.source) && ids.has(e.target));
    return { filteredNodes: fNodes, filteredEdges: fEdges, filteredNodeIds: ids };
  }, [nodes, activeFilter, searchQuery]);

  // Connections for selected node
  const selectedConnections = useMemo(() => {
    if (!selectedNode) return [];
    return EDGES.filter((e) => e.source === selectedNode || e.target === selectedNode).map((e) => ({
      ...e,
      connectedId: e.source === selectedNode ? e.target : e.source,
    }));
  }, [selectedNode]);

  const selectedNodeData = useMemo(
    () => nodes.find((n) => n.id === selectedNode) ?? null,
    [nodes, selectedNode]
  );

  // Highlight logic
  const connectedToHovered = useMemo(() => {
    if (!hoveredNode) return new Set<string>();
    const ids = new Set<string>();
    EDGES.forEach((e) => {
      if (e.source === hoveredNode) ids.add(e.target);
      if (e.target === hoveredNode) ids.add(e.source);
    });
    ids.add(hoveredNode);
    return ids;
  }, [hoveredNode]);

  const isHighlighted = useCallback(
    (id: string) => !hoveredNode || connectedToHovered.has(id),
    [hoveredNode, connectedToHovered]
  );

  const isEdgeHighlighted = useCallback(
    (e: GraphEdge) => !hoveredNode || e.source === hoveredNode || e.target === hoveredNode,
    [hoveredNode]
  );

  // Node map for edge lookups
  const nodeMap = useMemo(() => {
    const m = new Map<string, GraphNode>();
    nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [nodes]);

  // Pan handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as SVGElement).closest(".graph-node")) return;
      setIsPanning(true);
      panStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    },
    [pan]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isPanning) return;
      setPan({
        x: panStart.current.panX + (e.clientX - panStart.current.x),
        y: panStart.current.panY + (e.clientY - panStart.current.y),
      });
    },
    [isPanning]
  );

  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.3, Math.min(3, z + (e.deltaY > 0 ? -0.1 : 0.1))));
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0e17] text-[#e2e8f0] flex flex-col">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-4 px-6 py-4 border-b border-[#2a3040] bg-[#0d1220]">
        <h1 className="text-xl font-bold tracking-tight whitespace-nowrap">
          Global Economic Knowledge Graph
        </h1>

        {/* Search */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748b]" />
          <input
            type="text"
            placeholder="Search entities, sectors, countries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#1a1f2e] border border-[#2a3040] text-sm text-[#e2e8f0] placeholder-[#64748b] focus:outline-none focus:border-[#3b82f6] transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-[#64748b] mr-1" />
          {(Object.keys(FILTER_MAP) as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeFilter === f
                  ? "bg-[#3b82f6] text-white"
                  : "bg-[#1a1f2e] text-[#94a3b8] hover:bg-[#232838] hover:text-[#e2e8f0]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
            className="p-1.5 rounded bg-[#1a1f2e] hover:bg-[#232838] transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4 text-[#94a3b8]" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.3, z - 0.2))}
            className="p-1.5 rounded bg-[#1a1f2e] hover:bg-[#232838] transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4 text-[#94a3b8]" />
          </button>
          <button
            onClick={resetView}
            className="p-1.5 rounded bg-[#1a1f2e] hover:bg-[#232838] transition-colors"
            title="Reset view"
          >
            <Maximize2 className="w-4 h-4 text-[#94a3b8]" />
          </button>
          <span className="ml-2 text-xs text-[#64748b]">{Math.round(zoom * 100)}%</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 px-6 py-2 border-b border-[#2a3040]/50 bg-[#0d1220]/60 text-xs">
        {Object.entries(NODE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[#94a3b8]">{type}</span>
          </div>
        ))}
        <span className="ml-auto text-[#64748b]">
          {filteredNodes.length} nodes &middot; {filteredEdges.length} edges
        </span>
      </div>

      {/* SVG Graph */}
      <div
        className="flex-1 relative overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(circle, #1a1f2e 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          minHeight: "70vh",
        }}
      >
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="cursor-grab active:cursor-grabbing select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          <defs>
            {/* Glow filter for hovered/selected */}
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Edges */}
            {filteredEdges.map((edge, i) => {
              const src = nodeMap.get(edge.source);
              const tgt = nodeMap.get(edge.target);
              if (!src || !tgt) return null;
              const highlighted = isEdgeHighlighted(edge);
              return (
                <line
                  key={`edge-${i}`}
                  x1={src.x}
                  y1={src.y}
                  x2={tgt.x}
                  y2={tgt.y}
                  stroke={highlighted ? "rgba(148,163,184,0.35)" : "rgba(148,163,184,0.08)"}
                  strokeWidth={1 + edge.strength * 2}
                  style={{ transition: "stroke 0.2s, stroke-width 0.2s" }}
                />
              );
            })}

            {/* Edge labels for hovered node */}
            {hoveredNode &&
              filteredEdges
                .filter((e) => e.source === hoveredNode || e.target === hoveredNode)
                .map((edge, i) => {
                  const src = nodeMap.get(edge.source);
                  const tgt = nodeMap.get(edge.target);
                  if (!src || !tgt) return null;
                  const mx = (src.x + tgt.x) / 2;
                  const my = (src.y + tgt.y) / 2;
                  return (
                    <g key={`elabel-${i}`}>
                      <rect
                        x={mx - edge.relationship.length * 3}
                        y={my - 8}
                        width={edge.relationship.length * 6 + 8}
                        height={14}
                        rx={3}
                        fill="rgba(255,255,255,0.95)"
                        stroke="rgba(198,207,220,0.9)"
                        strokeWidth={0.75}
                      />
                      <text
                        x={mx + 4}
                        y={my + 2}
                        fontSize={8}
                        fontWeight={600}
                        fill="#475467"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {edge.relationship}
                      </text>
                    </g>
                  );
                })}

            {/* Nodes */}
            {filteredNodes.map((node) => {
              const r = nodeRadius(node);
              const highlighted = isHighlighted(node.id);
              const isSelected = selectedNode === node.id;
              const isHov = hoveredNode === node.id;
              const color = highlighted ? NODE_COLORS[node.type] : NODE_COLORS_DIM[node.type];

              return (
                <g
                  key={node.id}
                  className="graph-node"
                  style={{ cursor: "pointer", transition: "opacity 0.2s" }}
                  opacity={highlighted ? 1 : 0.25}
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNode(selectedNode === node.id ? null : node.id);
                  }}
                >
                  {/* Outer glow ring */}
                  {(isHov || isSelected) && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={r + 6}
                      fill="none"
                      stroke={NODE_COLORS[node.type]}
                      strokeWidth={2}
                      opacity={0.4}
                      filter="url(#glow)"
                    />
                  )}
                  {/* Main circle */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={r}
                    fill={color}
                    stroke={isSelected ? "#0b1421" : isHov ? NODE_COLORS[node.type] : "rgba(11,20,36,0.10)"}
                    strokeWidth={isSelected ? 2.5 : isHov ? 2 : 1}
                    style={{ transition: "fill 0.2s, stroke 0.2s" }}
                  />
                  {/* Label background */}
                  <rect
                    x={node.x - node.label.length * 3.2}
                    y={node.y + r + 4}
                    width={node.label.length * 6.4 + 6}
                    height={14}
                    rx={3}
                    fill="rgba(255,255,255,0.92)"
                    stroke="rgba(198,207,220,0.85)"
                    strokeWidth={0.6}
                  />
                  {/* Label */}
                  <text
                    x={node.x + 3}
                    y={node.y + r + 14}
                    fontSize={10}
                    fontWeight={600}
                    fill={highlighted ? "#0b1421" : "#98a2b3"}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ pointerEvents: "none", transition: "fill 0.2s" }}
                  >
                    {node.label}
                  </text>

                  {/* Tooltip on hover */}
                  {isHov && (
                    <g>
                      <rect
                        x={node.x - 60}
                        y={node.y - r - 38}
                        width={120}
                        height={30}
                        rx={6}
                        fill="rgba(255,255,255,0.98)"
                        stroke={NODE_COLORS[node.type]}
                        strokeWidth={1.25}
                      />
                      <text
                        x={node.x}
                        y={node.y - r - 27}
                        fontSize={9}
                        fontWeight={700}
                        fill="#0b1421"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {node.label}
                      </text>
                      <text
                        x={node.x}
                        y={node.y - r - 15}
                        fontSize={8}
                        fill="#667085"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {node.type}
                        {node.sector ? ` | ${node.sector}` : ""}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Bottom panel — selected entity details */}
      {selectedNodeData && (
        <div className="border-t border-[#2a3040] bg-[#0d1220] px-6 py-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: NODE_COLORS[selectedNodeData.type] }}
              />
              <div>
                <h2 className="text-lg font-bold">{selectedNodeData.label}</h2>
                <p className="text-xs text-[#94a3b8]">
                  {selectedNodeData.type}
                  {selectedNodeData.sector ? ` | ${selectedNodeData.sector}` : ""}
                  {selectedNodeData.country ? ` | ${selectedNodeData.country}` : ""}
                  {selectedNodeData.market_cap
                    ? ` | Market Cap: $${selectedNodeData.market_cap}B`
                    : ""}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="p-1 rounded hover:bg-[#232838] transition-colors"
            >
              <X className="w-4 h-4 text-[#64748b]" />
            </button>
          </div>

          {/* Connections */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[180px] overflow-y-auto pr-2">
            {selectedConnections.map((c, i) => {
              const connNode = nodeMap.get(c.connectedId);
              if (!connNode) return null;
              return (
                <div
                  key={i}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#1a1f2e] border border-[#2a3040] hover:border-[#3b82f6]/30 transition-colors cursor-pointer"
                  onClick={() => setSelectedNode(c.connectedId)}
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: NODE_COLORS[connNode.type] }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{connNode.label}</p>
                    <p className="text-[10px] text-[#64748b] truncate">{c.relationship}</p>
                  </div>
                  <span className="text-[10px] font-mono text-[#94a3b8] flex-shrink-0">
                    {Math.round(c.strength * 100)}%
                  </span>
                </div>
              );
            })}
          </div>

          {/* Key metrics for the selected node */}
          {selectedNodeData.market_cap !== undefined && selectedNodeData.market_cap > 0 && (
            <div className="mt-3 flex items-center gap-4 text-xs text-[#94a3b8]">
              <Info className="w-3.5 h-3.5 text-[#3b82f6]" />
              <span>
                Connections: <strong className="text-[#e2e8f0]">{selectedConnections.length}</strong>
              </span>
              <span>
                Avg. Strength:{" "}
                <strong className="text-[#e2e8f0]">
                  {selectedConnections.length > 0
                    ? Math.round(
                        (selectedConnections.reduce((s, c) => s + c.strength, 0) /
                          selectedConnections.length) *
                          100
                      )
                    : 0}
                  %
                </strong>
              </span>
              <span>
                Market Cap: <strong className="text-[#e2e8f0]">${selectedNodeData.market_cap}B</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
