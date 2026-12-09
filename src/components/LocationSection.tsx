"use client";

import { Rise, SplitText } from "@/components/fx/Motion";
import { Icon, type IconName } from "@/components/fx/Icon";
import { resetPointer, trackPointer } from "@/lib/pointerFx";
import { locationData } from "@/data/location";
import "@/components/fx/showcase.css";
import "@/components/fx/pages.css";

const icons: IconName[] = ["peak", "compass", "target", "pin"];

export default function LocationSection() {
  return (
    <section id="location" className="pg pg-location">
      <div className="pg-wrap">
        <div className="pg-location-head">
          <div>
            <Rise>
              <p className="pg-kicker">{locationData.kicker}</p>
            </Rise>
            <h2 className="pg-h2" style={{ marginBottom: 0 }}>
              <SplitText text={locationData.headline} delay={100} />
            </h2>
          </div>
          <Rise delay={250}>
            <p className="pg-lead">{locationData.body}</p>
          </Rise>
        </div>

        <div className="pg-points">
          {locationData.points.map((pt, i) => (
            <Rise key={pt.label} delay={i * 110}>
              <div className="pg-card pg-point" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
                <span className="pg-point-icon">
                  <Icon name={icons[i % icons.length] ?? "pin"} size={19} />
                </span>
                <small>{pt.label}</small>
                <b>{pt.value}</b>
              </div>
            </Rise>
          ))}
        </div>

        <Rise delay={200}>
          <p className="pg-fine">{locationData.note}</p>
        </Rise>
      </div>
    </section>
  );
}
