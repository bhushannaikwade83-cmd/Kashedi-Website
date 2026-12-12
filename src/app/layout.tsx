import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import MaintenanceGate from "@/components/MaintenanceGate";
import "./globals.css";

const title = "3S Landkraft LLP — A Mountain Retreat in Kashedi";
const description =
  "A luxury mountain resort development above the Kashedi Ghat, Sahyadri range, Maharashtra — conceptual masterplan by 3S Landkraft LLP.";

export const metadata: Metadata = {
  metadataBase: new URL("https://3slandkraftllp.co.in"),
  title: { default: title, template: "%s — 3S Landkraft LLP" },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <MaintenanceGate>
          <SmoothScroll>{children}</SmoothScroll>
        </MaintenanceGate>
      </body>
    </html>
  );
}
