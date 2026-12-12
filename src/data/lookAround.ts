// "Look Around" — a separate exploration hub (NOT the homepage film). Each
// entry gets its own page at /look-around/<slug> with its own 2-3 chapter
// GSAP scroll film (LocationFilm), independent of the homepage's 8-chapter
// CinematicFilm. Chapter 1 always carries the "villa balcony, binocular
// view" opening beat (the binocular mask itself is built into LocationFilm,
// not the footage — see LOOK_AROUND_PROMPTS.md).
//
// Each location's frame sequence is expected at:
//   public/frames/look-around/<slug>/desktop/  (manifest.json + frame_%04d.webp)
//   public/frames/look-around/<slug>/mobile/
// built the same way as the homepage film (scripts/build_master.py), just
// pointed at that location's own chapter clips.

import type { Chapter } from "./chapters";

export const LOOK_AROUND_NEGATIVE_BASE =
  "binocular graphic, circular vignette, UI overlay, text, watermark, logo, cartoon, " +
  "low-poly, video game rendering, camera shake, duplicate structures, oversaturated, " +
  "neon colors, people, vehicles";

export type LookAroundLocation = {
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  description: string;
  stillImage: string;
  chapters: Chapter[];
  placeholder: true;
};

function placeholderChapters(name: string): Chapter[] {
  return [
    {
      id: "balcony",
      title: "The Balcony View",
      kicker: "3S Landkraft LLP",
      headline: name,
      body: "Seen from the villa balcony, across the valley.",
      start: 0,
      end: 0.333,
      videoPrompt: "Placeholder — to be supplied.",
      negativePrompt: LOOK_AROUND_NEGATIVE_BASE,
    },
    {
      id: "approach",
      title: "Across the Valley",
      kicker: "",
      headline: "",
      body: "",
      start: 0.333,
      end: 0.667,
      videoPrompt: "Placeholder — to be supplied.",
      negativePrompt: LOOK_AROUND_NEGATIVE_BASE,
    },
    {
      id: "arrival",
      title: "Arrival",
      kicker: "To be announced",
      headline: "A closer look",
      body: "",
      start: 0.667,
      end: 1,
      videoPrompt: "Placeholder — to be supplied.",
      negativePrompt: LOOK_AROUND_NEGATIVE_BASE,
    },
  ];
}

/** Three-chapter storyline for a location whose film is built from 3 uploaded photos. */
export function chaptersForViews(name: string, kicker: string, tagline: string, description = ""): Chapter[] {
  const base = { videoPrompt: "", negativePrompt: "" };
  const blurb = description.length > 150 ? description.slice(0, 147).trimEnd() + "…" : description;
  return [
    { id: "view-1", title: "The Balcony View", kicker: kicker || "3S Landkraft LLP", headline: name, body: tagline || "Seen from the villa balcony.", start: 0, end: 0.329, ...base },
    { id: "view-2", title: "Approach", kicker: name, headline: "Take it in", body: blurb, start: 0.329, end: 0.658, ...base },
    { id: "view-3", title: "Arrival", kicker: name, headline: "A closer look", body: "", start: 0.658, end: 1, ...base },
  ];
}

export const lookAroundLocations: LookAroundLocation[] = [
  {
    slug: "pratapgad-fort",
    name: "Pratapgad Fort",
    kicker: "Sahyadri Range",
    tagline: "A 17th-century hill fort above the Koyna valley.",
    description:
      "Built in 1656 on the orders of Chhattrapati Shivaji Maharaj, Pratapgad overlooks the " +
      "Sahyadri range near Mahabaleshwar.",
    stillImage: "/img/pratapgad-fort.jpg",
    chapters: [
      {
        id: "balcony",
        title: "The Balcony View",
        kicker: "3S Landkraft LLP",
        headline: "Pratapgad Fort",
        body: "Seen from the villa balcony, across the valley.",
        start: 0,
        end: 0.329,
        videoPrompt:
          "Photorealistic cinematic shot from a villa terrace vantage point at golden hour, " +
          "looking out across a deep green Sahyadri valley, Pratapgad Fort faintly visible on a " +
          "distant hilltop through atmospheric haze, slow steady forward drift, locked smooth " +
          "camera, warm late-afternoon light, 8k photorealistic.",
        negativePrompt: LOOK_AROUND_NEGATIVE_BASE,
      },
      {
        id: "approach",
        title: "Across the Valley",
        kicker: "Sahyadri Range",
        headline: "Across the valley",
        body: "",
        start: 0.329,
        end: 0.658,
        videoPrompt:
          "Photorealistic cinematic camera continues gliding forward across a deep green Sahyadri " +
          "valley toward Pratapgad Fort, the hilltop fort growing larger and more defined, black " +
          "basalt ramparts and bastion walls becoming visible, layered misty ridgelines in the " +
          "background, smooth continuous forward motion, no camera shake, warm golden light, " +
          "8k photorealistic.",
        negativePrompt: LOOK_AROUND_NEGATIVE_BASE,
      },
      {
        id: "arrival",
        title: "Arrival",
        kicker: "Pratapgad Fort",
        headline: "Built in 1656",
        body: "",
        start: 0.658,
        end: 1,
        videoPrompt:
          "Photorealistic cinematic camera arrives close to Pratapgad Fort, clearly revealing its " +
          "black basalt stone ramparts and angular bastion walls following the hill's contour, a " +
          "saffron flag at the upper fort, dense forest at its base, very slow smooth final push-in, " +
          "camera settles, cinematic stillness, warm golden-hour light, 8k photorealistic.",
        negativePrompt: LOOK_AROUND_NEGATIVE_BASE,
      },
    ],
    placeholder: true,
  },
  {
    slug: "location-2",
    name: "Coming Soon",
    kicker: "Location Two",
    tagline: "A vantage point within the Kashedi Ghat landscape.",
    description: "More vantage points and cinematic explorations coming soon.",
    stillImage: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Crect fill='%23111' width='1200' height='800'/%3E%3C/svg%3E",
    chapters: placeholderChapters("Location Two"),
    placeholder: true,
  },
  {
    slug: "location-3",
    name: "Coming Soon",
    kicker: "Location Three",
    tagline: "A vantage point within the Kashedi Ghat landscape.",
    description: "More vantage points and cinematic explorations coming soon.",
    stillImage: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Crect fill='%23111' width='1200' height='800'/%3E%3C/svg%3E",
    chapters: placeholderChapters("Location Three"),
    placeholder: true,
  },
  {
    slug: "location-4",
    name: "Coming Soon",
    kicker: "Location Four",
    tagline: "A vantage point within the Kashedi Ghat landscape.",
    description: "More vantage points and cinematic explorations coming soon.",
    stillImage: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Crect fill='%23111' width='1200' height='800'/%3E%3C/svg%3E",
    chapters: placeholderChapters("Location Four"),
    placeholder: true,
  },
];

export function getLookAroundLocation(slug: string) {
  return lookAroundLocations.find((l) => l.slug === slug);
}
