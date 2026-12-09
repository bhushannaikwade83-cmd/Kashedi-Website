"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/fx/Icon";
import { Dropzone, PageHeader, useToast } from "@/components/admin/AdminUI";
import { fileToPhoto, loadContent, saveContent, type SiteContent } from "@/lib/siteContent";

function Field({
  label,
  value,
  onChange,
  long = false,
  wide = true,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  long?: boolean;
  wide?: boolean;
  placeholder?: string;
}) {
  return (
    <label className={`adm-field ${wide ? "is-wide" : ""}`}>
      <span>{label}</span>
      {long ? (
        <textarea className="adm-input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="adm-input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function PhotoField({
  photo,
  onChange,
  onError,
}: {
  photo: string;
  onChange: (photo: string) => void;
  onError: (message: string) => void;
}) {
  return (
    <div className="adm-field is-wide">
      <span>Photo</span>
      {photo ? (
        <div className="adm-photos" style={{ marginTop: 0, marginBottom: 10 }}>
          <div className="adm-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="Current" />
            <button type="button" aria-label="Remove photo" onClick={() => onChange("")}>
              <Icon name="close" size={13} />
            </button>
          </div>
        </div>
      ) : null}
      <Dropzone
        title={photo ? "Replace photo" : "Click or drop a photo here"}
        hint="One photo"
        onFiles={async (files) => {
          const file = files[0];
          if (!file) return;
          try {
            onChange(await fileToPhoto(file, 1400, 0.72));
          } catch (error) {
            onError(error instanceof Error ? error.message : "That photo could not be added.");
          }
        }}
      />
    </div>
  );
}

export default function AdminSitePages() {
  const notify = useToast();
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);

  useEffect(() => {
    const loaded = loadContent();
    setSaved(loaded);
    setDraft(loaded);
  }, []);

  if (!draft || !saved) return null;
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);
  const look = draft.lookAround;

  const setLook = (patch: Partial<SiteContent["lookAround"]>) =>
    setDraft({ ...draft, lookAround: { ...look, ...patch } });

  const fail = (message: string) => notify("error", message);

  const save = () => {
    const next = { ...draft, progress: loadContent().progress };
    const error = saveContent(next);
    if (error) {
      notify("error", error);
      return;
    }
    setSaved(next);
    setDraft(next);
    notify("success", "Changes saved.");
  };

  return (
    <div className="adm-page">
      <PageHeader eyebrow="Website" title="Look Around" description="Manage vantage points and descriptions.">
        <Link href="/look-around" target="_blank" className="adm-btn">
          <Icon name="external" size={15} />
          View page
        </Link>
        <button type="button" className="adm-btn is-primary" onClick={save} disabled={!changed}>
          <Icon name="save" size={16} />
          Save changes
        </button>
      </PageHeader>

      <div className="adm-stack">
        <div className="adm-card is-padded">
          <div className="adm-card-title">
            <h2>Heading</h2>
          </div>
          <div className="adm-form-grid">
            <Field label="Heading" value={look.heading} onChange={(heading) => setLook({ heading })} />
            <Field label="Introduction" long value={look.intro} onChange={(intro) => setLook({ intro })} />
          </div>
        </div>

        {look.locations.map((place, i) => {
          const setPlace = (patch: Partial<typeof place>) =>
            setLook({ locations: look.locations.map((p, x) => (x === i ? { ...p, ...patch } : p)) });

          const handleStillImageChange = (stillImage: string) => {
            const finalImage = stillImage || "";
            setPlace({ stillImage: finalImage });
          };

          return (
            <div className="adm-card is-padded" key={place.slug}>
              <div className="adm-card-title">
                <h2>
                  Vantage point {i + 1} · {place.name}
                </h2>
              </div>
              <div className="adm-form-grid">
                <Field label="Name" wide={false} value={place.name} onChange={(name) => setPlace({ name })} />
                <Field label="Small label" wide={false} value={place.kicker} onChange={(kicker) => setPlace({ kicker })} />
                <Field label="Short line" value={place.tagline} onChange={(tagline) => setPlace({ tagline })} />
                <Field label="Description" long value={place.description} onChange={(description) => setPlace({ description })} />
                <PhotoField photo={place.stillImage} onChange={handleStillImageChange} onError={fail} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
