const API = "https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php";

export type ViewImage = { id: number | string; image_url: string; display_order: number | string };

/** The 3 "view" photos (display_order 1-3) of a location, in order. */
export function pickViews(images: ViewImage[] | undefined): ViewImage[] {
  return (images ?? [])
    .filter((i) => Number(i.display_order) >= 1 && Number(i.display_order) <= 3)
    .sort((a, b) => Number(a.display_order) - Number(b.display_order));
}

/**
 * Makes sure every location carries its view photos. The list endpoint returns them on
 * current servers; if an older server doesn't, fetch each location's photos individually.
 */
export async function withViews<T extends { slug: string; images?: ViewImage[] }>(list: T[]): Promise<T[]> {
  return Promise.all(
    list.map(async (loc) => {
      if (Array.isArray(loc.images)) return loc;
      try {
        const res = await fetch(`${API}?action=get&slug=${encodeURIComponent(loc.slug)}&_t=${Date.now()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        return { ...loc, images: data.success ? data.data.images ?? [] : [] };
      } catch {
        return { ...loc, images: [] };
      }
    })
  );
}
