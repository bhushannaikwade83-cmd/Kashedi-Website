"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/fx/Icon";
import { CountUp } from "@/components/fx/Motion";
import { ErrorBanner, PageHeader, StatusBadge, useToast } from "@/components/admin/AdminUI";

interface Plot {
  id: string;
  plot_no: number;
  area_sq_mt: number;
  cluster: string;
  cx: number;
  cy: number;
  points: string;
  status: "available" | "sold" | "reserved";
  price?: string;
  orientation?: string;
}

interface Amenity {
  id: number;
  label: string;
  cx: number;
  cy: number;
  type: string;
}

type Status = Plot["status"];
type Filter = "all" | Status;

const statuses: Status[] = ["available", "reserved", "sold"];

const statusColor: Record<string, string> = {
  available: "#6fcf8b",
  reserved: "#e7b55a",
  sold: "#e07a6c",
};

const getPlotColor = (status: string) => statusColor[status] ?? "#6b655c";

// The part of the drawing shown at 100%, in the map's own units, until the plots are loaded.
const DEFAULT_HOME = { cx: 1514, cy: 895, w: 1960, h: 1470 };

/** Frames every plot with some room around it, in the map's 4:3 shape. */
function fitHome(plots: Plot[]) {
  const xs = plots.map((plot) => Number(plot.cx)).filter(Number.isFinite);
  const ys = plots.map((plot) => Number(plot.cy)).filter(Number.isFinite);
  if (xs.length === 0 || ys.length === 0) return DEFAULT_HOME;
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const h = Math.max(maxY - minY + 560, ((maxX - minX + 560) * 3) / 4);
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: (h * 4) / 3, h };
}
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 6;

interface View {
  cx: number;
  cy: number;
  zoom: number;
}

const clampZoom = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

/** Zooms while keeping the given map point where it is on screen. */
function zoomAt(view: View, nextZoom: number, x: number, y: number): View {
  const zoom = clampZoom(nextZoom);
  const k = view.zoom / zoom;
  return { zoom, cx: x + (view.cx - x) * k, cy: y + (view.cy - y) * k };
}

function parsePoints(points: string): string | null {
  try {
    const list = JSON.parse(points) as number[][];
    return list.map((p) => `${p[0]},${p[1]}`).join(" ");
  } catch {
    return null;
  }
}

