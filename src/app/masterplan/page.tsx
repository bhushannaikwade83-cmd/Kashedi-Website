"use client";

import Navigation from "@/components/Navigation";
import MasterplanSection from "@/components/MasterplanSection";
import CtaBand from "@/components/CtaBand";
import Footer from "@/components/Footer";

export default function MasterplanPage() {
  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content" className="pt-[16vh]">
        <MasterplanSection />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
