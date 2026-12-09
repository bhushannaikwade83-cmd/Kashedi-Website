"use client";

import { useState } from "react";
import { Icon } from "@/components/fx/Icon";
import { ConfirmDialog, PageHeader, useToast } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";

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
  const [galleries, setGalleries] = useState<GalleryItem[]>([
    {
      id: "1",
      src: "/gallery/img1.jpg",
      alt: "Mountain view",
      span: "wide",
      uploadDate: "2026-12-03",
    },
    {
      id: "2",
      src: "/gallery/img2.jpg",
      alt: "Villa exterior",
      span: "tall",
      uploadDate: "2026-12-02",
    },
  ]);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [fileName, setFileName] = useState("");
  const [altText, setAltText] = useState("");
  const [pendingDelete, setPendingDelete] = useState<GalleryItem | null>(null);

  const closeForm = () => {
    setFileName("");
    setAltText("");
    setShowUploadForm(false);
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName || !altText) return;

    const newItem: GalleryItem = {
      id: Date.now().toString(),
      src: `/gallery/${fileName}`,
      alt: altText,
      span: "square",
      uploadDate: new Date().toISOString().split("T")[0] ?? "",
    };

    setGalleries([newItem, ...galleries]);
    closeForm();
    notify("success", "Image added to the gallery.");
  };

  const handleDelete = (id: string) => {
    setGalleries(galleries.filter((item) => item.id !== id));
    setPendingDelete(null);
    notify("success", "Image removed.");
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

      {galleries.length === 0 ? (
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
                  <label className="adm-field">
                    <span>
                      Image file name <i>*</i>
                    </span>
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="e.g., villa-exterior.jpg"
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      autoFocus
                    />
                  </label>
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
                  <p className="adm-hint">
                    The file should already be in the site&apos;s <b>gallery</b> folder under this name.
                  </p>
                </div>
              </div>
              <div className="adm-drawer-foot">
                <button type="button" className="adm-btn" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="adm-btn is-primary" disabled={!fileName || !altText}>
                  <Icon name="upload" size={16} />
                  Upload image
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
