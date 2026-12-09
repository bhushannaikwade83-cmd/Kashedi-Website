"use client";

import { useEffect, useState } from "react";
import { amenityDisclaimer } from "@/data/amenities";
import { Icon, amenityIcon } from "@/components/fx/Icon";
import { Rise, SplitText } from "@/components/fx/Motion";
import { usePrefersReducedMotion } from "@/lib/useInView";
import { resetPointer, trackPointer } from "@/lib/pointerFx";
import "@/components/fx/showcase.css";

interface AmenityTag {
  id: string;
  label: string;
}

interface AmenityPhoto {
  id: number;
  title: string;
  photo_url: string;
  description: string;
  amenities: AmenityTag[];
}

const SLIDE_MS = 6500;

/** A photo saved without a title is named after what it shows. */
function titleOf(photo: AmenityPhoto): string {
  if (photo.title && photo.title.trim()) return photo.title.trim();
  const tags = photo.amenities ?? [];
  if (tags.some((tag) => tag.label.toLowerCase().includes("clubhouse"))) return "The Grand Clubhouse";
  return tags[0]?.label ?? "Signature Amenity";
}

function proxyUrl(photo: AmenityPhoto): string {
  const filename = photo.photo_url.split("/").pop() || "";
  return `/api/amenity-image/${filename}`;
}

