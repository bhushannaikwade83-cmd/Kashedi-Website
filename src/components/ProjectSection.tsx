"use client";

import Image from "next/image";
import { Rise, SplitText } from "@/components/fx/Motion";
import { resetPointer, trackPointer } from "@/lib/pointerFx";
import { projectData } from "@/data/project";
import "@/components/fx/showcase.css";
import "@/components/fx/pages.css";

const rows = [
  { ...projectData.origin, image: "/img/hero.jpg", alt: "3S Landkraft LLP — mountaintop site", note: projectData.acreageNote },
  { ...projectData.philosophy, image: "/img/villa-ridge.jpg", alt: "3S Landkraft LLP — architectural approach", note: "" },
];

export default function ProjectSection() {
  return (
    <section id="project" className="pg pg-wrap">
      <div className="pg-rows">
        {rows.map((row, i) => (
          <div className="pg-row" key={row.kicker}>
            <div className="pg-row-copy">
              <span className="pg-row-num" aria-hidden="true">
                0{i + 1}
              </span>
              <Rise>
                <p className="pg-kicker">{row.kicker}</p>
              </Rise>
              <h2 className="pg-h2">
                <SplitText text={row.headline} delay={100} />
              </h2>
              <Rise delay={300}>
                <p className="pg-lead">{row.body}</p>
                {row.note ? <p className="pg-note">{row.note}</p> : null}
              </Rise>
            </div>
            <Rise className="pg-row-media" delay={150}>
              <div className="pg-row-frame" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
                <Image src={row.image} alt={row.alt} fill sizes="(max-width: 900px) 100vw, 50vw" />
              </div>
            </Rise>
          </div>
        ))}
      </div>
    </section>
  );
}
