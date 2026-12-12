"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const FADE = 0.07; // cross-dissolve half-width, as a fraction of total scroll progress
const ZOOM = 0.24; // total push-in per image

/**
 * Builds a "scroll film" from a few still images (typically 3): the camera pushes slowly
 * into each image while the next one dissolves in, so scrolling feels like travelling
 * toward the location. Same shape as useFrameSequence ({ ready, draw }) so LocationFilm
 * can use either source.
 */
export function useImageSequence(urls: string[] | null) {
  const imgs = useRef<HTMLImageElement[]>([]);
  const [ready, setReady] = useState(false);
  const key = urls ? urls.join("|") : "";

  useEffect(() => {
    setReady(false);
    imgs.current = [];
    if (!urls || urls.length === 0) return;
    let alive = true;
    Promise.all(
      urls.map(
        (url) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.decoding = "async";
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error("image failed: " + url));
            img.src = url;
          })
      )
    )
      .then((loaded) => {
        if (!alive) return;
        imgs.current = loaded;
        setReady(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const draw = useCallback((canvas: HTMLCanvasElement | null, progress: number) => {
    const list = imgs.current;
    if (!canvas || list.length === 0) return;
    const p = Math.min(1, Math.max(0, progress));
    const n = list.length;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(canvas.clientWidth * dpr);
    const ch = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);

    for (let i = 0; i < n; i++) {
      const start = i / n;
      const end = (i + 1) / n;
      // opacity: fades in just before its segment, stays until just after it ends
      let alpha = 1;
      if (i > 0 && p < start) alpha = Math.max(0, 1 - (start - p) / FADE);
      if (i < n - 1 && p > end) alpha = Math.min(alpha, Math.max(0, 1 - (p - end) / FADE));
      if (alpha <= 0.001) continue;

      // push-in across this image's whole visible span
      const t = Math.min(1, Math.max(0, (p - (start - FADE)) / (end - start + FADE * 2)));
      const zoom = 1 + ZOOM * t;
      const img = list[i];
      const s = Math.max(cw / img.width, ch / img.height) * zoom;
      const w = img.width * s;
      const h = img.height * s;
      // gentle drift so each image feels like a different approach, not just a zoom
      const dir = i % 2 === 0 ? 1 : -1;
      const driftX = dir * (t - 0.5) * cw * 0.03;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (cw - w) / 2 + driftX, (ch - h) / 2, w, h);
    }
    ctx.globalAlpha = 1;
  }, []);

  return { ready, draw };
}
