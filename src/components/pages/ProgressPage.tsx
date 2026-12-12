"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CountUp, Rise } from "@/components/fx/Motion";
import { Icon } from "@/components/fx/Icon";
import { resetPointer, trackPointer } from "@/lib/pointerFx";
import { PageHero } from "./PageHero";

interface ProgressStep {
  id: string;
  title: string;
  date: string;
  note: string;
  percent: number;
  photos: string[];
  videos: string[];
}

type StepState = "done" | "current" | "upcoming";

const stateLabel: Record<StepState, string> = {
  done: "Completed",
  current: "In progress",
  upcoming: "Upcoming",
};

const two = (n: number) => String(n).padStart(2, "0");

function getStepState(percent: number): StepState {
  if (percent >= 100) return "done";
  if (percent > 0) return "current";
  return "upcoming";
}

function clampPercent(n: number): number {
  return Math.max(0, Math.min(100, n));
}

function formatStepDate(date?: string): string {
  if (!date) return "TBD";
  try {
    return new Date(date).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  } catch {
    return date;
  }
}

export default function ProgressPage() {
  const [steps, setSteps] = useState<ProgressStep[]>([]);
  const [settings, setSettings] = useState({ heading: "Construction Progress", intro: "" });
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<{ photos: string[]; index: number } | null>(null);
  const [ringOn, setRingOn] = useState(false);

  const lineRef = useRef<HTMLDivElement | null>(null);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [stepsRes, settingsRes] = await Promise.all([
          fetch("/api/progress?action=list"),
          fetch("/api/progress?action=settings"),
        ]);

        if (!stepsRes.ok || !settingsRes.ok) {
          console.error("API error - Database tables may not be created yet");
          setLoading(false);
          return;
        }

        const stepsData = await stepsRes.json();
        const settingsData = await settingsRes.json();

        if (stepsData.success) {
          setSteps(stepsData.data);
        }

        if (settingsData.success) {
          setSettings(settingsData.data);
        }
      } catch (err) {
        console.error("Failed to fetch progress data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setRingOn(true), 200);
    return () => window.clearTimeout(timer);
  }, []);

  // The gold line fills as the visitor scrolls down the timeline.
  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const passed = (window.innerHeight * 0.6 - box.top) / Math.max(1, box.height);
      el.style.setProperty("--fill", `${Math.min(100, Math.max(0, passed * 100)).toFixed(1)}%`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [steps.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // keep the page still behind the open photo
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const move = (by: number) =>
    setOpen((o) => (o ? { ...o, index: (o.index + by + o.photos.length) % Math.max(1, o.photos.length) } : o));

  const overall = steps.length > 0 ? Math.round(steps.reduce((sum, s) => sum + s.percent, 0) / steps.length) : 0;
  const doneCount = steps.filter((s) => getStepState(s.percent) === "done").length;

  if (loading) {
    return <div className="pg" style={{ padding: "60px 20px", textAlign: "center" }}>Loading progress...</div>;
  }

  return (
    <div className="pg">
      <PageHero
        kicker="3S Landkraft LLP"
        title={settings.heading}
        lead={settings.intro}
        image="/img/clouds.jpg"
        aside={
          steps.length > 0 ? (
            <div
              className="pg-ring"
              role="img"
              aria-label={`${overall}% of the project is complete`}
              style={{ "--p-num": overall } as CSSProperties}
            >
              <svg viewBox="0 0 36 36" aria-hidden="true">
                <defs>
                  <linearGradient id="pg-ring-gold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#b8905a" />
                    <stop offset="1" stopColor="#f0dcb8" />
                  </linearGradient>
                </defs>
                <circle className="pg-ring-track" cx="18" cy="18" r="15.915" />
                <circle
                  className="pg-ring-fill"
                  cx="18"
                  cy="18"
                  r="15.915"
                  pathLength={100}
                  style={{ strokeDashoffset: ringOn ? 100 - overall : 100 }}
                />
              </svg>
              <div className="pg-ring-text">
                <b>
                  <CountUp value={overall} />
                  <small>%</small>
                </b>
                <span>
                  {doneCount} of {steps.length} stages done
                </span>
              </div>
            </div>
          ) : null
        }
      />

      <section className="pg-wrap">
        {steps.length === 0 ? (
          <p className="pg-empty">No milestones have been published yet.</p>
        ) : (
          <>
            <Rise>
              <nav className="pg-stages" aria-label="Project stages">
                {steps.map((step, i) => (
                  <a
                    key={step.id}
                    href={`#stage-${step.id}`}
                    className="pg-stage"
                    data-state={getStepState(step.percent)}
                    style={{
                      "--p": `${clampPercent(step.percent)}%`,
                      "--i": i,
                    } as CSSProperties}
                  >
                    <i />
                    <small>{two(i + 1)}</small>
                    <b>{step.title}</b>
                  </a>
                ))}
              </nav>
            </Rise>

            <div className="pg-line" ref={lineRef}>
              <div className="pg-line-rail" aria-hidden="true">
                <span />
              </div>
              {steps.map((step, i) => {
                const state = getStepState(step.percent);
                const percent = clampPercent(step.percent);
                return (
                  <article key={step.id} id={`stage-${step.id}`} className="pg-step" data-state={state}>
                    <span className="pg-step-dot" aria-hidden="true">
                      {state === "done" ? <Icon name="check" size={18} /> : two(i + 1)}
                    </span>
                    <Rise className="pg-step-side">
                      <span className="pg-step-ghost" aria-hidden="true">
                        {two(i + 1)}
                      </span>
                      <time className="pg-step-date" dateTime={step.date || undefined}>
                        {formatStepDate(step.date)}
                      </time>
                    </Rise>
                    <Rise className="pg-step-main" delay={120}>
                      <div className="pg-card pg-step-card" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
                        <span className="pg-state" data-state={state}>
                          {stateLabel[state]}
                        </span>
                        <h3>{step.title}</h3>
                        {step.note ? <p>{step.note}</p> : null}
                        <div className="pg-meter">
                          <span>
                            <i style={{ "--p": `${percent}%` } as CSSProperties} />
                          </span>
                          {percent}% done
                        </div>
                        {step.photos.length > 0 ? (
                          <div className="pg-photos">
                            {step.photos.map((photo, p) => (
                              <button
                                key={p}
                                type="button"
                                aria-label={`Open photo ${p + 1} of ${step.title}`}
                                onClick={() => setOpen({ photos: step.photos, index: p })}
                              >
                                <img src={photo} alt={`${step.title} — photo ${p + 1}`} loading="lazy" />
                              </button>
                            ))}
                          </div>
                        ) : null}
                        {step.videos.length > 0 ? (
                          <div className="pg-videos">
                            {step.videos.map((video, v) => (
                              <a key={v} href={video} target="_blank" rel="noopener noreferrer" className="pg-video">
                                <Icon name="play" size={20} />
                                Video {v + 1}
                              </a>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </Rise>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Lightbox */}
      {open ? (
        <div className="pg-lightbox" onClick={() => setOpen(null)}>
          <button className="pg-lightbox-close" aria-label="Close">
            <Icon name="close" size={24} />
          </button>
          <div className="pg-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={open.photos[open.index]} alt="" />
            {open.photos.length > 1 && (
              <>
                <button className="pg-lightbox-prev" aria-label="Previous" onClick={() => move(-1)}>
                  <Icon name="chevronLeft" size={24} />
                </button>
                <button className="pg-lightbox-next" aria-label="Next" onClick={() => move(1)}>
                  <Icon name="chevronRight" size={24} />
                </button>
                <div className="pg-lightbox-counter">
                  {open.index + 1} / {open.photos.length}
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
