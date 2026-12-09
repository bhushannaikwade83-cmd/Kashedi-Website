import type { Metadata } from "next";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ContactPage from "@/components/pages/ContactPage";

export const metadata: Metadata = {
  title: "Contact",
  description: "Enquire about 3S Landcraft, the Kashedi mountain retreat.",
};

export default function Page() {
  return (
    <>
      <Navigation hasFilm={false} />
      <main id="main-content">
        <ContactPage />
      </main>
      <Footer />
    </>
  );
}
