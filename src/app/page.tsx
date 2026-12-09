import Navigation from "@/components/Navigation";
import CinematicFilm from "@/components/CinematicFilm";
import ManifestoSection from "@/components/ManifestoSection";
import ProjectSection from "@/components/ProjectSection";
import LocationSection from "@/components/LocationSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navigation />
      <main id="main-content">
        <CinematicFilm />
        <ManifestoSection />
        <ProjectSection />
        <LocationSection />
      </main>
      <Footer />
    </>
  );
}