export default function MasterplanManagementPage() {
  const notify = useToast();
  const [plots, setPlots] = useState<Plot[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<View>({ cx: DEFAULT_HOME.cx, cy: DEFAULT_HOME.cy, zoom: 1 });
  const [dragging, setDragging] = useState(false);

  const home = useMemo(() => fitHome(plots), [plots]);
  const framed = useRef(false);

  // Frame the whole plan once, the first time the plots arrive.
  useEffect(() => {
    if (framed.current || plots.length === 0) return;
    framed.current = true;
    setView({ cx: home.cx, cy: home.cy, zoom: 1 });
  }, [plots.length, home]);

  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ startX: number; startY: number; moved: boolean; plotId: string | null; pinch: number }>({
    startX: 0,
    startY: 0,
    moved: false,
    plotId: null,
    pinch: 0,
  });

  const fetchPlots = useCallback(async () => {
    try {
      const response = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/plots.php?t=" + Date.now(), {
        cache: "no-store",
      });
      const data = await response.json();
      setPlots(Array.isArray(data) ? data : []);
      setError("");
      return true;
    } catch {
      setError("Failed to fetch plots");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAmenities = useCallback(async () => {
    try {
      const response = await fetch(`https://api1.digitrixmedia.com/KASHEDI/api/amenities.php?t=${Date.now()}`, { cache: "no-store" });
      const data = await response.json();
      setAmenities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch amenities", err);
    }
  }, []);

  useEffect(() => {
    fetchPlots();
    fetchAmenities();
  }, [fetchPlots, fetchAmenities]);

  const refreshPlots = async () => {
    setRefreshing(true);
    const ok = await fetchPlots();
    setRefreshing(false);
    if (ok) notify("success", "Plots refreshed from database");
  };

  const updatePlotStatus = async (plot: Plot, newStatus: Status) => {
    setSaving(newStatus);
    try {
      const response = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/plot-update.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: plot.id, status: newStatus }),
      });

      if (response.ok) {
        notify("success", `Plot ${plot.plot_no} status updated to ${newStatus}`);
        await fetchPlots();
      } else {
        setError("Failed to update plot status");
      }
    } catch {
      setError("Error updating plot status");
    } finally {
      setSaving(null);
    }
  };

  // Screen position -> map position.
  const toMap = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return { x: view.cx, y: view.cy, scale: 1 };
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    return { x: point.x, y: point.y, scale: matrix.a || 1 };
  };
  const toMapRef = useRef(toMap);
  toMapRef.current = toMap;

  // Wheel and trackpad pinch zoom towards the cursor, without scrolling the page.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const dy = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1);
      const at = toMapRef.current(event.clientX, event.clientY);
      setView((current) => zoomAt(current, current.zoom * Math.exp(-dy * (event.ctrlKey ? 0.01 : 0.0015)), at.x, at.y));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [loading]);

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) {
      const target = (event.target as Element).closest("[data-plot]");
      gesture.current = {
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
        plotId: target?.getAttribute("data-plot") ?? null,
        pinch: 0,
      };
    } else {
      gesture.current.moved = true;
      gesture.current.pinch = 0;
    }
  };

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const state = gesture.current;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size >= 2) {
      const [a, b] = Array.from(pointers.current.values());
      if (!a || !b) return;
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (state.pinch > 0 && distance > 0) {
        const at = toMap((a.x + b.x) / 2, (a.y + b.y) / 2);
        const ratio = distance / state.pinch;
        setView((current) => zoomAt(current, current.zoom * ratio, at.x, at.y));
      }
      state.pinch = distance;
      return;
    }

    if (!state.moved && Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < 5) return;
    if (!state.moved) {
      state.moved = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const { scale } = toMap(event.clientX, event.clientY);
    const dx = (event.clientX - previous.x) / scale;
    const dy = (event.clientY - previous.y) / scale;
    setView((current) => ({ ...current, cx: current.cx - dx, cy: current.cy - dy }));
  };

  const onPointerEnd = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.delete(event.pointerId);
    const state = gesture.current;
    state.pinch = 0;
    if (pointers.current.size > 0) return;
    setDragging(false);
    if (!state.moved && event.type === "pointerup") setSelectedId(state.plotId);
  };

  const zoomBy = (factor: number) => setView((current) => zoomAt(current, current.zoom * factor, current.cx, current.cy));

  const selectPlot = (plot: Plot) => {
    setSelectedId(plot.id);
    setView((current) => ({ zoom: Math.max(current.zoom, 1.8), cx: Number(plot.cx), cy: Number(plot.cy) }));
  };

  const counts = useMemo(() => {
    const result: Record<string, number> = { available: 0, reserved: 0, sold: 0 };
    plots.forEach((plot) => {
      result[plot.status] = (result[plot.status] ?? 0) + 1;
    });
    return result;
  }, [plots]);

  const shapes = useMemo(
    () => plots.map((plot) => ({ plot, points: parsePoints(plot.points) })).filter((item) => item.points !== null),
    [plots]
  );

  const selectedPlot = plots.find((plot) => plot.id === selectedId) ?? null;
  const query = search.trim().toLowerCase();
  const matches = (plot: Plot) =>
    (filter === "all" || plot.status === filter) && (!query || String(plot.plot_no).includes(query));
  const listed = plots.filter(matches).sort((a, b) => Number(a.plot_no) - Number(b.plot_no));

  const width = home.w / view.zoom;
  const height = home.h / view.zoom;
  const viewBox = `${view.cx - width / 2} ${view.cy - height / 2} ${width} ${height}`;

  const stats: Array<{ label: string; value: number; icon: IconName; tone?: string }> = [
    { label: "Total plots", value: plots.length, icon: "map" },
    { label: "Available", value: counts["available"] ?? 0, icon: "check", tone: "green" },
    { label: "Reserved", value: counts["reserved"] ?? 0, icon: "tag", tone: "amber" },
    { label: "Sold", value: counts["sold"] ?? 0, icon: "award", tone: "red" },
  ];

  const filters: Array<{ key: Filter; label: string; count: number }> = [
    { key: "all", label: "All", count: plots.length },
    ...statuses.map((status) => ({ key: status as Filter, label: status, count: counts[status] ?? 0 })),
  ];

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Site plan"
        title="Masterplan Management"
        description="Select a plot on the map to see its details and change its status."
      >
        <button type="button" className="adm-btn" onClick={refreshPlots} disabled={loading || refreshing}>
          {refreshing ? <span className="adm-spin" /> : <Icon name="refresh" size={15} />}
          Refresh
        </button>
      </PageHeader>

      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      {loading ? (
        <div aria-busy="true" aria-label="Loading masterplan">
          <div className="adm-mini-stats">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="adm-skeleton" style={{ height: 68 }} />
            ))}
          </div>
          <div className="adm-skeleton" style={{ height: 520 }} />
        </div>
      ) : (
        <>
          <div className="adm-mini-stats adm-stagger">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="adm-card adm-mini"
                data-tone={stat.tone}
                style={{ "--i": index } as React.CSSProperties}
              >
                <span>
                  <Icon name={stat.icon} size={18} />
                </span>
                <div>
                  <small>{stat.label}</small>
                  <b>
                    <CountUp value={stat.value} />
                  </b>
                </div>
              </div>
            ))}
          </div>

          <div className="adm-toolbar">
            <div className="adm-chips" role="group" aria-label="Filter plots by status">
              {filters.map((item) => (
                <button
                  type="button"
                  key={item.key}
                  className={`adm-chip ${filter === item.key ? "is-active" : ""}`}
                  aria-pressed={filter === item.key}
                  onClick={() => setFilter(item.key)}
                  style={{ textTransform: "capitalize" }}
                >
                  {item.key !== "all" && <i className="adm-dot" style={{ background: getPlotColor(item.key) }} />}
                  {item.label}
                  <b>{item.count}</b>
                </button>
              ))}
            </div>
            <div className="adm-input-wrap">
              <Icon name="search" size={16} />
              <input
                type="search"
                inputMode="numeric"
                className="adm-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find plot number"
                aria-label="Find plot number"
              />
            </div>
          </div>

          <div className="adm-plan">
            <div className="adm-card" style={{ overflow: "hidden" }}>
              <div className="adm-map" data-lenis-prevent>
                <div className="adm-map-tools">
                  <button type="button" className="adm-icon-btn" onClick={() => zoomBy(1 / 1.4)} aria-label="Zoom out">
                    <Icon name="minus" size={16} />
                  </button>
                  <output aria-label="Zoom level">{Math.round(view.zoom * 100)}%</output>
                  <button type="button" className="adm-icon-btn" onClick={() => zoomBy(1.4)} aria-label="Zoom in">
                    <Icon name="plus" size={16} />
                  </button>
                  <button type="button" className="adm-icon-btn" onClick={() => setView({ cx: home.cx, cy: home.cy, zoom: 1 })} aria-label="Reset view">
                    <Icon name="expand" size={16} />
                  </button>
                </div>

                <svg
                  ref={svgRef}
                  viewBox={viewBox}
                  className={dragging ? "is-dragging" : ""}
                  role="img"
                  aria-label="Interactive masterplan"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerEnd}
                  onPointerCancel={onPointerEnd}
                >
                  <defs>
                    <pattern id="adm-map-grid" width="100" height="100" patternUnits="userSpaceOnUse">
                      <path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(243,239,231,0.06)" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect x="-4000" y="-4000" width="10000" height="10000" fill="url(#adm-map-grid)" />

                  {shapes.map(({ plot, points }) => {
                    const isSelected = selectedId === plot.id;
                    const dim = !matches(plot) && !isSelected;
                    return (
                      <g key={plot.id} data-plot={plot.id}>
                        <polygon
                          points={points ?? ""}
                          fill={getPlotColor(plot.status)}
                          fillOpacity={isSelected ? 1 : 0.78}
                          stroke={isSelected ? "#fff" : "rgba(7, 12, 29,0.75)"}
                          strokeWidth={isSelected ? 4 : 1.5}
                          className={`adm-plot ${dim ? "is-dim" : ""} ${isSelected ? "is-selected" : ""}`}
                        >
                          <title>{`Plot ${plot.plot_no} · ${plot.status}`}</title>
                        </polygon>
                        <text
                          x={plot.cx}
                          y={plot.cy}
                          className={`adm-plot-label ${dim ? "is-dim" : ""}`}
                          fontSize={isSelected ? 26 : 20}
                        >
                          {plot.plot_no}
                        </text>
                      </g>
                    );
                  })}

                  {amenities.map((amenity) => (
                    <g key={`amenity-${amenity.id}`}>
                      <circle cx={amenity.cx} cy={amenity.cy} r="16" className="adm-map-pin-ring" />
                      <circle cx={amenity.cx} cy={amenity.cy} r="8" className="adm-map-pin" />
                      <title>{amenity.label}</title>
                    </g>
                  ))}
                </svg>

                <div className="adm-map-legend">
                  {statuses.map((status) => (
                    <span key={status} style={{ textTransform: "capitalize" }}>
                      <i style={{ background: getPlotColor(status) }} />
                      {status}
                    </span>
                  ))}
                  <span>
                    <i style={{ background: "var(--adm-gold-soft)", borderRadius: "50%" }} />
                    Amenity
                  </span>
                </div>
              </div>
              <p className="adm-map-hint">Drag to move the map, scroll or pinch to zoom, and tap a plot to select it.</p>
            </div>

            <div className="adm-plan-side">
              {selectedPlot ? (
                <div key={selectedPlot.id} className="adm-card is-padded adm-plot-panel">
                  <p className="adm-eyebrow">Selected plot</p>
                  <div className="adm-plot-title">
                    <h2>Plot #{selectedPlot.plot_no}</h2>
                    <button type="button" className="adm-icon-btn" onClick={() => setSelectedId(null)} aria-label="Close">
                      <Icon name="close" size={16} />
                    </button>
                  </div>
                  <StatusBadge status={selectedPlot.status} />

                  <div className="adm-facts">
                    <div>
                      <small>Area</small>
                      <b>{selectedPlot.area_sq_mt} sq.mt</b>
                    </div>
                    <div>
                      <small>Cluster</small>
                      <b>{selectedPlot.cluster}</b>
                    </div>
                    {selectedPlot.orientation && (
                      <div>
                        <small>Orientation</small>
                        <b>{selectedPlot.orientation}</b>
                      </div>
                    )}
                    {selectedPlot.price && (
                      <div>
                        <small>Price</small>
                        <b>{selectedPlot.price}</b>
                      </div>
                    )}
                  </div>

                  <p className="adm-eyebrow">Update status</p>
                  <div className="adm-status-actions">
                    {statuses.map((status) => {
                      const isCurrent = selectedPlot.status === status;
                      return (
                        <button
                          type="button"
                          key={status}
                          className="adm-status-btn"
                          onClick={() => updatePlotStatus(selectedPlot, status)}
                          disabled={isCurrent || saving !== null}
                        >
                          <i className="adm-dot" style={{ background: getPlotColor(status) }} />
                          {isCurrent ? `Currently ${status}` : `Mark ${status}`}
                          {saving === status ? (
                            <span className="adm-spin" style={{ marginLeft: "auto" }} />
                          ) : (
                            <Icon name={isCurrent ? "check" : "arrowRight"} size={15} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="adm-empty" style={{ padding: "34px 18px" }}>
                  <Icon name="map" size={28} />
                  <p>Select a plot on the map or from the list below.</p>
                </div>
              )}

              <div className="adm-card is-padded">
                <div className="adm-card-title">
                  <h2>Plots</h2>
                  <span className="adm-hint">{listed.length} shown</span>
                </div>
                {listed.length === 0 ? (
                  <p className="adm-hint">No plots match this view.</p>
                ) : (
                  <div className="adm-plot-list" data-lenis-prevent>
                    {listed.map((plot) => (
                      <button
                        type="button"
                        key={plot.id}
                        className={selectedId === plot.id ? "is-active" : ""}
                        aria-pressed={selectedId === plot.id}
                        aria-label={`Plot ${plot.plot_no}, ${plot.status}`}
                        onClick={() => selectPlot(plot)}
                      >
                        {plot.plot_no}
                        <i style={{ background: getPlotColor(plot.status) }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
