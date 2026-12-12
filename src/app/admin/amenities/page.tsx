"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/fx/Icon";
import { ConfirmDialog, Dropzone, ErrorBanner, PageHeader, useToast } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";

interface AmenityOption {
  id: number;
  label: string;
}

interface PhotoWithAmenities {
  id: number;
  title: string;
  photo_url: string;
  description: string;
  amenities: Array<{ id: string; label: string }>;
}

const PHOTOS_API = "https://api1.digitrixmedia.com/KASHEDI/api/amenity-photos-api.php";

export default function AmenitiesAdminPage() {
  const notify = useToast();
  const [amenityOptions, setAmenityOptions] = useState<AmenityOption[]>([]);
  const [photos, setPhotos] = useState<PhotoWithAmenities[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PhotoWithAmenities | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);

        const amenitiesRes = await fetch(`https://api1.digitrixmedia.com/KASHEDI/api/amenities.php?t=${Date.now()}`, { cache: "no-store" });
        if (amenitiesRes.ok) {
          const amenities = await amenitiesRes.json();
          setAmenityOptions(amenities);
        } else {
          console.error("Amenities fetch failed:", amenitiesRes.status);
        }

        const photosRes = await fetch(`${PHOTOS_API}?t=${Date.now()}`, { cache: "no-store" });
        if (photosRes.ok) {
          const photoData = await photosRes.json();
          setPhotos(photoData);
        } else {
          const errorText = await photosRes.text();
          console.error("Photos fetch failed:", photosRes.status, errorText);
          setError("Failed to fetch photos: " + photosRes.status);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
        setError(String(error));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Free the preview image when it is replaced or the page closes.
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const compressImage = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let { width, height } = img;

          // Scale down if needed
          if (width > 1920) {
            height = (height * 1920) / width;
            width = 1920;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);

          // Compress to JPEG with quality 0.7
          canvas.toBlob(
            (blob) => {
              const compressed = new File([blob!], file.name.replace(/\.[^.]+$/, ".jpg"), {
                type: "image/jpeg",
              });
              resolve(compressed);
            },
            "image/jpeg",
            0.7
          );
        };
      };
    });
  };

  const handleFiles = async (files: File[]) => {
    const selectedFile = files[0];
    if (!selectedFile) return;
    const compressed = await compressImage(selectedFile);
    setFile(compressed);
    setPreview(URL.createObjectURL(compressed));
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
  };

  const handleAmenityToggle = (amenityId: number) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenityId) ? prev.filter((id) => id !== amenityId) : [...prev, amenityId]
    );
  };

  const handleUpload = async () => {
    if (!file || selectedAmenities.length === 0) {
      notify("error", "Please select a photo and at least one amenity.");
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("amenity_ids", JSON.stringify(selectedAmenities));
    formData.append("description", description);

    try {
      const response = await fetch(PHOTOS_API, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        notify("success", `Photo uploaded with ${selectedAmenities.length} amenities.`);

        clearFile();
        setTitle("");
        setSelectedAmenities([]);
        setDescription("");

        const photosRes = await fetch(`${PHOTOS_API}?t=${Date.now()}`, { cache: "no-store" });
        if (photosRes.ok) {
          const photoData = await photosRes.json();
          setPhotos(photoData);
        }
      } else {
        notify("error", "Upload failed. Please try again.");
      }
    } catch (error) {
      notify("error", "Error uploading photo.");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    setDeleting(true);
    try {
      const response = await fetch(PHOTOS_API, {
        method: "DELETE",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `photo_id=${photoId}`,
      });

      if (response.ok) {
        notify("success", "Photo deleted.");
        setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      } else {
        notify("error", "Delete failed.");
      }
    } catch (error) {
      notify("error", "Error deleting photo.");
      console.error(error);
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const shownOptions = amenityOptions.filter((option) => option.label.toLowerCase().includes(search.trim().toLowerCase()));
  const canUpload = Boolean(file) && selectedAmenities.length > 0 && !uploading;

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Lifestyle"
        title="Amenity Photos"
        description="Upload a photo, choose the amenities it shows, and it appears on the amenities page."
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="adm-split">
        <div className="adm-card is-padded adm-sticky">
          <div className="adm-card-title">
            <h2>New photo</h2>
            <span className="adm-badge" data-tone="amber">
              {selectedAmenities.length} selected
            </span>
          </div>

          <div style={{ display: "grid", gap: 16 }}>
            {preview ? (
              <div className="adm-photo" style={{ aspectRatio: "16 / 10" }}>
                <img src={preview} alt="Selected photo preview" />
                <span>Ready to upload</span>
                <button type="button" onClick={clearFile} aria-label="Remove selected photo">
                  <Icon name="close" size={13} />
                </button>
              </div>
            ) : (
              <Dropzone
                title="Drop a photo here or click to choose"
                hint="Large photos are resized automatically before upload."
                onFiles={handleFiles}
              />
            )}

            <label className="adm-field">
              <span>Title</span>
              <input
                type="text"
                className="adm-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Grand Clubhouse"
              />
            </label>

            <label className="adm-field">
              <span>Description</span>
              <textarea
                className="adm-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A few lines shown beside the photo"
              />
            </label>

            <div className="adm-field">
              <span>
                Amenities in this photo <i>*</i>
              </span>
              <input
                type="search"
                className="adm-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search amenities"
                aria-label="Search amenities"
                style={{ marginBottom: 12 }}
              />
              <div className="adm-chips" data-lenis-prevent>
                {shownOptions.map((amenity) => {
                  const active = selectedAmenities.includes(amenity.id);
                  return (
                    <button
                      type="button"
                      key={amenity.id}
                      className={`adm-chip ${active ? "is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => handleAmenityToggle(amenity.id)}
                    >
                      {active && <Icon name="check" size={13} />}
                      {amenity.label}
                    </button>
                  );
                })}
                {!loading && shownOptions.length === 0 && (
                  <p style={{ color: "var(--adm-mute)" }}>No amenities match your search.</p>
                )}
              </div>
            </div>

            <button type="button" className="adm-btn is-primary" onClick={handleUpload} disabled={!canUpload}>
              {uploading ? <span className="adm-spin" /> : <Icon name="upload" size={16} />}
              {uploading ? "Uploading…" : "Upload photo"}
            </button>
          </div>
        </div>

        <div>
          {loading ? (
            <div className="adm-cards" aria-busy="true" aria-label="Loading photos">
              {[0, 1].map((item) => (
                <div key={item} className="adm-skeleton" style={{ height: 320 }} />
              ))}
            </div>
          ) : photos.length === 0 ? (
            <div className="adm-empty">
              <Icon name="image" size={30} />
              <b>No amenity photos yet</b>
              <p>Upload the first one using the form.</p>
            </div>
          ) : (
            <div className="adm-cards adm-stagger">
              {photos.map((photo, index) => (
                <article
                  key={photo.id}
                  className="adm-card adm-item is-hover adm-glow"
                  style={{ "--i": index } as React.CSSProperties}
                  onPointerMove={trackPointer}
                >
                  <div className="adm-item-media">
                    <img src={photo.photo_url} alt={photo.title || "Amenity photo"} loading="lazy" />
                    <span className="adm-item-count">
                      <Icon name="sparkle" size={14} />
                      {photo.amenities?.length ?? 0} amenities
                    </span>
                  </div>
                  <div className="adm-item-body">
                    <h3>{photo.title || photo.amenities?.[0]?.label || "Untitled photo"}</h3>
                    {photo.description && <p className="adm-item-desc">{photo.description}</p>}
                    {photo.amenities?.length > 0 && (
                      <div className="adm-tags">
                        {photo.amenities.map((amenity) => (
                          <span key={amenity.id}>{amenity.label}</span>
                        ))}
                      </div>
                    )}
                    <div className="adm-item-actions">
                      <button type="button" className="adm-btn is-small is-danger" onClick={() => setPendingDelete(photo)}>
                        <Icon name="trash" size={14} />
                        Delete photo
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Delete this photo?"
          message="It will be removed from the amenities page. This cannot be undone."
          confirmLabel="Delete photo"
          busy={deleting}
          onConfirm={() => handleDeletePhoto(pendingDelete.id)}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
