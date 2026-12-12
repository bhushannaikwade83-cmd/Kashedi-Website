"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/fx/Icon";
import { PageHeader, useToast } from "@/components/admin/AdminUI";

interface ContactData {
  heading: string;
  intro: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  map_link: string;
}

export default function AdminContactPage() {
  const notify = useToast();
  const [contact, setContact] = useState<ContactData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetchContact();
  }, []);

  const fetchContact = async () => {
    try {
      const response = await fetch("/api/about-contact?action=contact-list");
      const data = await response.json();
      if (data.success) {
        setContact(data.data);
      }
    } catch (err) {
      notify("error", "Failed to load contact page");
    } finally {
      setLoading(false);
    }
  };

  const saveContact = async () => {
    if (!contact) return;
    try {
      const response = await fetch("/api/about-contact?action=contact-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      });
      const data = await response.json();
      if (data.success) {
        notify("success", "Contact information saved");
        setEditing(false);
      } else {
        notify("error", data.error || "Failed to save");
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error saving");
    }
  };

  if (loading || !contact) {
    return (
      <div className="adm-page">
        <PageHeader eyebrow="Website" title="Contact" description="Loading..." />
        <div style={{ padding: 24, textAlign: "center" }}>Loading contact page...</div>
      </div>
    );
  }

  return (
    <div className="adm-page">
      <PageHeader eyebrow="Website" title="Contact" description="Manage contact information">
        <Link href="/contact" target="_blank" className="adm-btn">
          <Icon name="external" size={15} />
          View page
        </Link>
      </PageHeader>

      <div className="adm-card is-padded">
        <div className="adm-card-title">
          <h2>Contact information</h2>
        </div>

        {!editing ? (
          <div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ marginBottom: 12 }}>
                <strong>Heading:</strong>
                <p>{contact.heading}</p>
              </div>
              <div style={{ marginBottom: 12 }}>
                <strong>Intro:</strong>
                <p>{contact.intro}</p>
              </div>
              <div style={{ marginBottom: 12 }}>
                <strong>Phone:</strong>
                <p>{contact.phone || "—"}</p>
              </div>
              <div style={{ marginBottom: 12 }}>
                <strong>WhatsApp:</strong>
                <p>{contact.whatsapp || "—"}</p>
              </div>
              <div style={{ marginBottom: 12 }}>
                <strong>Email:</strong>
                <p>{contact.email || "—"}</p>
              </div>
              <div style={{ marginBottom: 12 }}>
                <strong>Address:</strong>
                <p>{contact.address || "—"}</p>
              </div>
              <div style={{ marginBottom: 12 }}>
                <strong>Google Maps link:</strong>
                <p style={{ wordBreak: "break-all" }}>{contact.map_link || "— (the address is searched on Google Maps)"}</p>
              </div>
              <div>
                <strong>Hours:</strong>
                <p>{contact.hours || "—"}</p>
              </div>
            </div>

            <button className="adm-btn is-primary" onClick={() => setEditing(true)}>
              Edit
            </button>
          </div>
        ) : (
          <form
            style={{ display: "grid", gap: 16 }}
            onSubmit={(e) => {
              e.preventDefault();
              saveContact();
            }}
          >
            <label className="adm-field is-wide">
              <span>Heading</span>
              <input
                type="text"
                className="adm-input"
                value={contact.heading}
                onChange={(e) => setContact({ ...contact, heading: e.target.value })}
              />
            </label>

            <label className="adm-field is-wide">
              <span>Intro</span>
              <textarea
                className="adm-input"
                value={contact.intro}
                onChange={(e) => setContact({ ...contact, intro: e.target.value })}
                rows={3}
              />
            </label>

            <label className="adm-field is-wide">
              <span>Phone</span>
              <input
                type="tel"
                className="adm-input"
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
              />
            </label>

            <label className="adm-field is-wide">
              <span>WhatsApp</span>
              <input
                type="tel"
                className="adm-input"
                value={contact.whatsapp}
                onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })}
                placeholder="+91 XXXXX XXXXX"
              />
            </label>

            <label className="adm-field is-wide">
              <span>Email</span>
              <input
                type="email"
                className="adm-input"
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                placeholder="info@example.com"
              />
            </label>

            <label className="adm-field is-wide">
              <span>Address</span>
              <textarea
                className="adm-input"
                value={contact.address}
                onChange={(e) => setContact({ ...contact, address: e.target.value })}
                placeholder="Full address"
                rows={3}
              />
            </label>

            <label className="adm-field is-wide">
              <span>Google Maps link</span>
              <input
                type="url"
                className="adm-input"
                value={contact.map_link ?? ""}
                onChange={(e) => setContact({ ...contact, map_link: e.target.value })}
                placeholder="https://maps.app.goo.gl/…  (Share → Copy link on Google Maps)"
              />
              <small className="adm-hint">Opens when visitors click the Location on the Contact page. Search the office on Google Maps, open its place page, then Share → Copy link. Do not copy a link from the Directions screen, it opens as a route.</small>
            </label>

            <label className="adm-field is-wide">
              <span>Hours</span>
              <textarea
                className="adm-input"
                value={contact.hours}
                onChange={(e) => setContact({ ...contact, hours: e.target.value })}
                placeholder="e.g. Monday - Friday: 9:00 AM - 6:00 PM"
                rows={3}
              />
            </label>

            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="adm-btn is-primary">
                Save changes
              </button>
              <button type="button" className="adm-btn" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
