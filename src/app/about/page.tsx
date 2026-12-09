import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import AboutPage from "@/components/pages/AboutPage";

export const metadata: Metadata = {
  title: "About",
  description: "About 3S Landkraft LLP and the team behind the Kashedi mountain retreat.",
};

export default function Page() {
  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content">
        <AboutPage />
      </main>
      <Footer />
    </>
  );
}
