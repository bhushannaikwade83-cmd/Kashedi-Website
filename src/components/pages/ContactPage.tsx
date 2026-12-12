"use client";

import { useEffect, useState } from "react";
import EnquiryForm from "@/components/EnquiryForm";
import { Rise } from "@/components/fx/Motion";
import { Icon, type IconName } from "@/components/fx/Icon";
import { resetPointer, trackPointer } from "@/lib/pointerFx";
import { PageHero } from "./PageHero";

const digits = (value: string) => value.replace(/[^\d+]/g, "");

interface ContactData {
  heading: string;
  intro: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  map_link?: string;
  hours: string;
}

const DEFAULT_MAP_LINK = "https://maps.google.com/maps?q=Poojan+Technologies,+Shanti+shopping+center,+Mira+Road+East,+Thane+401107&ftid=0x3be7b11cc7c40a2d:0x54cb82e40bdeb84f";

export default function ContactPage() {
  const [contact, setContact] = useState<ContactData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContact = async () => {
      try {
        const response = await fetch("/api/about-contact?action=contact-list");
        const data = await response.json();
        if (data.success) {
          setContact(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch contact page:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, []);

  if (loading || !contact) {
    return <div className="pg" style={{ padding: "60px 20px", textAlign: "center" }}>Loading contact page...</div>;
  }

  const ways: Array<{ icon: IconName; label: string; value: string; href?: string }> = [
    { icon: "phone", label: "Call", value: contact.phone, href: `tel:${digits(contact.phone)}` },
    {
      icon: "users",
      label: "WhatsApp",
      value: contact.whatsapp,
      href: `https://wa.me/${digits(contact.whatsapp).replace("+", "")}`,
    },
    { icon: "mail", label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    {
      icon: "pin",
      label: "Location",
      value: contact.address,
      // the link saved in the admin panel; until one is saved, the office link below
      href: contact.map_link?.trim() || DEFAULT_MAP_LINK,
    },
    { icon: "calendar", label: "Hours", value: contact.hours },
  ].filter((way) => way.value.trim() !== "") as Array<{ icon: IconName; label: string; value: string; href?: string }>;

  return (
    <div className="pg">
      <PageHero kicker="Contact" title={contact.heading} lead={contact.intro} image="/img/villa-canopy.jpg" />

      <section className="pg-wrap">
        <div className="pg-contact">
          <div>
            <Rise>
              <p className="pg-kicker">Reach us</p>
              <h2 className="pg-h2">
                We would love <span className="pg-gold">to hear from you.</span>
              </h2>
            </Rise>
            <div className="pg-ways">
              {ways.map((way, i) => {
                const inner = (
                  <>
                    <span className="pg-way-icon">
                      <Icon name={way.icon} size={19} />
                    </span>
                    <span>
                      <small>{way.label}</small>
                      <b>{way.value}</b>
                    </span>
                  </>
                );
                return (
                  <Rise key={way.label} delay={i * 100}>
                    {way.href ? (
                      <a
                        href={way.href}
                        className="pg-card pg-way"
                        onPointerMove={trackPointer}
                        onPointerLeave={resetPointer}
                        target={way.href.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="pg-card pg-way" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
                        {inner}
                      </div>
                    )}
                  </Rise>
                );
              })}
            </div>
          </div>

          <Rise delay={200}>
            <div className="pg-card pg-form-card">
              <h2>Send an enquiry</h2>
              <EnquiryForm />
            </div>
          </Rise>
        </div>
      </section>
    </div>
  );
}