export default function AmenitiesSection() {
  const [amenities, setAmenities] = useState<AmenityPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimationPaused, setIsAnimationPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const fetchAmenities = async () => {
      try {
        const response = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/amenity-photos-api.php", {
          cache: "no-store",
        });

        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setAmenities(data);
            setCurrentIndex(0);
          }
        }
      } catch (err) {
        console.error("Failed to fetch amenity photos:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAmenities();
  }, []);

  const autoPlaying = amenities.length > 1 && !isAnimationPaused && !reducedMotion;

  // Auto-rotate amenities every 6.5 seconds
  useEffect(() => {
    if (!autoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % amenities.length);
    }, SLIDE_MS);

    return () => clearInterval(interval);
  }, [amenities.length, autoPlaying, currentIndex]);

  const currentAmenity = amenities.length > 0 ? amenities[currentIndex] : null;
  const features = currentAmenity?.amenities ?? [];

  const show = (index: number) => {
    setCurrentIndex((index + amenities.length) % amenities.length);
    setIsAnimationPaused(true);
  };

  return (
    <section id="amenities" className="section border-t border-[color:var(--line)]">
      <div className="am-wrap">
        <div className="am-head">
          <div>
            <Rise>
              <p className="kicker">The heart of the community</p>
            </Rise>
            <h2>
              <SplitText text="Held lightly against" />
              <br />
              <em>
                <SplitText text="the landscape." delay={220} />
              </em>
            </h2>
          </div>
          <Rise delay={250}>
            <p className="am-intro">
              More than a checklist of facilities — spaces with a purpose, designed around the rhythm of your
              day and the people you share it with.
            </p>
          </Rise>
        </div>

        {loading ? (
          <div className="am-stage" aria-busy="true" aria-label="Loading amenities">
            <div className="fx-skeleton" style={{ aspectRatio: "4 / 5", maxHeight: 720 }} />
            <div>
              <div className="fx-skeleton" style={{ height: 64, width: "70%" }} />
              <div className="fx-skeleton" style={{ height: 110, marginTop: 24 }} />
              <div className="am-features" style={{ marginTop: 32 }}>
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="fx-skeleton" style={{ height: 80 }} />
                ))}
              </div>
            </div>
          </div>
        ) : currentAmenity ? (
          <>
            <div className="am-stage">
              <Rise>
                <div
                  className="am-photo fx-tilt fx-glow"
                  onPointerMove={trackPointer}
                  onPointerLeave={resetPointer}
                >
                  <img key={currentAmenity.id} src={proxyUrl(currentAmenity)} alt={titleOf(currentAmenity)} />
                  <div className="am-photo-wash" />
                  <div className="am-photo-frame" />
                  <div className="am-topline">
                    <span>3S Landkraft LLP</span>
                    <span>Indicative view</span>
                  </div>
                  <div className="am-caption">
                    <span className="am-caption-number">{String(currentIndex + 1).padStart(2, "0")}</span>
                    <div>
                      <small>A destination in itself</small>
                      <strong>{titleOf(currentAmenity)}</strong>
                    </div>
                  </div>
                  {amenities.length > 1 && !reducedMotion && (
                    <div className={`am-progress ${isAnimationPaused ? "is-paused" : ""}`}>
                      <span key={currentAmenity.id} />
                    </div>
                  )}
                </div>
              </Rise>

              <Rise delay={160}>
                <div className="am-details" aria-live="polite">
                  <p className="am-count">
                    <b>{String(currentIndex + 1).padStart(2, "0")}</b>
                    <span>
                      / {String(amenities.length).padStart(2, "0")} · {String(features.length).padStart(2, "0")}{" "}
                      {features.length === 1 ? "feature" : "features"}
                    </span>
                  </p>
                  <h3 key={`title-${currentAmenity.id}`}>
                    <SplitText text={titleOf(currentAmenity)} />
                  </h3>
                  {currentAmenity.description?.trim() && (
                    <p className="am-desc" key={`desc-${currentAmenity.id}`}>
                      {currentAmenity.description.trim()}
                    </p>
                  )}

                  <div className="am-features" key={`features-${currentAmenity.id}`} aria-label="Amenity features">
                    {features.map((feature, index) => (
                      <div
                        key={feature.id}
                        className="am-feature fx-glow"
                        style={{ "--i": index } as React.CSSProperties}
                        onPointerMove={trackPointer}
                      >
                        <span className="am-feature-icon">
                          <Icon name={amenityIcon(feature.label)} size={20} />
                        </span>
                        <span className="am-feature-text">
                          <small>{String(index + 1).padStart(2, "0")}</small>
                          <span>{feature.label}</span>
                        </span>
                      </div>
                    ))}
                  </div>

                  {amenities.length > 1 && (
                    <div className="am-controls">
                      <button type="button" className="fx-round" onClick={() => show(currentIndex - 1)} aria-label="Previous amenity">
                        <Icon name="arrowLeft" />
                      </button>
                      <button type="button" className="fx-round" onClick={() => show(currentIndex + 1)} aria-label="Next amenity">
                        <Icon name="arrowRight" />
                      </button>
                      <div className="am-dots">
                        {amenities.map((amenity, idx) => (
                          <button
                            type="button"
                            key={amenity.id}
                            className={idx === currentIndex ? "is-active" : ""}
                            onClick={() => show(idx)}
                            aria-label={`Show ${titleOf(amenity)}`}
                            aria-current={idx === currentIndex ? "true" : undefined}
                          />
                        ))}
                      </div>
                      {!reducedMotion && (
                        <button
                          type="button"
                          className="am-toggle"
                          onClick={() => setIsAnimationPaused(!isAnimationPaused)}
                          aria-label={isAnimationPaused ? "Resume slideshow" : "Pause slideshow"}
                        >
                          <Icon name={isAnimationPaused ? "play" : "pause"} size={14} />
                          {isAnimationPaused ? "Play" : "Pause"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </Rise>
            </div>

            {amenities.length > 1 && (
              <div className="am-rail" aria-label="All amenity photos">
                {amenities.map((amenity, idx) => (
                  <Rise key={amenity.id} delay={idx * 90}>
                    <button
                      type="button"
                      className={`am-thumb ${idx === currentIndex ? "is-active" : ""}`}
                      onClick={() => show(idx)}
                      aria-pressed={idx === currentIndex}
                      style={{ width: "100%" }}
                    >
                      <span className="am-thumb-media">
                        <img src={proxyUrl(amenity)} alt="" loading="lazy" />
                      </span>
                      <span className="am-thumb-body">
                        <strong>{titleOf(amenity)}</strong>
                        <span>
                          {String(amenity.amenities?.length ?? 0).padStart(2, "0")} features
                        </span>
                      </span>
                    </button>
                  </Rise>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="vl-state">
            <p>Amenity photos will appear here soon.</p>
          </div>
        )}

        <div className="mt-16 pt-8 border-t border-[color:var(--line)] flex justify-center">
          <p className="text-center text-xs text-ink-dim/60 max-w-[65ch] leading-relaxed">{amenityDisclaimer}</p>
        </div>
      </div>
    </section>
  );
}
