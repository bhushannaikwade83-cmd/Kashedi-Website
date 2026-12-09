"use client";

import Navigation from "@/components/Navigation";
import GallerySection from "@/components/GallerySection";
import CtaBand from "@/components/CtaBand";
import Footer from "@/components/Footer";

export default function GalleryPage() {
  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content" className="pt-[16vh]">
        <GallerySection />
        <CtaBand />
      </main>
      <Footer />
    </>
  );
}
