"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useFrameSequence } from "@/lib/useFrameSequence";
import { useImageSequence } from "@/lib/useImageSequence";
import { scrollToTarget } from "@/lib/lenisStore";
import type { Chapter } from "@/data/chapters";
import ChapterCaption from "./ChapterCaption";

gsap.registerPlugin(ScrollTrigger);

type Window = { inStart: number; inEnd: number; outStart: number; outEnd: number };

function trapezoid(p: number, w: Window) {
  if (p <= w.inStart || p >= w.outEnd) return 0;
  if (p < w.inEnd) return (p - w.inStart) / Math.max(1e-6, w.inEnd - w.inStart);
  if (p < w.outStart) return 1;
  return 1 - (p - w.outStart) / Math.max(1e-6, w.outEnd - w.outStart);
}

function captionWindow(index: number, total: number, start: number, end: number): Window {
  const span = end - start;
  const isFirst = index === 0;
  const isLast = index === total - 1;
  if (isFirst) {
    // visible immediately at scroll 0 (see CinematicFilm's "clouds" chapter
    // note — a data-in of exactly 0 is invisible at the very top)
    return { inStart: -0.05, inEnd: start + span * 0.12, outStart: start + span * 0.78, outEnd: end - span * 0.04 };
  }
  if (isLast) {
    // persists once reached, carries the closing CTA
    return { inStart: start + span * 0.15, inEnd: start + span * 0.4, outStart: 1.5, outEnd: 1.6 };
  }
  return {
    inStart: start + span * 0.18,
    inEnd: start + span * 0.38,
    outStart: start + span * 0.78,
    outEnd: end - span * 0.04,
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

// shared "look through binoculars from the villa balcony" opening beat —
// twin circular lenses open up into the full view early in chapter 1. viewBox
// is 0..100 with preserveAspectRatio="slice", so these units scale to always
// cover the viewport regardless of aspect ratio.
const LENS_CX_START = 17; // half-distance between lens centers, in viewBox units
const LENS_CX_END = 0;
const LENS_R_START = 14;
const LENS_R_END = 90; // large enough to fully cover any aspect once "slice"-scaled

type Props = {
  /** matches public/frames/look-around/<slug>/{desktop,mobile}/ */
  slug: string;
  /** 2-3 chapters recommended — chapter 1 carries the binocular opening beat,
   *  the last chapter carries the closing "back to Look Around" CTA. */
  chapters: Chapter[];
  /** When given (e.g. the 3 photos uploaded in the admin panel), the film is built from
   *  these images instead of a pre-rendered frame sequence. */
  images?: string[];
  /** scroll track height in vh — defaults to chapters.length * 120, matching
   *  the homepage film's per-chapter pacing */
  trackVh?: number;
};

/** A multi-chapter GSAP scroll film for one "Look Around" location —
 *  structurally like the homepage's CinematicFilm, but a separate component
 *  so the homepage film is never touched by Look Around changes. */
export default function LocationFilm({ slug, chapters, images, trackVh }: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const captionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const lensLeftRef = useRef<SVGCircleElement | null>(null);
  const lensRightRef = useRef<SVGCircleElement | null>(null);
  const binocularUiRef = useRef<HTMLDivElement | null>(null);
  const [framesBasePath, setFramesBasePath] = useState<string | null>(null);
  const frameSeq = useFrameSequence(images?.length ? null : framesBasePath);
  const imageSeq = useImageSequence(images?.length ? images : null);
  const { ready, draw } = images?.length ? imageSeq : frameSeq;
  const [reducedMotion, setReducedMotion] = useState(false);
  const [checkedMotion, setCheckedMotion] = useState(false);

  const resolvedTrackVh = trackVh ?? chapters.length * 120;
  const binocularEnd = useMemo(() => Math.max(0.1, chapters[0].end * 0.6), [chapters]);

  const photoFilm = !!images?.length;
  const capWindows = useMemo(
    () =>
      new Map(
        chapters.map((c, i) => {
          const w = captionWindow(i, chapters.length, c.start, c.end);
          // Photo-built films: the opening caption waits until the lenses have opened, then
          // appears at full strength instead of half-faded over the lens edges.
          if (photoFilm && i === 0) {
            w.inStart = binocularEnd * 0.55;
            w.inEnd = binocularEnd * 0.95;
          }
          return [c.id, w] as const;
        })
      ),
    [chapters, photoFilm, binocularEnd]
  );

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setCheckedMotion(true);
    setFramesBasePath(
      window.matchMedia("(min-width: 768px)").matches
        ? `frames/look-around/${slug}/desktop`
        : `frames/look-around/${slug}/mobile`
    );
  }, [slug]);

  useEffect(() => {
    if (!checkedMotion || reducedMotion || !trackRef.current) return;
    const ctx = gsap.context(() => {
      const tick = (p: number) => {
        draw(canvasRef.current, p);
        for (const ch of chapters) {
          const el = captionRefs.current.get(ch.id);
          if (!el) continue;
          const w = capWindows.get(ch.id)!;
          const o = trapezoid(p, w);
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(1 - o) * 14}px)`;
          el.style.pointerEvents = o > 0.6 ? "auto" : "none";
        }
        if (scrollCueRef.current) {
          scrollCueRef.current.style.opacity = String(Math.max(0, 1 - p / 0.06));
        }
        const bt = Math.min(1, Math.max(0, p / binocularEnd));
        const cx = lerp(LENS_CX_START, LENS_CX_END, bt);
        const r = lerp(LENS_R_START, LENS_R_END, bt);
        if (lensLeftRef.current) {
          lensLeftRef.current.setAttribute("cx", String(50 - cx));
          lensLeftRef.current.setAttribute("r", String(r));
        }
        if (lensRightRef.current) {
          lensRightRef.current.setAttribute("cx", String(50 + cx));
          lensRightRef.current.setAttribute("r", String(r));
        }
        if (binocularUiRef.current) {
          binocularUiRef.current.style.opacity = String(1 - bt);
        }
      };

      const st = ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        onUpdate: (self) => tick(self.progress),
      });
      tick(st.progress);
      return () => st.kill();
    }, trackRef);
    return () => ctx.revert();
  }, [checkedMotion, reducedMotion, draw, capWindows, chapters, binocularEnd]);

  useEffect(() => {
    if (ready) draw(canvasRef.current, 0);
  }, [ready, draw]);

  const backToLookAround = () => scrollToTarget("#look-around-info", 0);

  if (checkedMotion && reducedMotion) {
    const first = chapters[0];
    return (
      <section aria-label={`${first.headline} — cinematic view`} className="relative bg-bg">
        <div className="section text-center py-[18vh]">
          <p className="kicker mb-6">{first.kicker}</p>
          <h1 className="text-[clamp(32px,6vw,72px)] max-w-[16ch] mx-auto">{first.headline}</h1>
        </div>
        {chapters.map((c) => (
          <div key={c.id} className="section text-center border-t border-[color:var(--line)]">
            {c.kicker && <p className="kicker mb-4">{c.kicker}</p>}
            <h2 className="text-[clamp(26px,3.6vw,46px)] max-w-[20ch] mx-auto">{c.headline}</h2>
            {c.body && <p className="lead mt-4 mx-auto">{c.body}</p>}
          </div>
        ))}
        <div className="text-center pb-[10vh]">
          <button onClick={backToLookAround} className="cta-ring solid">
            Back to Look Around
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={trackRef}
      id="location-film"
      aria-label={`${chapters[0].headline} — cinematic view`}
      className="relative bg-bg"
      style={{ height: `${resolvedTrackVh}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-bg">
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: ready ? 0 : 1,
            background:
              "radial-gradient(ellipse 90% 70% at 50% 38%, #1a2545 0%, #0a1227 45%, #070c1d 100%)",
          }}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full transition-opacity duration-700"
          style={{ opacity: ready ? 1 : 0 }}
        />
        <div className="vignette" />
        <div className="grain" />
        {/* readability scrim behind the captions on photo-built films */}
        {photoFilm && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[65vh]"
            style={{ background: "linear-gradient(to top, rgba(3,6,15,0.88) 0%, rgba(3,6,15,0.6) 40%, transparent 100%)" }}
          />
        )}

        {/* binocular-lens opening beat: two circular "lenses" that open into
            the full view early in chapter 1 — the villa-balcony viewpoint
            extending out toward the location. Shared across every Look
            Around location; the underlying footage just needs a clean
            balcony-to-landmark push-in (see LOOK_AROUND_PROMPTS.md). */}
        <svg
          className="absolute inset-0 h-full w-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            {/* SVG mask: white = overlay visible, black = cut away (reveals
                the canvas beneath). We want the opaque overlay EVERYWHERE
                except the two lens holes, so the base is white and the
                circles (the holes) are black. */}
            <mask id={`binocular-${slug}`}>
              <rect x="0" y="0" width="100" height="100" fill="white" />
              <circle ref={lensLeftRef} cx={50 - LENS_CX_START} cy="50" r={LENS_R_START} fill="black" />
              <circle ref={lensRightRef} cx={50 + LENS_CX_START} cy="50" r={LENS_R_START} fill="black" />
            </mask>
          </defs>
          <rect x="0" y="0" width="100" height="100" fill="#03060f" mask={`url(#binocular-${slug})`} />
        </svg>

        {/* thin lens-ring + crosshair detailing, fades out once the view opens */}
        <div ref={binocularUiRef} className="absolute inset-0 pointer-events-none z-10">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
            {[50 - LENS_CX_START, 50 + LENS_CX_START].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy={50} r={LENS_R_START} fill="none" stroke="rgba(243,239,231,0.35)" strokeWidth="0.3" />
                <line x1={cx} y1={50 - LENS_R_START * 0.5} x2={cx} y2={50 - LENS_R_START * 0.8} stroke="rgba(243,239,231,0.5)" strokeWidth="0.25" />
                <line x1={cx} y1={50 + LENS_R_START * 0.5} x2={cx} y2={50 + LENS_R_START * 0.8} stroke="rgba(243,239,231,0.5)" strokeWidth="0.25" />
                <line x1={cx - LENS_R_START * 0.5} y1={50} x2={cx - LENS_R_START * 0.8} y2={50} stroke="rgba(243,239,231,0.5)" strokeWidth="0.25" />
                <line x1={cx + LENS_R_START * 0.5} y1={50} x2={cx + LENS_R_START * 0.8} y2={50} stroke="rgba(243,239,231,0.5)" strokeWidth="0.25" />
              </g>
            ))}
          </svg>
          <p className="absolute bottom-[12vh] inset-x-0 text-center text-[10px] tracking-[0.3em] uppercase text-ink-dim">
            From the villa balcony
          </p>
        </div>

        {chapters.map((c, i) => (
          <ChapterCaption
            key={c.id}
            ref={(el) => {
              if (el) captionRefs.current.set(c.id, el);
              else captionRefs.current.delete(c.id);
            }}
            kicker={c.kicker}
            headline={c.headline}
            body={c.body || undefined}
            as={i === 0 ? "h1" : "h2"}
            legible={photoFilm}
            cta={i === chapters.length - 1 ? { label: "Back to Look Around", onClick: backToLookAround } : undefined}
          />
        ))}

        <div
          ref={scrollCueRef}
          className="pointer-events-none absolute bottom-[6vh] left-1/2 z-20 -translate-x-1/2 text-center"
        >
          <div className="mx-auto h-9 w-[1px] bg-[color:var(--ink-dim)] opacity-60" />
          <p className="mt-3 text-[10px] tracking-[0.3em] uppercase text-ink-dim">Scroll</p>
        </div>
      </div>
    </section>
  );
}
