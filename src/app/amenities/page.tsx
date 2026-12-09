"use client";

import Navigation from "@/components/Navigation";
import AmenitiesSection from "@/components/AmenitiesSection";
import CtaBand from "@/components/CtaBand";
import Footer from "@/components/Footer";

export default function AmenitiesPage() {
  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content" className="pt-[16vh]">
        <AmenitiesSection />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
