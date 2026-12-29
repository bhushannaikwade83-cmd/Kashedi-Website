"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/fx/Icon";
import { CountUp } from "@/components/fx/Motion";
import { PageHeader, StatusBadge } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";

const API = "https://api1.digitrixmedia.com/KASHEDI/api";

interface VillaRow {
  id: string;
  name: string;
  price: string;
  size: string;
  status: string;
  photos?: string[];
}

interface Overview {
  villas: VillaRow[];
  photos: number;
  amenityCount: number;
  plots: { available: number; reserved: number; sold: number };
}

async function getJson(url: string): Promise<unknown> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

const quickActions: Array<{ label: string; href: string; icon: IconName }> = [
  { label: "Add or edit villas", href: "/admin/villas", icon: "home" },
  { label: "Upload amenity photo", href: "/admin/amenities", icon: "upload" },
  { label: "Update plot status", href: "/admin/masterplan", icon: "map" },
  { label: "View enquiries", href: "/admin/enquiries", icon: "mail" },
  { label: "Invitation page", href: "/admin/invitation", icon: "sparkle" },
  { label: "Site settings", href: "/admin/settings", icon: "edit" },
  { label: "Back to site", href: "/", icon: "external" },
];

export default function AdminDashboard() {
  const [data, setData] = useState<Overview | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      const [villas, photos, amenities, plots] = await Promise.all([
        getJson(`${API}/villas.php?t=${Date.now()}`),
        getJson(`${API}/amenity-photos-api.php?t=${Date.now()}`),
        getJson(`${API}/amenities.php`),
        getJson(`${API}/plots.php?t=${Date.now()}`),
      ]);
      if (!active) return;

      const villaList = (villas as { data?: VillaRow[] } | null)?.data;
      const plotList = Array.isArray(plots) ? (plots as Array<{ status?: string }>) : [];
      setData({
        villas: Array.isArray(villaList) ? villaList : [],
        photos: Array.isArray(photos) ? photos.length : 0,
        amenityCount: Array.isArray(amenities) ? amenities.length : 0,
        plots: {
          available: plotList.filter((plot) => plot.status === "available").length,
          reserved: plotList.filter((plot) => plot.status === "reserved").length,
          sold: plotList.filter((plot) => plot.status === "sold").length,
        },
      });
    })();

    return () => {
      active = false;
    };
  }, []);

  const totalPlots = data ? data.plots.available + data.plots.reserved + data.plots.sold : 0;
  const share = (count: number) => (totalPlots > 0 ? `${(count / totalPlots) * 100}%` : "0%");

  const stats: Array<{ label: string; value: number; note: string; icon: IconName }> = data
    ? [
        {
          label: "Villas",
          value: data.villas.length,
          note: `${data.villas.filter((villa) => (villa.status || "available") === "available").length} available`,
          icon: "home",
        },
        { label: "Amenity photos", value: data.photos, note: "Shown on the amenities page", icon: "image" },
        { label: "Amenities", value: data.amenityCount, note: "On the masterplan list", icon: "sparkle" },
        { label: "Plots", value: totalPlots, note: `${data.plots.available} available`, icon: "map" },
      ]
    : [];

  return (
    <div className="adm-page">
      <PageHeader eyebrow="Overview" title="Dashboard" description="A live look at what the website is showing right now." />

      {!data ? (
        <div className="adm-grid-stats" aria-busy="true" aria-label="Loading overview">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="adm-skeleton" style={{ height: 168 }} />
          ))}
        </div>
      ) : (
        <>
          <div className="adm-grid-stats adm-stagger">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="adm-card adm-stat is-hover adm-glow"
                style={{ "--i": index } as React.CSSProperties}
                onPointerMove={trackPointer}
              >
                <span className="adm-stat-ring" />
                <span className="adm-stat-icon">
                  <Icon name={stat.icon} size={20} />
                </span>
                <small>{stat.label}</small>
                <b>
                  <CountUp value={stat.value} />
                </b>
                <em>{stat.note}</em>
              </div>
            ))}
          </div>

          <div className="adm-two adm-stagger">
            <div style={{ "--i": 4, display: "grid", gap: 16 } as React.CSSProperties}>
              <div className="adm-card is-padded">
                <div className="adm-card-title">
                  <h2>Plot availability</h2>
                  <Link href="/admin/masterplan" className="adm-btn is-small">
                    Open masterplan <Icon name="arrowRight" size={14} />
                  </Link>
                </div>
                <div className="adm-bar" role="img" aria-label={`${data.plots.available} available, ${data.plots.reserved} reserved, ${data.plots.sold} sold`}>
                  <span style={{ width: share(data.plots.available), background: "var(--adm-green)" }} />
                  <span style={{ width: share(data.plots.reserved), background: "var(--adm-amber)" }} />
                  <span style={{ width: share(data.plots.sold), background: "var(--adm-red)" }} />
                </div>
                <div className="adm-legend">
                  <div>
                    <small>
                      <i style={{ background: "var(--adm-green)" }} /> Available
                    </small>
                    <b>{data.plots.available}</b>
                  </div>
                  <div>
                    <small>
                      <i style={{ background: "var(--adm-amber)" }} /> Reserved
                    </small>
                    <b>{data.plots.reserved}</b>
                  </div>
                  <div>
                    <small>
                      <i style={{ background: "var(--adm-red)" }} /> Sold
                    </small>
                    <b>{data.plots.sold}</b>
                  </div>
                </div>
              </div>

              <div className="adm-card is-padded">
                <div className="adm-card-title">
                  <h2>Villas</h2>
                  <Link href="/admin/villas" className="adm-btn is-small">
                    Manage <Icon name="arrowRight" size={14} />
                  </Link>
                </div>
                {data.villas.length === 0 ? (
                  <p style={{ color: "var(--adm-dim)" }}>No villas have been added yet.</p>
                ) : (
                  <div className="adm-rows">
                    {data.villas.slice(0, 5).map((villa) => (
                      <div key={villa.id} className="adm-row">
                        <span className="adm-row-thumb">
                          {villa.photos?.[0] && <img src={villa.photos[0]} alt="" loading="lazy" />}
                        </span>
                        <span className="adm-row-text">
                          <b>{villa.name}</b>
                          <small>
                            {villa.size} · ₹ {villa.price}
                          </small>
                        </span>
                        <StatusBadge status={villa.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="adm-card is-padded" style={{ "--i": 5, alignSelf: "start" } as React.CSSProperties}>
              <div className="adm-card-title">
                <h2>Quick actions</h2>
              </div>
              <div className="adm-actions">
                {quickActions.map((action) => (
                  <Link key={action.href} href={action.href} className="adm-action">
                    <span>
                      <Icon name={action.icon} size={17} />
                    </span>
                    <b>{action.label}</b>
                    <Icon name="chevronRight" size={16} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
