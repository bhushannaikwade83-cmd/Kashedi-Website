// The cinematic film's chapter map. `start`/`end` are scroll fractions
// calibrated from scripts/build_master.py's printed per-chapter output
// (fps 7, width 1040, xfade 0.4s — originally 540 frames / 77.2s master,
// Oct 2026 generation). Re-run build_master and update these if clips are
// replaced.
//
// Dec 2026: the "final-hero" chapter's source clip was replaced with a new
// ~3.9s drone-pull-up clip (the original 7 chapters' source footage is no
// longer available to re-run build_master, so the new clip's frames were
// spliced directly onto the existing frame sequence — see frame_0470+ in
// public/frames/{desktop,mobile}). Total frame count is now 498 (was 540);
// every chapter's start/end below is rescaled to the same underlying frame
// positions in the new, shorter sequence.

export type Chapter = {
  id: string;
  title: string;
  kicker: string;
  headline: string;
  body: string;
  start: number;
  end: number;
  /** i2v prompt for scripts/hf.py — kept here so the storyboard and the
   *  eventual generation pass share one source of truth. */
  videoPrompt: string;
  negativePrompt: string;
};

export const NEGATIVE_BASE =
  "camera shake, handheld wobble, cartoon, toy-like, low-poly, video game rendering, " +
  "morphing terrain, duplicate mountain, duplicate structures, text, watermark, logo, " +
  "people, vehicles on road, blur, flicker, oversaturated, neon colors";

