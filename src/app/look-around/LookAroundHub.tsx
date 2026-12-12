"use client";

import Image from "next/image";
import Link from "next/link";
import { lookAroundLocations } from "@/data/lookAround";

// Vantage points that have a scroll-driven binocular film page.
const FILM_SLUGS = new Set(lookAroundLocations.map((l) => l.slug));
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useSiteContent } from "@/lib/siteContent";
import "./look-around.css";

export type LookAroundCard = {
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  stillImage: string;
  chapters: number;
  /** the 3 photos (from the admin panel) that build this place's scroll film */
  viewImages?: string[];
};

const ROTATE_MS = 6500;
const two = (n: number) => String(n).padStart(2, "0");

/* ---------- small helpers ---------- */

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Fades and lifts its content the first time it scrolls into view. */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`la-reveal ${shown ? "in" : ""} ${className}`}
      style={{ "--la-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** Heading that rises word by word; screen readers get the plain sentence. */
function Words({ text }: { text: string }) {
  const words = text.split(" ").filter(Boolean);
  return (
    <>
      <span className="la-sr">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="la-word">
              <span style={{ "--i": i } as CSSProperties}>{word}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4 12h16M14 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Lets a card lean toward the pointer and carries the "View" badge with it. */
function movePointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch") return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
  el.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
  el.style.setProperty("--rx", `${(0.5 - y) * 4}deg`);
}

function leavePointer(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}

/* ---------- hub page ---------- */

/** Lays what the admin panel saved over a location's built-in text and picture. */
function useEdited(list: LookAroundCard[]): LookAroundCard[] {
  const saved = useSiteContent().lookAround.locations;
  return list.map((loc) => {
    const edit = saved.find((s) => s.slug === loc.slug);
    return edit
      ? { ...loc, name: edit.name, kicker: edit.kicker, tagline: edit.tagline, stillImage: edit.stillImage }
      : loc;
  });
}

/** Uploaded photos are stored as data and cannot go through the image optimiser. */
const raw = (src: string) => src.startsWith("data:");

export function LookAroundHub({ locations: builtIn }: { locations: LookAroundCard[] }) {
  const text = useSiteContent().lookAround;
  const locations = useEdited(builtIn);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLocation, setModalLocation] = useState<LookAroundCard | null>(null);
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const current = locations[active] ?? locations[0];

  const openModal = (loc: LookAroundCard) => {
    setModalLocation(loc);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  // Move on to the next vantage point by itself.
  useEffect(() => {
    if (paused || reduced || locations.length < 2) return;
    const timer = window.setTimeout(
      () => setActive((i) => (i + 1) % locations.length),
      ROTATE_MS
    );
    return () => window.clearTimeout(timer);
  }, [active, paused, reduced, locations.length]);

  // The binocular lens: follows the pointer, drifts slowly on its own otherwise.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const narrow = () => window.innerWidth < 760;
    const home = () => (narrow() ? { x: 0.5, y: 0.3 } : { x: 0.7, y: 0.42 });
    let pos = home();
    let target = home();
    let hovering = false;
    let visible = true;
    let frame = 0;

    const paint = () => {
      hero.style.setProperty("--lx", `${(pos.x * 100).toFixed(2)}%`);
      hero.style.setProperty("--ly", `${(pos.y * 100).toFixed(2)}%`);
    };
    paint();
    if (reduced) return;

    const tick = (now: number) => {
      if (!hovering) {
        const base = home();
        target = {
          x: base.x + Math.sin(now / 3400) * 0.07,
          y: base.y + Math.cos(now / 4300) * 0.05,
        };
      }
      pos = { x: pos.x + (target.x - pos.x) * 0.08, y: pos.y + (target.y - pos.y) * 0.08 };
      paint();
      if (visible) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = hero.getBoundingClientRect();
      hovering = true;
      target = {
        x: (event.clientX - box.left) / box.width,
        y: (event.clientY - box.top) / box.height,
      };
    };
    const onLeave = () => {
      hovering = false;
    };

    const observer = new IntersectionObserver(([entry]) => {
      const next = Boolean(entry?.isIntersecting);
      if (next && !visible) frame = requestAnimationFrame(tick);
      visible = next;
    });
    observer.observe(hero);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  if (!current) return null;
  const [featured, ...rest] = locations;

  return (
    <div className="la">
      {/* ---------- hero ---------- */}
      <section id="look-around-info" className={`la-hero ${active === 0 ? "is-telescope" : "is-photo-only"}`} ref={heroRef}>
        {active === 0 ? (
          // Telescope view for location 1 only
          <div className="la-hero-stage" aria-hidden="true">
            {locations.map((loc, i) => (
              <div key={loc.slug} className={`la-slide ${i === active ? "is-active" : ""}`}>
                {loc.stillImage && (
                  <>
                    <div className="la-soft">
                      <Image src={loc.stillImage} alt="" fill sizes="100vw" priority={i === 0} unoptimized={raw(loc.stillImage)} className="la-img" />
                    </div>
                    <div className="la-sharp">
                      <Image src={loc.stillImage} alt="" fill sizes="100vw" priority={i === 0} unoptimized={raw(loc.stillImage)} className="la-img" />
                    </div>
                  </>
                )}
              </div>
            ))}
            <div className="la-hero-wash" />
            <div className="la-lens">
              <span className="la-lens-tick la-lens-tick-x" />
              <span className="la-lens-tick la-lens-tick-y" />
              <span className="la-lens-label">{two(active + 1)}</span>
            </div>
          </div>
        ) : (
          // Simple photo display for locations 2+
          <div className="la-hero-stage" aria-hidden="true">
            {current.stillImage && (
              <div className="la-slide is-active">
                <Image src={current.stillImage} alt={current.name} fill sizes="100vw" priority={false} unoptimized={raw(current.stillImage)} className="la-img" />
              </div>
            )}
            <div className="la-hero-wash" />
          </div>
        )}

        <div className="la-hero-inner">
          <p className="la-kicker la-in" style={{ "--la-delay": "100ms" } as CSSProperties}>
            <span className="la-kicker-line" />
            Look Around
          </p>
          <h1 className="la-title">
            <Words key={text.heading} text={text.heading} />
          </h1>
          <p className="la-lead la-in" style={{ "--la-delay": "700ms" } as CSSProperties}>
            {text.intro}
          </p>

          <div className="la-now la-in" style={{ "--la-delay": "900ms" } as CSSProperties}>
            <div className="la-now-text" key={current.slug}>
              <span className="la-now-kicker">{current.kicker}</span>
              <span className="la-now-name">{current.name}</span>
            </div>
            <Link href={`/look-around/${current.slug}`} className="la-btn">
              <span>Begin the view</span>
              <Arrow />
            </Link>
            <a href="#vantage-points" className="la-link">
              All {locations.length} vantage points
            </a>
          </div>
        </div>

        <div
          className="la-tabs la-in"
          style={{ "--la-delay": "1100ms" } as CSSProperties}
          role="group"
          aria-label="Vantage points"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {locations.map((loc, i) => (
            <button
              key={loc.slug}
              type="button"
              className={`la-tab ${i === active ? "is-active" : ""}`}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <span className="la-tab-bar">
                {i === active ? (
                  <span
                    key={`${active}-${paused}`}
                    className={`la-tab-fill ${paused || reduced ? "is-held" : ""}`}
                    style={{ animationDuration: `${ROTATE_MS}ms` }}
                  />
                ) : null}
              </span>
              <span className="la-tab-num">{two(i + 1)}</span>
              <span className="la-tab-name">{loc.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ---------- moving name strip ---------- */}
      <div className="la-marquee" aria-hidden="true">
        <div className="la-marquee-track">
          {[0, 1].map((copy) => (
            <div className="la-marquee-set" key={copy}>
              {locations.map((loc) => (
                <span key={`${copy}-${loc.slug}`}>
                  {loc.name}
                  <i />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- vantage points ---------- */}
      <section id="vantage-points" className="la-points">
        <Reveal className="la-points-head">
          <p className="la-kicker">
            <span className="la-kicker-line" />
            Vantage points
          </p>
          <h2 className="la-h2">
            {two(locations.length)} views, <em>one landscape.</em>
          </h2>
        </Reveal>

        <div className="la-grid">
          {locations.map((loc, i) => (
            <Reveal key={loc.slug} className="la-cell" delay={i * 110}>
              <LocationCard loc={loc} number={i + 1} onCardClick={openModal} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Modal */}
      {modalOpen && modalLocation && (
        <div className="la-modal-overlay" data-lenis-prevent onClick={closeModal}>
          <div className="la-modal" onClick={(e) => e.stopPropagation()}>
            <button className="la-modal-close" onClick={closeModal} aria-label="Close">
              ✕
            </button>
            {modalLocation.stillImage && (
              <div className="la-modal-image">
                <Image
                  src={modalLocation.stillImage}
                  alt={modalLocation.name}
                  fill
                  unoptimized={raw(modalLocation.stillImage)}
                  className="la-img"
                  sizes="90vw"
                />
              </div>
            )}
            <div className="la-modal-content">
              {modalLocation.kicker && <p className="la-modal-kicker">{modalLocation.kicker}</p>}
              <h2 className="la-modal-title">{modalLocation.name}</h2>
              {modalLocation.tagline && <p className="la-modal-tagline">{modalLocation.tagline}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LocationCard({
  loc,
  number,
  wide = false,
  onCardClick,
}: {
  loc: LookAroundCard;
  number: number;
  wide?: boolean;
  onCardClick?: (loc: LookAroundCard) => void;
}) {
  const hasFilm = FILM_SLUGS.has(loc.slug) || (loc.viewImages?.length ?? 0) >= 3;
  const content = (
    <>
      <div className="la-card-media">
        {loc.stillImage && (
          <Image
            src={loc.stillImage}
            alt={loc.name}
            fill
            unoptimized={raw(loc.stillImage)}
            className="la-img"
            sizes={wide ? "(max-width: 900px) 100vw, 60vw" : "(max-width: 900px) 100vw, 33vw"}
          />
        )}
        <span className="la-card-wash" />
        <span className="la-card-num">{two(number)}</span>
      </div>
      <div className="la-card-body">
        <p className="la-card-kicker">{loc.kicker}</p>
        <h3 className="la-card-name">{loc.name}</h3>
        <p className="la-card-text">{loc.tagline}</p>
        <div className="la-card-foot">
          {(number === 1 || hasFilm) && (
            <span className="la-card-go">
              Begin the view <Arrow />
            </span>
          )}
        </div>
      </div>
      <span className="la-card-glow" aria-hidden="true" />
    </>
  );

  // Cards open the scroll-driven binocular view; locations without a film fall back to a preview.
  if (hasFilm) {
    return (
      <Link
        href={`/look-around/${loc.slug}`}
        className={`la-card ${wide ? "la-card-wide" : ""}`}
        style={{ display: "block", textAlign: "inherit", textDecoration: "none", color: "inherit" }}
        onPointerMove={movePointer}
        onPointerLeave={leavePointer}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      onClick={() => onCardClick?.(loc)}
      className={`la-card ${wide ? "la-card-wide" : ""}`}
      onPointerMove={movePointer}
      onPointerLeave={leavePointer}
      type="button"
    >
      {content}
    </button>
  );
}

/* ---------- closing section of a single vantage point page ---------- */

export function LookAroundOutro({
  number,
  total,
  name,
  kicker,
  description,
  stillImage,
  others: builtInOthers,
  slug,
}: {
  number: number;
  total: number;
  name: string;
  kicker: string;
  description: string;
  stillImage: string;
  others: LookAroundCard[];
  slug: string;
}) {
  const edit = useSiteContent().lookAround.locations.find((s) => s.slug === slug);
  const others = useEdited(builtInOthers);
  if (edit) {
    name = edit.name;
    kicker = edit.kicker;
    description = edit.description;
    stillImage = edit.stillImage;
  }
  return (
    <section id="look-around-info" className="la la-outro">
      <div className="la-outro-top">
        <Reveal className="la-outro-media">
          <div className="la-outro-frame">
            {stillImage && <Image src={stillImage} alt={name} fill unoptimized={raw(stillImage)} className="la-img" sizes="(max-width: 900px) 100vw, 45vw" />}
            <span className="la-card-wash" />
          </div>
          <span className="la-outro-count">
            {two(number)} <i>/ {two(total)}</i>
          </span>
        </Reveal>

        <Reveal className="la-outro-copy" delay={140}>
          <p className="la-kicker">
            <span className="la-kicker-line" />
            {kicker}
          </p>
          <h2 className="la-h2">{name}</h2>
          <p className="la-lead">{description}</p>
          <Link href="/look-around" className="la-btn la-btn-back">
            <span className="la-flip">
              <Arrow />
            </span>
            <span>Back to Look Around</span>
          </Link>
        </Reveal>
      </div>

      {others.length > 0 ? (
        <div className="la-more">
          <Reveal>
            <p className="la-kicker">
              <span className="la-kicker-line" />
              Keep looking around
            </p>
          </Reveal>
          <div className="la-more-grid">
            {others.map((loc, i) => (
              <Reveal key={loc.slug} className="la-cell" delay={i * 110}>
                <LocationCard loc={loc} number={i + 1 >= number ? i + 2 : i + 1} onCardClick={() => window.location.href = `/look-around/${loc.slug}`} />
              </Reveal>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
