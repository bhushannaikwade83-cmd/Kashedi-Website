"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Rise, SplitText } from "@/components/fx/Motion";
import "@/components/fx/showcase.css";
import "@/components/fx/pages.css";

/** Opening band shared by the Progress, About and Contact pages. */
export function PageHero({
  kicker,
  title,
  lead,
  image,
  aside,
}: {
  kicker: string;
  title: string;
  lead: string;
  image: string;
  aside?: ReactNode;
}) {
  return (
    <section className="pg-hero">
      <div className="pg-hero-art" aria-hidden="true">
        <Image src={image} alt="" fill priority sizes="100vw" />
      </div>
      <div className="pg-hero-grid">
        <div>
          <Rise>
            <p className="pg-kicker">{kicker}</p>
          </Rise>
          <h1 className="pg-title">
            <SplitText key={title} text={title} delay={150} />
          </h1>
          <Rise delay={500}>
            <p className="pg-lead">{lead}</p>
          </Rise>
        </div>
        {aside ? <Rise delay={650}>{aside}</Rise> : null}
      </div>
      <span className="pg-scroll" aria-hidden="true" />
    </section>
  );
}
