"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  SITE_BOUNDARY,
  ROADS,
  GREENS,
  kashediAmenities,
  type KashediPlot,
} from "@/data/kashediPlan";

const CLUSTER_FILL: Record<string, string> = {
  red: "#c97b7f",
  orange: "#d9ab5c",
  white: "#9a9a90",
};
const CLUSTER_FILL_HOVER: Record<string, string> = {
  red: "#e8949a",
  orange: "#f0c47a",
  white: "#bdbdb0",
};

function pointsAttr(points: [number, number][]) {
  return points.map(([x, y]) => `${x},${y}`).join(" ");
}

interface DbPlot {
  id: string;
  plot_no: number;
  area_sq_mt: number;
  cluster: string;
  cx: number;
  cy: number;
  points: string;
  status: string;
}

export default function KashediMasterplan() {
  const router = useRouter();
  const [active, setActive] = useState<DbPlot | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [plots, setPlots] = useState<DbPlot[]>([]);
  useEffect(() => {
    const fetchPlots = async () => {
      try {
        const response = await fetch(
          "https://api1.digitrixmedia.com/KASHEDI/api/plots.php?t=" + Date.now(),
          { cache: 'no-store' }
        );
        const data = await response.json();
        setPlots(data);
      } catch (error) {
        console.error("Failed to fetch plots from backend", error);
      }
    };

    fetchPlots();
    // Refresh plots every 30 seconds to sync with admin updates
    const interval = setInterval(fetchPlots, 30000);
    return () => clearInterval(interval);
  }, []);

  // tight crop around the site boundary's real extent, plus a small margin
  const vb = { x: 780, y: 160, w: 1465, h: 1465 };

  return (
    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-bronze/20 bg-[#0b0f0b]">
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="w-full h-full" role="img" aria-label="Kashedi site plan diagram">
        <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="#141a12" />

        <polygon points={pointsAttr(SITE_BOUNDARY)} fill="#1c2a19" stroke="#b8905a" strokeOpacity={0.5} strokeWidth={3} />

        {ROADS.map((part, i) => (
          <polygon key={`road-${i}`} points={pointsAttr(part)} fill="#2e2e2e" />
        ))}
        {GREENS.map((part, i) => (
          <polygon key={`green-${i}`} points={pointsAttr(part)} fill="#3f5a36" fillOpacity={0.9} />
        ))}

        {plots.map((p) => {
          const isHovered = hoveredId === p.id;
          let pointsArray: [number, number][] = [];
          try {
            pointsArray = JSON.parse(p.points);
          } catch (e) {
            return null;
          }

          // Color based on status: SOLD = RED, others = original cluster color
          let fillColor = CLUSTER_FILL[p.cluster];
          let hoverColor = CLUSTER_FILL_HOVER[p.cluster];

          if (p.status === 'sold') {
            fillColor = '#ef4444'; // Red for SOLD
            hoverColor = '#ff6b6b'; // Lighter red on hover
          }

          return (
            <g
              key={p.id}
              onMouseEnter={() => setHoveredId(p.id)}
              onMouseLeave={() => setHoveredId((h) => (h === p.id ? null : h))}
              onClick={() => setActive(p)}
              className="cursor-pointer"
              tabIndex={0}
              role="button"
              aria-label={`Plot No. ${p.plot_no}, ${p.area_sq_mt} sq.mt.`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActive(p);
                }
              }}
            >
              <polygon
                points={pointsAttr(pointsArray)}
                fill={isHovered ? hoverColor : fillColor}
                stroke={isHovered ? "#f3efe7" : "rgba(0,0,0,0.5)"}
                strokeWidth={isHovered ? 3 : 1.5}
              />
              <text
                x={p.cx}
                y={p.cy + 5}
                textAnchor="middle"
                fontSize={16}
                fontWeight={700}
                fill="#1a1208"
                className="pointer-events-none select-none"
              >
                {p.plot_no}
              </text>
            </g>
          );
        })}

        {kashediAmenities.map((a, i) => (
          <g key={i} className="pointer-events-none select-none">
            <rect x={a.cx - 55} y={a.cy - 11} width={110} height={18} rx={4} fill="rgba(0,0,0,0.55)" />
            <text x={a.cx} y={a.cy + 3} textAnchor="middle" fontSize={11} fontWeight={600} fill="#f3efe7">
              {a.label}
            </text>
          </g>
        ))}

        <g transform="translate(2080,260)">
          <circle r="28" fill="rgba(0,0,0,0.4)" stroke="#b8905a" strokeWidth={1.5} />
          <path d="M0,-18 L7,8 L0,2 L-7,8 Z" fill="#e8d4b8" />
          <text y={-32} textAnchor="middle" fontSize={14} fill="#e8d4b8" fontWeight={700}>
            N
          </text>
        </g>
      </svg>

      <div className="absolute bottom-3 left-3 flex items-center gap-4 rounded-md bg-[#03060f]/60 backdrop-blur px-3 py-2 text-[11px] text-gray-200">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm" style={{ background: CLUSTER_FILL.red }} />
          Plot
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm" style={{ background: "#3f5a36" }} />
          Open / Green
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-sm" style={{ background: "#2e2e2e" }} />
          Road
        </span>
      </div>

      {active && (
        <div
          className="fixed md:absolute inset-0 z-50 md:z-30 flex items-center justify-center bg-[#03060f]/70 p-4 md:p-6 overflow-y-auto"
          onClick={() => setActive(null)}
        >
          <div
            className="w-full max-w-sm my-auto rounded-lg bg-[#0a1226] border border-bronze/30 p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              aria-label="Close"
              onClick={() => setActive(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-200"
            >
              ✕
            </button>
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-serif text-bronze">Plot No. {active.plot_no}</h3>
              {active.status === 'sold' && (
                <span className="bg-red-600 text-white px-3 py-1 rounded text-sm font-bold">SOLD</span>
              )}
            </div>

            <div className="border-t border-bronze/20 pt-4 mb-4">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Area</p>
              <p className="text-lg font-semibold text-bronze">
                {parseFloat(active.area_sq_mt.toString()).toLocaleString()} sq.mt.
              </p>
            </div>

            <div className="border-t border-bronze/20 pt-4 mb-4">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Cluster</p>
              <p className="text-sm font-semibold text-bronze capitalize">
                {active.cluster}
              </p>
            </div>

            <div className="border-t border-bronze/20 pt-4 mb-4">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Status</p>
              <p className={`text-sm font-semibold capitalize ${
                active.status === 'sold' ? 'text-red-500' :
                active.status === 'reserved' ? 'text-amber-500' :
                'text-green-500'
              }`}>
                {active.status}
              </p>
            </div>

            <p className={`text-xs mb-5 ${active.status === 'sold' ? 'text-red-400' : 'text-ink-dim/70'}`}>
              {active.status === 'sold'
                ? 'This plot has been sold. Contact us for other available plots.'
                : 'From the project\'s site plan — pricing and availability on request.'
              }
            </p>

            <button
              onClick={() => router.push(`/contact?interest=${encodeURIComponent(`Plot No. ${active.plot_no}`)}`)}
              disabled={active.status === 'sold'}
              className={`w-full font-semibold py-3 rounded-lg transition-all duration-300 uppercase tracking-wider text-sm ${
                active.status === 'sold'
                  ? 'bg-gray-600 text-gray-300 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-bronze to-amber-600 hover:from-amber-600 hover:to-bronze text-black'
              }`}
            >
              {active.status === 'sold' ? 'This Plot is Sold' : 'Enquire About This Plot'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
