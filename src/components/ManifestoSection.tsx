"use client";

import { Rise, SplitText } from "@/components/fx/Motion";
import { projectData } from "@/data/project";
import "@/components/fx/showcase.css";
import "@/components/fx/pages.css";

export default function ManifestoSection() {
  return (
    <section id="manifesto" className="pg pg-manifesto">
      <Rise>
        <p className="pg-kicker">{projectData.name}</p>
      </Rise>
      <h2>
        <SplitText text={projectData.manifesto[0] ?? ""} />
        <br />
        <SplitText text={projectData.manifesto[1] ?? ""} delay={350} className="pg-shine" />
      </h2>
      <Rise delay={700}>
        <span className="pg-rule" aria-hidden="true" />
      </Rise>
    </section>
  );
}
