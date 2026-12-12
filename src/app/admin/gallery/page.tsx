"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/fx/Icon";
import { ConfirmDialog, Dropzone, ErrorBanner, PageHeader, useToast } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";
import { fileToPhoto } from "@/lib/siteContent";

interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  span: "wide" | "tall" | "square";
  uploadDate: string;
}

const formatDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

/** Picture with a quiet placeholder when the file is not on the site yet. */
function GalleryThumb({ src, alt }: { src: string; alt: string }) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    return (
      <span className="adm-item-empty">
        <Icon name="image" size={30} />
        Image file not found
      </span>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setMissing(true)} />;
}

export default function GalleryManagementPage() {
  const notify = useToast();
  const [galleries, setGalleries] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [photo, setPhoto] = useState("");
  const [altText, setAltText] = useState("");
  const [span, setSpan] = useState<GalleryItem["span"]>("square");
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<GalleryItem | null>(null);

  const loadGallery = async () => {
    try {
      const response = await fetch("/api/admin-content?action=gallery-list", { cache: "no-store" });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to load gallery");
      setGalleries(data.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load gallery");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const closeForm = () => {
    setPhoto("");
    setAltText("");
    setSpan("square");
    setShowUploadForm(false);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo || !altText.trim()) return;

    setSaving(true);
    try {
      const response = await fetch("/api/admin-content?action=gallery-add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo, alt: altText.trim(), span }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Upload failed");
      closeForm();
      await loadGallery();
      notify("success", "Image added to the gallery.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch("/api/admin-content?action=gallery-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Delete failed");
      await loadGallery();
      notify("success", "Image removed.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Delete failed");
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Media"
        title="Gallery"
        description={`${galleries.length} ${galleries.length === 1 ? "image" : "images"} in the gallery.`}
      >
        <button type="button" className="adm-btn is-primary" onClick={() => setShowUploadForm(true)}>
          <Icon name="plus" size={16} />
          Add image
        </button>
      </PageHeader>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {loading ? (
        <div className="adm-empty"><p>Loading gallery…</p></div>
      ) : galleries.length === 0 ? (
        <div className="adm-empty">
          <Icon name="image" size={30} />
          <p>No images yet. Add your first one.</p>
          <button type="button" className="adm-btn is-primary" onClick={() => setShowUploadForm(true)}>
            <Icon name="plus" size={16} />
            Add image
          </button>
        </div>
      ) : (
        <div className="adm-cards adm-stagger">
          {galleries.map((item, index) => (
            <article
              key={item.id}
              className="adm-card adm-item is-hover adm-glow"
              style={{ "--i": index } as React.CSSProperties}
              onPointerMove={trackPointer}
            >
              <div className="adm-item-media">
                <GalleryThumb src={item.src} alt={item.alt} />
                <span className="adm-badge" data-tone="gold">
                  {item.span}
                </span>
              </div>
              <div className="adm-item-body">
                <h3>{item.alt}</h3>
                <div className="adm-meta" style={{ marginTop: 10 }}>
                  <span>
                    <Icon name="image" size={14} />
                    {item.src}
                  </span>
                  <span>
                    <Icon name="calendar" size={14} />
                    {formatDate(item.uploadDate)}
                  </span>
                </div>
                <div className="adm-item-actions">
                  <button type="button" className="adm-btn is-small is-danger" onClick={() => setPendingDelete(item)}>
                    <Icon name="trash" size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showUploadForm && (
        <>
          <div className="adm-overlay" onClick={closeForm} />
          <aside className="adm-drawer" role="dialog" aria-modal="true" aria-labelledby="gallery-form-title">
            <div className="adm-drawer-head">
              <div>
                <p className="adm-eyebrow">Gallery</p>
                <h2 id="gallery-form-title">Upload New Image</h2>
              </div>
              <button type="button" className="adm-icon-btn" onClick={closeForm} aria-label="Close">
                <Icon name="close" />
              </button>
            </div>
            <form onSubmit={handleUpload} style={{ display: "contents" }}>
              <div className="adm-drawer-body" data-lenis-prevent>
                <div className="adm-stack">
                  <div className="adm-field">
                    <span>
                      Image <i>*</i>
                    </span>
                    {photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="Preview" style={{ maxWidth: "100%", maxHeight: 180, borderRadius: 8, marginBottom: 10 }} />
                    )}
                    <Dropzone
                      title={photo ? "Replace image" : "Click or drop an image here"}
                      hint="JPG or PNG. Large images are resized automatically."
                      onFiles={async (files) => {
                        const file = files[0];
                        if (!file) return;
                        try {
                          setPhoto(await fileToPhoto(file, 1600, 0.8));
                        } catch (err) {
                          notify("error", err instanceof Error ? err.message : "Could not read that image.");
                        }
                      }}
                    />
                  </div>
                  <label className="adm-field">
                    <span>
                      Description <i>*</i>
                    </span>
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="Describe the image..."
                      value={altText}
                      onChange={(e) => setAltText(e.target.value)}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Layout</span>
                    <select className="adm-input" value={span} onChange={(e) => setSpan(e.target.value as GalleryItem["span"])}>
                      <option value="square">Square</option>
                      <option value="wide">Wide</option>
                      <option value="tall">Tall</option>
                    </select>
                  </label>
                </div>
              </div>
              <div className="adm-drawer-foot">
                <button type="button" className="adm-btn" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="adm-btn is-primary" disabled={!photo || !altText.trim() || saving}>
                  <Icon name="upload" size={16} />
                  {saving ? "Uploading…" : "Upload image"}
                </button>
              </div>
            </form>
          </aside>
        </>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete this image?"
          message={`"${pendingDelete.alt}" will be removed from the gallery.`}
          confirmLabel="Delete image"
          onConfirm={() => handleDelete(pendingDelete.id)}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
