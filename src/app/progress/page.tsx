import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ProgressPage from "@/components/pages/ProgressPage";

export const metadata: Metadata = {
  title: "Project Progress",
  description: "Construction and development milestones for 3S Landkraft LLP, Kashedi.",
};

export default function Page() {
  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content">
        <ProgressPage />
      </main>
      <Footer />
    </>
  );
}
