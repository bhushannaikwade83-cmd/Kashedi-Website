import type { Metadata } from "next";
import Image from "next/image";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import KashediMasterplan from "@/components/KashediMasterplan";

export const metadata: Metadata = {
  title: "Interactive Masterplan",
  description: "Explore the conceptual plot layout for 3S Landkraft LLP, Kashedi.",
};

export default function MasterplanInteractivePage() {
  return (
    <>
      <Navigation hasFilm={false} />
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .fade-in-up {
          animation: fadeInUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
      `}</style>

      {/* Hero Section */}
      <section className="border-t border-[color:var(--line)] py-[10vh] px-[7vw] relative">
        <div className="max-w-[1560px] mx-auto">
          <div className="text-center mb-[8vh] fade-in-up">
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="w-12 h-1 bg-gradient-to-r from-transparent to-bronze opacity-60" />
              <p className="kicker mb-0">Interactive Masterplan</p>
              <div className="w-12 h-1 bg-gradient-to-l from-transparent to-bronze opacity-60" />
            </div>
            <h1 className="text-[clamp(32px,5vw,56px)] font-serif mb-6 leading-tight">
              Explore the <span className="text-bronze">Conceptual Layout</span>
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Click on any plot to see its indicative size and orientation on the proposed plan.
            </p>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <div className="px-[7vw]">
        <p className="max-w-[64ch] mx-auto text-center text-xs text-ink-dim/70 pb-[2vh]">
          Plot numbers and areas are taken from the project&apos;s site plan. Pricing and
          availability are not shown here and will be confirmed directly by the project team.
        </p>
      </div>

      {/* Reference Plan */}
      <section className="border-t border-[color:var(--line)] py-[6vh] px-[7vw]">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-10 fade-in-up">
            <p className="kicker mb-4">Reference</p>
            <h2 className="text-[clamp(26px,3.6vw,40px)] font-serif mb-4">
              A conceptual look at the proposed layout
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-sm">
              A reference aerial rendering showing the look and feel of a clustered villa-plot
              layout — clubhouse, internal roads and landscaped plots.
            </p>
          </div>
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden border border-bronze/20 fade-in-up">
            <Image
              src="/img/masterplan-vanaha.webp"
              alt="Reference aerial masterplan rendering"
              fill
              className="object-cover"
              sizes="(max-width: 1400px) 100vw, 1400px"
            />
          </div>
        </div>
      </section>

      {/* Interactive Digital Layout Section */}
      <section className="border-t border-[color:var(--line)] py-[6vh] px-[7vw] pb-[10vh]">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-10 fade-in-up">
            <p className="kicker mb-4">Interactive Tool</p>
            <h2 className="text-[clamp(26px,3.6vw,40px)] font-serif mb-4">
              Click a plot to see details
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-sm">
              Digitized directly from the project&apos;s official CAD site plan — hover a plot to
              highlight it, click for its exact area and to enquire.
            </p>
          </div>
          <div className="fade-in-up">
            <KashediMasterplan />
          </div>
        </div>
      </section>

      {/* Information Section */}
      <section className="border-t border-[color:var(--line)] py-[8vh] px-[7vw] bg-[#03060f]/20">
        <div className="max-w-[1560px] mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: "📍",
                title: "Premium Location",
                description: "Strategically located above the Kashedi Ghat with breathtaking views and natural contours.",
              },
              {
                icon: "🏗️",
                title: "Varied Plot Sizes",
                description: "A conceptual mix of plot sizes to suit different preferences — final sizes to be confirmed.",
              },
              {
                icon: "💰",
                title: "Pricing on Request",
                description: "Pricing will be shared directly by the project team once the plan is finalized.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="text-center p-6 rounded-lg bg-[#03060f]/30 border border-bronze/20 hover:border-bronze/50 transition-colors"
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-bronze text-lg font-semibold mb-3">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-[color:var(--line)] py-[8vh] px-[7vw]">
        <div className="max-w-[1560px] mx-auto text-center">
          <h2 className="text-4xl font-serif mb-4">Ready to Invest?</h2>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            Our sales team is ready to provide detailed information and arrange site visits. Contact us today to secure your plot.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a
              href="/contact"
              className="px-8 py-3 bg-gradient-to-r from-bronze to-amber-600 hover:from-amber-600 hover:to-bronze text-black font-semibold rounded-lg transition-all duration-300 uppercase tracking-wider"
            >
              Book Consultation
            </a>
            <a
              href="/contact"
              className="px-8 py-3 border-2 border-bronze text-bronze hover:bg-bronze/10 font-semibold rounded-lg transition-all duration-300 uppercase tracking-wider"
            >
              Enquire Now
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
