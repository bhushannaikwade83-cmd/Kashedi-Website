import Navigation from "@/components/Navigation";
import VillaShowcase from "@/components/VillaShowcase";
import CtaBand from "@/components/CtaBand";
import Footer from "@/components/Footer";

export default function VillasPage() {
  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content" className="pt-[16vh]">
        <VillaShowcase />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