export const chapters: Chapter[] = [
  {
    id: "clouds",
    title: "Clouds",
    kicker: "3S Landkraft LLP",
    headline: "Kashedi, Maharashtra",
    body: "",
    start: 0,
    end: 0.135,
    videoPrompt:
      "Photorealistic aerial cinematography drifting slowly forward through dense white" +
      "monsoon clouds high above a mountain range, soft golden sunlight filtering through " +
      "volumetric cloud layers, faint hints of dark mountain ridges barely visible far below, " +
      "atmospheric haze, locked slow forward drift, no camera shake, cinematic drone footage, " +
      "8k photorealistic",
    negativePrompt: NEGATIVE_BASE,
  },
  {
    id: "breakthrough",
    title: "Breaking Through the Clouds",
    kicker: "",
    headline: "",
    body: "",
    start: 0.135,
    end: 0.27,
    videoPrompt:
      "Photorealistic aerial descent slowly breaking through a layer of white clouds, clouds " +
      "part gradually revealing a dense green Sahyadri mountain range below, natural sunlight, " +
      "atmospheric perspective and haze between ridgelines, smooth continuous descending " +
      "drone movement, camera gradually levels and locks onto a distinct mountaintop ahead, " +
      "cinematic, photorealistic 8k",
    negativePrompt: NEGATIVE_BASE,
  },
  {
    id: "mountaintop-reveal",
    title: "Mountaintop Reveal",
    kicker: "Kashedi",
    headline: "Above the Sahyadris.",
    body: "A mountaintop within the Kashedi Ghat landscape.",
    start: 0.27,
    end: 0.404,
    videoPrompt:
      "Photorealistic aerial cinematography, clouds fully cleared, wide establishing view of a " +
      "forested Sahyadri mountain range in golden-hour light, one prominent flat-topped " +
      "mountain in the foreground, layered green ridgelines receding into atmospheric haze, " +
      "slow steady forward glide, locked altitude, cinematic drone footage, 8k photorealistic",
    negativePrompt: NEGATIVE_BASE,
  },
  {
    id: "descend-orbit",
    title: "Descend and Orbit",
    kicker: "",
    headline: "",
    body: "",
    start: 0.404,
    end: 0.539,
    videoPrompt:
      "Photorealistic aerial cinematography, camera descends smoothly closer to a forested " +
      "mountaintop and begins a slow wide orbit around it, natural changing parallax between " +
      "foreground ridge and distant mountains, consistent terrain and vegetation throughout, " +
      "warm afternoon light, stable horizon, controlled cinematic drone orbit, no jitter, " +
      "8k photorealistic",
    negativePrompt: NEGATIVE_BASE,
  },
  {
    id: "highway-tunnel",
    title: "Highway and Kashedi Tunnel",
    kicker: "Connected by NH-66",
    headline: "Within the Kashedi Ghat landscape.",
    body: "",
    start: 0.539,
    end: 0.674,
    videoPrompt:
      "Photorealistic aerial cinematography continuing the orbit, reveals a two-lane highway " +
      "cut into the mountainside below leading into a concrete tunnel entrance set into the " +
      "rock face, dense Sahyadri forest surrounding the road, natural terrain integration, " +
      "no vehicles, no people, slow cinematic drone movement, 8k photorealistic",
    negativePrompt: NEGATIVE_BASE,
  },
  {
    id: "approach",
    title: "Approach to the Development",
    kicker: "",
    headline: "",
    body: "",
    start: 0.674,
    end: 0.809,
    videoPrompt:
      "Photorealistic aerial cinematography moving closer toward a mountaintop clearing, " +
      "hints of a private access path, scattered rooftops and architectural silhouettes " +
      "partially visible among trees, anticipation-building slow approach, natural vegetation " +
      "foreground, warm late-afternoon light, cinematic drone footage, 8k photorealistic",
    negativePrompt: NEGATIVE_BASE,
  },
  {
    id: "resort-reveal",
    title: "Full Resort Reveal",
    kicker: "The Retreat",
    headline: "A development integrated with its setting.",
    body: "Conceptual visualization — approximately 50–60 acres of proposed resort landscape.",
    start: 0.809,
    end: 0.946,
    videoPrompt:
      "Photorealistic aerial cinematography reveals a contemporary luxury mountain resort " +
      "spread naturally across a mountaintop clearing, low-rise villas built from natural " +
      "stone, timber and glass integrated organically among trees and winding pathways, one " +
      "reflective pool catching the light, mountain views on every side, no apartment-block " +
      "arrangement, architecture nestled into terrain, golden-hour light, slow cinematic " +
      "drone glide, 8k photorealistic architectural visualization",
    negativePrompt: NEGATIVE_BASE + ", oversized glass towers, apartment blocks, gold, marble excess",
  },
  {
    id: "final-hero",
    title: "Final Hero",
    kicker: "3S Landkraft LLP",
    headline: "Where the mountain becomes the address.",
    body: "",
    start: 0.946,
    end: 1,
    videoPrompt:
      "Photorealistic aerial drone cinematography. Camera starts low and close at tree-canopy " +
      "height beside a mountaintop luxury villa resort in the Sahyadri range, golden-hour " +
      "light. The drone rises smoothly and steadily, continuously tilting downward toward a " +
      "top-down bird's-eye angle as it climbs, pulling back and up to reveal the full " +
      "development below: neat clusters of twin-pitched-roof villas each with its own small " +
      "turquoise plunge pool and private garden, arranged in organized rows along curving " +
      "internal access roads, a larger clubhouse building with a grand pitched roof beside an " +
      "open lawn and communal pool near the center, a circular motor court at the " +
      "development's entrance, a single winding road connecting down through dense forest, a " +
      "flagpole monument with a decorative stone base at the highest point of the site. Dense " +
      "tropical monsoon-green forest fully encloses the development, a naturally terraced " +
      "hillside visible beyond one edge. Warm late-afternoon golden light, long soft shadows. " +
      "Camera motion is one continuous smooth ascending, tilting move, decelerating to a " +
      "locked, level, top-down hero shot by the final frame. Cinematic drone footage, 8k " +
      "photorealistic",
    negativePrompt:
      NEGATIVE_BASE + ", fisheye distortion, warped geometry, apartment towers",
  },
];

export const TOTAL_TRACK_VH = chapters.length * 120;
