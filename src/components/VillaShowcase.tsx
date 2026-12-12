"use client";

import { useEffect, useState } from "react";
import { villaDisclaimer } from "@/data/villas";
import { Icon } from "@/components/fx/Icon";
import { CountUp, Rise, SplitText } from "@/components/fx/Motion";
import { resetPointer, trackPointer } from "@/lib/pointerFx";
import "@/components/fx/showcase.css";

interface Villa {
  id: string;
  name: string;
  description: string;
  photos: string[];
  price: string;
  size: string;
  status: string;
  orientation?: string;
  amenities?: string[];
}

type Filter = "all" | "available" | "reserved" | "booked";

const filterLabels: Record<Filter, string> = {
  all: "All residences",
  available: "Available",
  reserved: "Reserved",
  booked: "Booked",
};

function statusOf(villa: Villa): Exclude<Filter, "all"> {
  const status = (villa.status || "available").toLowerCase();
  return status === "reserved" || status === "booked" ? status : "available";
}

/** Names typed in capitals read better in title case; mixed-case names stay as written. */
function displayName(name: string): string {
  if (name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, gap: string, letter: string) => gap + letter.toUpperCase());
}

function VillaCard({ villa, index, onOpen }: { villa: Villa; index: number; onOpen: (photo: number) => void }) {
  const photos = villa.photos ?? [];
  const [photoIdx, setPhotoIdx] = useState(0);
  const active = Math.min(photoIdx, Math.max(0, photos.length - 1));
  const status = statusOf(villa);
  const name = displayName(villa.name);
  const number = String(index + 1).padStart(2, "0");
  const step = (by: number) => setPhotoIdx((active + by + photos.length) % photos.length);

  return (
    <Rise>
      <article className={`vl-card ${index % 2 === 1 ? "is-flip" : ""}`}>
        <span className="vl-ghost" aria-hidden="true">
          {number}
        </span>

        <div className="vl-gallery">
          <div className="vl-media fx-tilt fx-glow" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
            {photos.length > 0 ? (
              photos.map((photo, idx) => (
                <img
                  key={photo}
                  src={photo}
                  alt={idx === active ? `${name} — photo ${idx + 1}` : ""}
                  className={idx === active ? "is-active" : ""}
                  loading={idx === 0 ? "eager" : "lazy"}
                />
              ))
            ) : (
              <div className="vl-empty-photo">
                <span>
                  <Icon name="image" size={28} />
                </span>
              </div>
            )}
            <div className="vl-media-wash" />

            <span className="vl-badge">
              <span className="vl-dot" data-status={status} />
              {filterLabels[status]}
            </span>

            {photos.length > 0 && (
              <button
                type="button"
                className="fx-round vl-expand"
                onClick={() => onOpen(active)}
                aria-label={`View ${name} photo full screen`}
              >
                <Icon name="expand" size={16} />
              </button>
            )}

            {photos.length > 1 && (
              <>
                <span className="vl-counter">
                  {String(active + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                </span>
                <div className="vl-arrows">
                  <button type="button" className="fx-round" onClick={() => step(-1)} aria-label={`Previous photo of ${name}`}>
                    <Icon name="chevronLeft" size={16} />
                  </button>
                  <button type="button" className="fx-round" onClick={() => step(1)} aria-label={`Next photo of ${name}`}>
                    <Icon name="chevronRight" size={16} />
                  </button>
                </div>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div className="vl-thumbs">
              {photos.map((photo, idx) => (
                <button
                  type="button"
                  key={photo}
                  className={idx === active ? "is-active" : ""}
                  onClick={() => setPhotoIdx(idx)}
                  aria-label={`Show photo ${idx + 1} of ${name}`}
                  aria-current={idx === active ? "true" : undefined}
                >
                  <img src={photo} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="vl-body">
          <p className="vl-kicker">3S Landkraft LLP · Residence {number}</p>
          <h3>
            <SplitText text={name} />
          </h3>
          <p className="vl-place">
            <Icon name="pin" size={15} />
            Lonavala, Maharashtra
          </p>

          <div className="vl-rule" />

          <div className="vl-tiles">
            <div className="vl-tile">
              <Icon name="size" size={20} />
              <small>Plot size</small>
              <strong>{villa.size || "—"}</strong>
            </div>
            <div className="vl-tile">
              <Icon name="compass" size={20} />
              <small>Orientation</small>
              <strong>{villa.orientation ? villa.orientation.toLowerCase() : "—"}</strong>
            </div>
            <div className="vl-tile">
              <Icon name="home" size={20} />
              <small>Status</small>
              <strong>{filterLabels[status]}</strong>
            </div>
          </div>

          <div className="vl-price">
            <div>
              <small>Starting from</small>
              <b className="fx-shine">₹ {villa.price}</b>
            </div>
          </div>

          {villa.description && <p className="vl-desc">{villa.description}</p>}

          {villa.amenities && villa.amenities.length > 0 && (
            <div className="vl-tags">
              {villa.amenities.map((amenity) => (
                <span key={amenity}>{amenity}</span>
              ))}
            </div>
          )}
        </div>
      </article>
    </Rise>
  );
}

export default function VillaShowcase() {
  const [villas, setVillas] = useState<Villa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [lightbox, setLightbox] = useState<{ villa: Villa; photo: number } | null>(null);

  useEffect(() => {
    const fetchVillas = async () => {
      try {
        setLoading(true);
        const response = await fetch(`https://api1.digitrixmedia.com/KASHEDI/api/villas.php?t=${Date.now()}`, { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to fetch villas");
        }

        const data = await response.json();
        setVillas(data.data || []);
        setError(null);
      } catch (err) {
        console.error("Error fetching villas:", err);
        setError("Failed to load villas. Please try again later.");
        setVillas([]);
      } finally {
        setLoading(false);
      }
    };

    fetchVillas();
  }, []);

  // Close the full-screen photo with Escape, move through photos with the arrow keys.
  useEffect(() => {
    if (!lightbox) return;
    const count = lightbox.villa.photos.length;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight") setLightbox({ ...lightbox, photo: (lightbox.photo + 1) % count });
      if (event.key === "ArrowLeft") setLightbox({ ...lightbox, photo: (lightbox.photo - 1 + count) % count });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const counts: Record<Filter, number> = {
    all: villas.length,
    available: villas.filter((villa) => statusOf(villa) === "available").length,
    reserved: villas.filter((villa) => statusOf(villa) === "reserved").length,
    booked: villas.filter((villa) => statusOf(villa) === "booked").length,
  };
  const filters = (Object.keys(filterLabels) as Filter[]).filter((key) => key === "all" || counts[key] > 0);
  const visible = filter === "all" ? villas : villas.filter((villa) => statusOf(villa) === filter);

  return (
    <section id="villas" className="section border-t border-[color:var(--line)]">
      <div className="vl-wrap">
        <div className="vl-head">
          <Rise>
            <p className="kicker">Villas</p>
          </Rise>
          <h2>
            <SplitText text="Conceptual residences," />
            <br />
            <em>
              <SplitText text="not a catalogue." delay={240} />
            </em>
          </h2>

          {!loading && villas.length > 0 && (
            <Rise delay={300}>
              <div className="vl-stats">
                <div>
                  <b>
                    <CountUp value={counts.all} pad={2} />
                  </b>
                  <span>{counts.all === 1 ? "Residence" : "Residences"}</span>
                </div>
                <div>
                  <b className="fx-shine">
                    <CountUp value={counts.available} pad={2} />
                  </b>
                  <span>Available now</span>
                </div>
              </div>
            </Rise>
          )}
        </div>

        {loading && (
          <div className="vl-list" aria-busy="true" aria-label="Loading villas">
            {[0, 1].map((item) => (
              <div key={item} className="fx-skeleton" style={{ height: 420, borderRadius: 28 }} />
            ))}
          </div>
        )}

        {error && (
          <div className="vl-state" role="alert">
            <p>{error}</p>
          </div>
        )}

        {!loading && villas.length > 0 && (
          <>
            {filters.length > 2 && (
              <div className="vl-filters" role="group" aria-label="Filter villas by status">
                {filters.map((key) => (
                  <button
                    type="button"
                    key={key}
                    className={`vl-chip ${filter === key ? "is-active" : ""}`}
                    onClick={() => setFilter(key)}
                    aria-pressed={filter === key}
                  >
                    {filterLabels[key]}
                    <i>{counts[key]}</i>
                  </button>
                ))}
              </div>
            )}

            <div className="vl-list">
              {visible.map((villa, index) => (
                <VillaCard
                  key={villa.id}
                  villa={villa}
                  index={index}
                  onOpen={(photo) => setLightbox({ villa, photo })}
                />
              ))}
            </div>
          </>
        )}

        {!loading && villas.length === 0 && !error && (
          <div className="vl-state">
            <p>No villas available yet.</p>
          </div>
        )}

        <div className="mt-[6vh] pt-[4vh] border-t border-[color:var(--line)] flex justify-center">
          <p className="text-center text-xs text-ink-dim/60 max-w-[65ch] leading-relaxed">{villaDisclaimer}</p>
        </div>
      </div>

      {lightbox && (
        <div
          className="vl-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${displayName(lightbox.villa.name)} photos`}
          onClick={() => setLightbox(null)}
        >
          <img
            key={lightbox.photo}
            src={lightbox.villa.photos[lightbox.photo]}
            alt={`${displayName(lightbox.villa.name)} — photo ${lightbox.photo + 1}`}
            onClick={(event) => event.stopPropagation()}
          />
          <button type="button" className="fx-round vl-lightbox-close" onClick={() => setLightbox(null)} aria-label="Close" autoFocus>
            <Icon name="close" />
          </button>
          {lightbox.villa.photos.length > 1 && (
            <div className="vl-lightbox-nav" onClick={(event) => event.stopPropagation()}>
              <button
                type="button"
                className="fx-round"
                aria-label="Previous photo"
                onClick={() =>
                  setLightbox({
                    ...lightbox,
                    photo: (lightbox.photo - 1 + lightbox.villa.photos.length) % lightbox.villa.photos.length,
                  })
                }
              >
                <Icon name="chevronLeft" />
              </button>
              <span>
                {lightbox.photo + 1} / {lightbox.villa.photos.length}
              </span>
              <button
                type="button"
                className="fx-round"
                aria-label="Next photo"
                onClick={() => setLightbox({ ...lightbox, photo: (lightbox.photo + 1) % lightbox.villa.photos.length })}
              >
                <Icon name="chevronRight" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
