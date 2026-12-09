"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Rise, SplitText } from "@/components/fx/Motion";
import { Icon } from "@/components/fx/Icon";
import { resetPointer, trackPointer } from "@/lib/pointerFx";
import { PageHero } from "./PageHero";

const two = (n: number) => String(n).padStart(2, "0");

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

interface AboutData {
  heading: string;
  intro: string;
  blocks: Array<{ kicker: string; title: string; text: string }>;
  people: Array<{ id: string; name: string; role: string; bio: string; photo: string }>;
}

export default function AboutPage() {
  const [about, setAbout] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        const response = await fetch("/api/about-contact?action=about-list");
        const data = await response.json();
        if (data.success) {
          setAbout(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch about page:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAbout();
  }, []);

  if (loading || !about) {
    return <div className="pg" style={{ padding: "60px 20px", textAlign: "center" }}>Loading about page...</div>;
  }

  return (
    <div className="pg">
      <PageHero kicker="About" title={about.heading} lead={about.intro} image="/img/villa-summit.jpg" />

      <section className="pg-wrap">
        <div className="pg-blocks">
          {about.blocks.map((block, i) => (
            <Rise key={i} delay={i * 140}>
              <article className="pg-card pg-block" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
                <span className="pg-block-num" aria-hidden="true">
                  {two(i + 1)}
                </span>
                <p className="pg-kicker">{block.kicker}</p>
                <h2>{block.title}</h2>
                <p>{block.text}</p>
              </article>
            </Rise>
          ))}
        </div>
      </section>

      {about.people.length > 0 ? (
        <section className="pg-wrap" style={{ paddingTop: 0 }}>
          <Rise>
            <p className="pg-kicker">Directors</p>
          </Rise>
          <h2 className="pg-h2">
            <SplitText text="The people behind it." />
          </h2>
          <div className="pg-people">
            {about.people.map((person, i) => (
              <Rise key={person.id} delay={i * 140}>
                <article className="pg-card" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
                  <div className="pg-person-photo">
                    {person.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={person.photo} alt={person.name} loading="lazy" />
                    ) : (
                      <span aria-hidden="true">{initials(person.name)}</span>
                    )}
                  </div>
                  <div className="pg-person-body">
                    <h3>{person.name}</h3>
                    <small>{person.role}</small>
                    <p>{person.bio}</p>
                  </div>
                </article>
              </Rise>
            ))}
          </div>
        </section>
      ) : null}

      <section className="pg-wrap" style={{ paddingTop: 0 }}>
        <Rise>
          <div className="pg-card pg-band">
            <h2>Come and see the mountain for yourself.</h2>
            <Link href="/contact" className="pg-btn">
              Enquire <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </Rise>
      </section>
    </div>
  );
}
