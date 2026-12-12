"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/fx/Icon";
import { ConfirmDialog, Dropzone, ErrorBanner, PageHeader, useToast } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";
import { withViews } from "@/lib/lookAroundApi";

interface LocationImage {
  id: number;
  image_url: string;
  alt_text?: string;
  display_order: number;
}

interface Location {
  id: number;
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  description: string;
  still_image: string;
  chapters: number;
  created_at: string;
  images?: LocationImage[];
}

const API = "https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php";
const VIEW_LABELS = [
  { title: "View 1 · Opening", hint: "The wide view, seen first through the binoculars." },
  { title: "View 2 · Approach", hint: "A closer view as the visitor scrolls on." },
  { title: "View 3 · Arrival", hint: "The closest view that ends the journey." },
];

// Built-in locations whose scroll view is pre-rendered footage, not 3 uploaded photos.
const FOOTAGE_SLUGS = ["pratapgad-fort"];

const emptyForm = { name: "", kicker: "", tagline: "", description: "" };

/** Shrinks a photo before upload so it fits the server's upload limit. */
function resizeToBlob(file: File, maxSide = 1920, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not process that photo."))), "image/jpeg", quality);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That file could not be read as a photo."));
    };
    img.src = url;
  });
}

const viewUrls = (loc: Location): string[] =>
  (loc.images ?? [])
    .filter((i) => i.display_order >= 1 && i.display_order <= 3)
    .sort((a, b) => a.display_order - b.display_order)
    .map((i) => i.image_url);

const generateSlug = (name: string) =>
  name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

