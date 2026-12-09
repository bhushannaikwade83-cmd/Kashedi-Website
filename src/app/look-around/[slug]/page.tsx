import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import LocationFilm from "@/components/LocationFilm";
import { lookAroundLocations, getLookAroundLocation } from "@/data/lookAround";
import { LookAroundOutro } from "../LookAroundHub";

export function generateStaticParams() {
  return lookAroundLocations.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loc = getLookAroundLocation(slug);
  if (!loc) return {};
  return { title: loc.name, description: loc.tagline };
}

export default async function LookAroundLocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loc = getLookAroundLocation(slug);
  if (!loc) notFound();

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
