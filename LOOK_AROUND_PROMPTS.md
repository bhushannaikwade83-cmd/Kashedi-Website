# Look Around — location prompts

Shared pattern for every location: **3 chapters** (≈10s each, 30s total),
same structure as the homepage film but scaled to one landmark instead of
a full journey. Chapter 1 opens on the villa balcony; the binocular lens
shape itself is **not** part of the video — it's a real twin-circle mask
built into the site (already implemented and working), so chapter 1's
footage just needs to be a clean balcony/valley establishing shot. Chapters
chain the same way as the homepage: anchor chapter 2 from chapter 1's last
frame, chapter 3 from chapter 2's last frame, for visual continuity.

1. **The Balcony View** — villa terrace vantage, valley stretching out,
   landmark faintly visible in the distance through haze.
2. **Across the Valley** — camera glides forward, landmark grows larger
   and more defined.
3. **Arrival** — camera settles close to the landmark, full detail
   revealed, very slow final push-in.

**Global style block** (append to every prompt):
> photorealistic, cinematic, natural golden-hour or late-afternoon light,
> Sahyadri Western Ghats landscape, atmospheric haze, 8k, shot on RED
> camera — no text, no logos, no watermarks, no UI overlays, no binocular
> graphic, no circular vignette (the site adds that), no people, no
> cartoon/game-render look

**Global negative prompt:**
> binocular graphic, circular vignette, UI overlay, text, watermark, logo,
> cartoon, low-poly, video game rendering, camera shake, duplicate
> structures, oversaturated, neon colors

---

## Location 1 — Pratapgad Fort

**Accuracy note for Google Flow/Veo:** Pratapgad is a real, well-documented
17th-century hill fort (built 1656, Sahyadri range near Mahabaleshwar,
Satara district) — distinctive for its black basalt stone ramparts and
angular bastion walls following the hill's contour, a saffron flag flying
from the upper fort, dense green Sahyadri forest below, and steep cliffs
dropping into the Koyna valley, often with monsoon mist around its base.
Ask Flow to depict the fort's real silhouette and setting as closely as
possible rather than inventing a generic fantasy fort — reference photos
of the real Pratapgad Fort if the tool supports image references.

### Still image (hub card + chapter-1 anchor frame)
Aspect ratio: **16:9**
> Photorealistic photograph taken from a villa terrace at golden hour,
> foreground softly suggests a stone balcony edge at the lower frame
> corners, looking out across a deep green Sahyadri valley toward
> Pratapgad Fort in the distance — a hilltop hill fort with black basalt
> ramparts and angular bastion walls following the contour of the hill, a
> saffron flag visible at the upper fort, dense forest below, layered
> misty ridgelines receding into the distance, warm late-afternoon light,
> cinematic wide establishing composition, 8k photorealistic.

### Chapter 1 — The Balcony View (0:00–0:10)
> Photorealistic cinematic shot from a villa terrace vantage point at
> golden hour, looking out across a deep green Sahyadri valley, Pratapgad
> Fort faintly visible on a distant hilltop through atmospheric haze, slow
> steady forward drift, locked smooth camera, warm late-afternoon light,
> 8k photorealistic. [10 seconds]

### Chapter 2 — Across the Valley (0:10–0:20)
> Photorealistic cinematic camera continues gliding forward across a deep
> green Sahyadri valley toward Pratapgad Fort, the hilltop fort growing
> larger and more defined, black basalt ramparts and bastion walls
> becoming visible, layered misty ridgelines in the background, smooth
> continuous forward motion, no camera shake, warm golden light, 8k
> photorealistic. [10 seconds]

### Chapter 3 — Arrival (0:20–0:30)
> Photorealistic cinematic camera arrives close to Pratapgad Fort, clearly
> revealing its black basalt stone ramparts and angular bastion walls
> following the hill's contour, a saffron flag at the upper fort, dense
> forest at its base, very slow smooth final push-in, camera settles,
> cinematic stillness, warm golden-hour light, 8k photorealistic.
> [10 seconds]

**Filenames when ready:**
```
incoming/stills/pratapgad-fort.jpg
incoming/clips/pratapgad-fort-balcony.mp4
incoming/clips/pratapgad-fort-approach.mp4
incoming/clips/pratapgad-fort-arrival.mp4
```
