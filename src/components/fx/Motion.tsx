"use client";

import { useEffect, useState, type CSSProperties, type ReactNode, useRef } from "react";
import { useInView, usePrefersReducedMotion } from "@/lib/useInView";

/** Reveals a line word by word as it scrolls into view; screen readers get the plain sentence. */
export function SplitText({
  text,
  delay = 0,
  className = "",
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.2);
  const words = text.split(" ").filter(Boolean);

  return (
    <span
      ref={ref}
      className={`fx-split ${inView ? "in" : ""} ${className}`}
      style={{ "--fx-delay": `${delay}ms` } as CSSProperties}
    >
      <span className="fx-sr">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="fx-word">
              <span style={{ "--i": i } as CSSProperties}>{word}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Fades, rises and un-blurs its content once it scrolls into view. */
export function Rise({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>(0.1);

  return (
    <div
      ref={ref}
      className={`fx-rise ${inView ? "in" : ""} ${className}`}
      style={{ "--fx-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/** Counts up to `value` the first time it is seen. */
export function CountUp({ value, pad = 0 }: { value: number; pad?: number }) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  const latest = useRef(0);
  latest.current = shown;

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setShown(value);
      return;
    }
    // Count from the number on screen, so a changed value glides instead of restarting at zero.
    const from = latest.current;
    if (from === value) return;
    let frame = 0;
    const started = performance.now();
    const duration = from === 0 ? 1100 : 450;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      setShown(Math.round(from + (value - from) * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value]);

  return <span ref={ref}>{String(shown).padStart(pad, "0")}</span>;
}
