import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { lookAroundLocations } from "@/data/lookAround";
import { LookAroundHub, type LookAroundCard } from "./LookAroundHub";

export const metadata: Metadata = {
  title: "Look Around",
  description: "Explore 3S Landkraft LLP from four vantage points around the site.",
};

// Fetch locations from the PHP API on every request
export const dynamic = "force-dynamic";

async function fetchDatabaseLocations(): Promise<LookAroundCard[]> {
  try {
    const response = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=list", {
      cache: "no-store", // Always fetch fresh data (revalidate:false would cache forever)
    });
    const data = await response.json();

    if (data.success && Array.isArray(data.data)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return data.data.map((loc: Record<string, any>) => ({
        slug: loc.slug,
        name: loc.name,
        kicker: loc.kicker,
        tagline: loc.tagline,
        stillImage: loc.still_image,
        chapters: loc.chapters,
      }));
    }
  } catch (error) {
    console.error("Error fetching look-around locations from database:", error);
  }

  // Fallback to static data if API fails
  return lookAroundLocations.map((loc) => ({
    slug: loc.slug,
    name: loc.name,
    kicker: loc.kicker,
    tagline: loc.tagline,
    stillImage: loc.stillImage,
    chapters: loc.chapters.length,
  }));
}

export default async function LookAroundPage() {
  // Fetch from database API, fallback to static data
  const locations: LookAroundCard[] = await fetchDatabaseLocations();

  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content">
        <LookAroundHub locations={locations} />
      </main>
      <Footer />
    </>
  );
}
