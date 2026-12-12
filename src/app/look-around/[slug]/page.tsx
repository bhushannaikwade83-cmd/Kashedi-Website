import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import LocationFilm from "@/components/LocationFilm";
import { chaptersForViews, lookAroundLocations, getLookAroundLocation } from "@/data/lookAround";
import { pickViews, withViews } from "@/lib/lookAroundApi";
import { LookAroundOutro, type LookAroundCard } from "../LookAroundHub";

const API = "https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php";

// Places added in the admin panel are rendered on demand.
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return lookAroundLocations.map((l) => ({ slug: l.slug }));
}

type DbLocation = LookAroundCard & { description: string; views: string[] };

/** All active locations from the database, each with its three view photos. */
async function fetchDbLocations(): Promise<DbLocation[]> {
  try {
    const response = await fetch(`${API}?action=list`, { cache: "no-store" });
    const data = await response.json();
    if (!data.success || !Array.isArray(data.data)) return [];
    const withImages = await withViews(data.data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return withImages.map((loc: Record<string, any>) => {
      const views: string[] = pickViews(loc.images).map((i) => i.image_url);
      return {
        slug: loc.slug,
        name: loc.name,
        kicker: loc.kicker || "Look Around",
        tagline: loc.tagline || "",
        description: loc.description || "",
        stillImage: loc.still_image || views[0] || "",
        chapters: 3,
        viewImages: views,
        views,
      };
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loc = getLookAroundLocation(slug);
  if (loc) return { title: loc.name, description: loc.tagline };
  const db = (await fetchDbLocations()).find((l) => l.slug === slug);
  return db ? { title: db.name, description: db.tagline } : {};
}

export default async function LookAroundLocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loc = getLookAroundLocation(slug);

  // Place created in the admin panel: build its film from the 3 uploaded photos.
  if (!loc) {
    const all = await fetchDbLocations();
    const db = all.find((l) => l.slug === slug);
    if (!db || db.views.length < 3) notFound();

    const index = all.findIndex((l) => l.slug === slug);
    const others = all
      .filter((l) => l.slug !== slug)
      .map(({ slug: s, name, kicker, tagline, stillImage, chapters, viewImages }) => ({
        slug: s, name, kicker, tagline, stillImage, chapters, viewImages,
      }));
    const chapters = chaptersForViews(db.name, db.kicker, db.tagline, db.description);

    return (
      <>
        <Navigation filmVh={chapters.length * 120} />
        <main id="main-content">
          <LocationFilm slug={db.slug} chapters={chapters} images={db.views.slice(0, 3)} />
          <LookAroundOutro
            slug={db.slug}
            number={index + 1}
            total={all.length}
            name={db.name}
            kicker={db.kicker}
            description={db.description}
            stillImage={db.stillImage}
            others={others}
          />
        </main>
        <Footer />
      </>
    );
  }

  const index = lookAroundLocations.findIndex((l) => l.slug === loc.slug);
  const others = lookAroundLocations
    .filter((l) => l.slug !== loc.slug)
    .map((l) => ({
      slug: l.slug,
      name: l.name,
      kicker: l.kicker,
      tagline: l.tagline,
      stillImage: l.stillImage,
      chapters: l.chapters.length,
    }));

  return (
    <>
      {/* transparent-over-film nav, same pattern as the homepage hero —
          filmVh matches LocationFilm's default track height (chapters.length * 120) */}
      <Navigation filmVh={loc.chapters.length * 120} />
      <main id="main-content">
        <LocationFilm slug={loc.slug} chapters={loc.chapters} />
        <LookAroundOutro
          slug={loc.slug}
          number={index + 1}
          total={lookAroundLocations.length}
          name={loc.name}
          kicker={loc.kicker}
          description={loc.description}
          stillImage={loc.stillImage}
          others={others}
        />
      </main>
      <Footer />
    </>
  );
}