export default function LookAroundAdminPage() {
  const notify = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Location | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  // The three views: a newly chosen file, or the URL already saved for that slot.
  const [files, setFiles] = useState<Array<File | null>>([null, null, null]);
  const [previews, setPreviews] = useState<Array<string | null>>([null, null, null]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Location | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLocations = async () => {
    try {
      setError(null);
      const response = await fetch(`${API}?action=list&_t=${Date.now()}`, { cache: "no-store" });
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setLocations(await withViews<Location>(data.data));
      } else {
        setError("Failed to fetch locations: " + JSON.stringify(data));
      }
    } catch (err) {
      setError("API Error: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const resetForm = () => {
    setEditing(null);
    setFormData(emptyForm);
    setFiles([null, null, null]);
    setPreviews([null, null, null]);
  };

  const setView = (slot: number, file: File | null, preview: string | null) => {
    setFiles((cur) => cur.map((f, i) => (i === slot ? file : f)));
    setPreviews((cur) => cur.map((p, i) => (i === slot ? preview : p)));
  };

  const handleEdit = (location: Location) => {
    setEditing(location);
    setFormData({
      name: location.name,
      kicker: location.kicker || "",
      tagline: location.tagline || "",
      description: location.description || "",
    });
    const urls = viewUrls(location);
    setFiles([null, null, null]);
    setPreviews([urls[0] ?? null, urls[1] ?? null, urls[2] ?? null]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseView = (slot: number, picked: File[]) => {
    const file = picked[0];
    if (!file) return;
    setView(slot, file, URL.createObjectURL(file));
  };

  const uploadViews = async (locationId: number) => {
    const fd = new FormData();
    fd.append("location_id", String(locationId));
    for (let i = 0; i < 3; i++) {
      const file = files[i];
      if (file) fd.append(`view_${i + 1}`, await resizeToBlob(file), `view${i + 1}.jpg`);
    }
    const res = await fetch(`${API}?action=set-views`, { method: "POST", body: fd });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Photo upload failed");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing && previews.some((p) => !p)) {
      notify("error", "Add all 3 photos — the scroll view is built from them.");
      return;
    }
    // When editing, a slot that already had a saved photo can be replaced but not left empty.
    if (editing && !usesFootage) {
      const saved = viewUrls(editing);
      if (saved.some((_, slot) => !previews[slot])) {
        notify("error", "Choose a replacement photo for the one you removed (or press Cancel).");
        return;
      }
    }
    setSaving(true);
    try {
      if (editing) {
        const res = await fetch(`${API}?action=update`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, id: editing.id }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || "Could not save changes");
        if (!usesFootage && files.some(Boolean)) await uploadViews(editing.id);
        notify("success", "Location updated.");
      } else {
        const res = await fetch(`${API}?action=create`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, slug: generateSlug(formData.name), chapters: 3 }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || "Could not create location");
        try {
          await uploadViews(data.id);
        } catch (err) {
          // don't leave a location without its views
          await fetch(`${API}?action=delete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: data.id }),
          });
          throw err;
        }
        notify("success", "Location created — its scroll view is ready.");
      }
      resetForm();
      fetchLocations();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Could not save location");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLocation = async (locationId: number) => {
    setDeleting(true);
    try {
      const response = await fetch(`${API}?action=delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: locationId }),
      });
      const data = await response.json();
      if (data.success) {
        notify("success", "Location deleted.");
        fetchLocations();
      } else {
        notify("error", "Delete failed.");
      }
    } catch {
      notify("error", "Error deleting location.");
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const usesFootage = !!editing && FOOTAGE_SLUGS.includes(editing.slug);
  const allViews = previews.every(Boolean);

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Experience"
        title="Look Around Locations"
        description="Add 3 photos of a vantage point and the website builds its scroll-through binocular view automatically."
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="adm-split">
        <div className="adm-card is-padded adm-sticky">
          <div className="adm-card-title">
            <h2>{editing ? "Edit location" : "New location"}</h2>
            {!usesFootage && (
              <span className="adm-badge" data-tone={allViews ? "green" : "amber"}>
                {previews.filter(Boolean).length} / 3 photos
              </span>
            )}
          </div>

          <form onSubmit={handleSave} style={{ display: "grid", gap: 16 }}>
            {usesFootage ? (
              <p className="adm-hint">
                This view uses pre-rendered footage, so it has no photos to manage here. You can edit its text below.
              </p>
            ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {VIEW_LABELS.map((label, slot) => (
                <div key={slot} className="adm-field">
                  <span>{label.title} *</span>
                  {previews[slot] ? (
                    <div className="adm-photo" style={{ aspectRatio: "16 / 9" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={previews[slot]!} alt={label.title} />
                      <span>{files[slot] ? "New photo" : "Saved"}</span>
                      <button
                        type="button"
                        onClick={() => setView(slot, null, null)}
                        aria-label={`Remove ${label.title}`}
                      >
                        <Icon name="close" size={13} />
                      </button>
                    </div>
                  ) : (
                    <Dropzone title="Drop a photo or click" hint={label.hint} onFiles={(f) => chooseView(slot, f)} />
                  )}
                </div>
              ))}
            </div>
            )}

            <label className="adm-field">
              <span>Name *</span>
              <input
                type="text"
                className="adm-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Pratapgad Fort"
                required
              />
            </label>

            <label className="adm-field">
              <span>Small label</span>
              <input
                type="text"
                className="adm-input"
                value={formData.kicker}
                onChange={(e) => setFormData({ ...formData, kicker: e.target.value })}
                placeholder="e.g. Sahyadri Range"
              />
            </label>

            <label className="adm-field">
              <span>Tagline</span>
              <input
                type="text"
                className="adm-input"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                placeholder="Short line shown over the first view"
              />
            </label>

            <label className="adm-field">
              <span>Description</span>
              <textarea
                className="adm-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Shown at the end of the scroll view"
              />
            </label>

            {editing && !usesFootage && !allViews && (
              <p className="adm-hint">
                You are editing &ldquo;{editing.name}&rdquo;. Saving updates this location only. Add all 3 photos to build its scroll view.
              </p>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="adm-btn is-primary" disabled={saving || (!editing && !allViews)}>
                {saving ? (
                  <>
                    <span className="adm-spin" />
                    Building view…
                  </>
                ) : editing ? (
                  "Update location"
                ) : (
                  "Create location"
                )}
              </button>
              {editing && (
                <button type="button" className="adm-btn" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div>
          {loading ? (
            <div className="adm-cards" aria-busy="true" aria-label="Loading locations">
              {[0, 1].map((item) => (
                <div key={item} className="adm-skeleton" style={{ height: 320 }} />
              ))}
            </div>
          ) : locations.length === 0 ? (
            <div className="adm-empty">
              <Icon name="eye" size={30} />
              <b>No locations yet</b>
              <p>Add 3 photos and a name using the form.</p>
            </div>
          ) : (
            <div className="adm-cards adm-stagger">
              {locations.map((loc, index) => {
                const views = viewUrls(loc);
                const ready = FOOTAGE_SLUGS.includes(loc.slug) || views.length >= 3;
                return (
                  <article
                    key={loc.id}
                    className="adm-card adm-item is-hover adm-glow"
                    style={{ "--i": index } as React.CSSProperties}
                    onPointerMove={trackPointer}
                  >
                    {(views[0] || loc.still_image) && (
                      <div className="adm-item-media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={views[0] || loc.still_image} alt={loc.name} loading="lazy" />
                        <span className="adm-badge" data-tone={ready ? "green" : "amber"}>
                          {ready ? "Scroll view ready" : `${views.length}/3 photos`}
                        </span>
                      </div>
                    )}
                    <div className="adm-item-body">
                      <h3>{loc.name}</h3>
                      {loc.tagline && <p className="adm-item-desc">{loc.tagline}</p>}
                      {loc.description && <p className="adm-item-desc">{loc.description}</p>}
                      {!ready && (
                        <p className="adm-hint">Press Edit and add all 3 photos to build its scroll view.</p>
                      )}
                      <div className="adm-item-actions">
                        {ready && (
                          <a href={`/look-around/${loc.slug}`} target="_blank" rel="noreferrer" className="adm-btn is-small">
                            <Icon name="external" size={14} />
                            View
                          </a>
                        )}
                        <button type="button" className="adm-btn is-small" onClick={() => handleEdit(loc)}>
                          <Icon name="edit" size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="adm-btn is-small is-danger"
                          onClick={() => setPendingDelete(loc)}
                        >
                          <Icon name="trash" size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Delete this location?"
          message="It will be removed from the Look Around page. This cannot be undone."
          confirmLabel="Delete location"
          busy={deleting}
          onConfirm={() => handleDeleteLocation(pendingDelete.id)}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
