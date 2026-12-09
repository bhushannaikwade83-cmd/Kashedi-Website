"use client";

// Editable website content for the Progress, About, Contact and Look Around pages.
//
// The admin panel saves it in this browser (localStorage). To make the changes
// visible to every visitor, replace `readSaved` / `writeSaved` below with calls
// to your own server — nothing else in the site needs to change.

import { useEffect, useState } from "react";
import { directorData } from "@/data/directors";
import { lookAroundLocations } from "@/data/lookAround";
import { projectData } from "@/data/project";

export type ProgressStep = {
  id: string;
  title: string;
  /** yyyy-mm-dd, or empty while the date is not known */
  date: string;
  note: string;
  /** 0 = not started, 1–99 = in progress, 100 = done */
  percent: number;
  photos: string[];
};

export type Person = { id: string; name: string; role: string; bio: string; photo: string };

export type LookAroundText = {
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  description: string;
  stillImage: string;
};

export type SiteContent = {
  progress: { heading: string; intro: string; steps: ProgressStep[] };
  about: {
    heading: string;
    intro: string;
    blocks: Array<{ kicker: string; title: string; text: string }>;
    people: Person[];
  };
  contact: {
    heading: string;
    intro: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    hours: string;
  };
  lookAround: { heading: string; intro: string; locations: LookAroundText[] };
};

export const defaultContent: SiteContent = {
  progress: {
    heading: "Project Progress",
    intro:
      "Construction photography, site video and development milestones will be published here as they happen.",
    steps: [
      { id: "land", title: "Land acquisition", date: "", note: "", percent: 100, photos: [] },
      { id: "pooja", title: "Bhoomi Pooja", date: "", note: "", percent: 100, photos: [] },
      { id: "site-work", title: "Site development work", date: "", note: "", percent: 0, photos: [] },
    ],
  },
  about: {
    heading: "About 3S Landkraft LLP",
    intro:
      "Company story, philosophy and leadership details will be published here as they are confirmed by the project team.",
    blocks: [
      {
        kicker: "Philosophy",
        title: "Development approach",
        text: "To be supplied by 3S Landkraft LLP: the company's approach to development, quality and its commitment to the Kashedi site.",
      },
      {
        kicker: "Vision",
        title: "Why Kashedi",
        text: "To be supplied by 3S Landkraft LLP: the vision for the site and what it means for the surrounding landscape and community.",
      },
    ],
    // the placeholder photo file was never added to the project, so start without one
    people: directorData.map((d) => ({ id: d.id, name: d.name, role: d.role, bio: d.bio, photo: "" })),
  },
  contact: {
    heading: "Enquire",
    intro: "Share a few details and the 3S Landkraft LLP team will follow up.",
    phone: "",
    whatsapp: "",
    email: "",
    address: projectData.location,
    hours: "",
  },
  lookAround: {
    heading: "See it from every side.",
    intro: "Pick a vantage point below to begin its own cinematic scroll view.",
    locations: lookAroundLocations.map((l) => ({
      slug: l.slug,
      name: l.name,
      kicker: l.kicker,
      tagline: l.tagline,
      description: l.description,
      stillImage: l.stillImage,
    })),
  },
};

const KEY = "site_content_v1";
const EVENT = "site-content-change";

function readSaved(): Partial<SiteContent> | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Partial<SiteContent>) : null;
  } catch {
    return null;
  }
}

function writeSaved(content: SiteContent) {
  localStorage.setItem(KEY, JSON.stringify(content));
}

/** Saved content laid over the defaults, so a page never misses a field. */
export function loadContent(): SiteContent {
  const saved = readSaved();
  if (!saved) return defaultContent;
  const savedPlaces = saved.lookAround?.locations ?? [];
  return {
    progress: { ...defaultContent.progress, ...saved.progress },
    about: { ...defaultContent.about, ...saved.about },
    contact: { ...defaultContent.contact, ...saved.contact },
    lookAround: {
      ...defaultContent.lookAround,
      ...saved.lookAround,
      // the films are fixed in the project, so only their known places can be edited
      locations: defaultContent.lookAround.locations.map((base) => ({
        ...base,
        ...savedPlaces.find((p) => p.slug === base.slug),
        slug: base.slug,
      })),
    },
  };
}

/** Returns an error message when the browser has no room left (too many photos). */
export function saveContent(content: SiteContent): string | null {
  try {
    writeSaved(content);
    window.dispatchEvent(new Event(EVENT));
    return null;
  } catch {
    return "Could not save — this browser's storage is full. Remove a few photos and try again.";
  }
}

export function resetContent() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

/** Content for a page: the defaults first, then whatever the admin panel saved. */
export function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  useEffect(() => {
    const update = () => setContent(loadContent());
    update();
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return content;
}

/* ---------- progress rules ---------- */

export type StepState = "done" | "current" | "upcoming";

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function stepState(percent: number): StepState {
  const p = clampPercent(percent);
  if (p >= 100) return "done";
  return p > 0 ? "current" : "upcoming";
}

/** Overall progress is the average of every stage. */
export function overallPercent(steps: ProgressStep[]): number {
  if (steps.length === 0) return 0;
  return Math.round(steps.reduce((sum, s) => sum + clampPercent(s.percent), 0) / steps.length);
}

export function formatStepDate(date: string): string {
  if (!date) return "Date to be announced";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

/* ---------- photos ---------- */

/** Shrinks a chosen photo so several fit in the browser's storage. */
export function fileToPhoto(file: File, maxSide = 1100, quality = 0.68): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be read as a photo."));
    };
    img.src = url;
  });
}
