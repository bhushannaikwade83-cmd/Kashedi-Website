"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/fx/Icon";
import { ConfirmDialog, Dropzone, ErrorBanner, PageHeader, StatusBadge, useToast } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";

interface Villa {
  id: string;
  name: string;
  size: string;
  price: string;
  orientation: string;
  status: "available" | "booked" | "reserved";
  description: string;
  amenities: string[];
  photos: string[];
}

type VillaForm = Omit<Villa, "id">;

const API_BASE = "https://api1.digitrixmedia.com/KASHEDI/api/villas.php";
const MAX_PHOTOS = 6;
const statuses: Villa["status"][] = ["available", "reserved", "booked"];

const emptyForm: VillaForm = {
  name: "",
  size: "",
  price: "",
  orientation: "",
  status: "available",
  description: "",
  amenities: [],
  photos: [],
};

export default function VillasManagementPage() {
  const router = useRouter();
  const notify = useToast();
  const [villas, setVillas] = useState<Villa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<VillaForm>(emptyForm);
  const [highlights, setHighlights] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Villa | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Load villas from API
  const loadVillas = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}`);
      const result = await response.json();

      if (result.error) {
        setError(result.error);
        setVillas([]);
      } else {
        setVillas(result.data || []);
      }
    } catch (err) {
      console.error("Failed to load villas:", err);
      setError("Failed to load villas. Check if API is running at " + API_BASE);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("admin_token")) {
      router.push("/admin/login");
      return;
    }
    loadVillas();
  }, [router]);

  // Close the form with Escape.
  useEffect(() => {
    if (!showForm) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowForm(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForm]);

  const openNew = () => {
    setFormData(emptyForm);
    setHighlights("");
    setEditingId(null);
    setShowForm(true);
  };

  const handleEditVilla = (villa: Villa) => {
    setFormData({
      name: villa.name,
      size: villa.size,
      price: villa.price,
      orientation: villa.orientation,
      status: villa.status,
      description: villa.description,
      amenities: villa.amenities || [],
      photos: villa.photos || [], // Load existing photos
    });
    setHighlights((villa.amenities || []).join(", "));
    setEditingId(villa.id);
    setShowForm(true);
  };

  const handlePhotoUpload = async (files: File[]) => {
    const existingPhotosCount = formData.photos.length;
    const remainingSlots = MAX_PHOTOS - existingPhotosCount;

    if (files.length > remainingSlots) {
      notify("error", `Only ${remainingSlots} more photo${remainingSlots === 1 ? "" : "s"} can be added (max ${MAX_PHOTOS}).`);
    }

    const fileArray = files.slice(0, remainingSlots);
    const uploadedPhotos: string[] = [];
    setUploading(true);

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];

      try {
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });

        const response = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/upload-photo.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            photo: base64,
            villa_id: editingId || "temp",
            photo_index: existingPhotosCount + i,
          }),
        });

        const data = await response.json();

        if (response.ok && data.photo_url) {
          uploadedPhotos.push(data.photo_url);
        } else {
          console.error(`Photo ${i + 1} failed:`, data);
        }
      } catch (err) {
        console.error(`Error on photo ${i + 1}:`, err);
      }
    }

    setUploading(false);

    if (uploadedPhotos.length > 0) {
      setFormData((current) => ({ ...current, photos: [...current.photos, ...uploadedPhotos] }));
      notify("success", `${uploadedPhotos.length} photo${uploadedPhotos.length === 1 ? "" : "s"} uploaded.`);
    } else if (fileArray.length > 0) {
      notify("error", "No photos were uploaded. Please try again.");
    }
  };

  const handleRemovePhoto = async (photo: string, idx: number) => {
    // If editing existing villa and photo is from server (URL), delete from server
    if (editingId && photo.startsWith("http")) {
      try {
        await fetch("https://api1.digitrixmedia.com/KASHEDI/api/delete-photo.php", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            villa_id: editingId,
            photo_index: idx,
          }),
        });
      } catch (err) {
        console.error("Photo delete error:", err);
      }
    }
    // Remove from preview
    setFormData((current) => ({ ...current, photos: current.photos.filter((_, i) => i !== idx) }));
  };

  const handleAddVilla = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.size || !formData.price) {
      setError("Please fill in all required fields");
      return;
    }

    try {
      setError(null);
      setSaving(true);
      const amenities = highlights
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (editingId) {
        // Update existing villa
        const response = await fetch(`${API_BASE}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            amenities,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to update villa");
        }
      } else {
        // Create new villa
        const response = await fetch(`${API_BASE}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: `V${Date.now()}`,
            ...formData,
            amenities,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to create villa");
        }
      }

      // Reload villas from API
      await loadVillas();

      notify("success", editingId ? "Villa updated." : "Villa added.");
      setFormData(emptyForm);
      setHighlights("");
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save villa";
      setError(message);
      notify("error", message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVilla = async (id: string) => {
    try {
      setError(null);
      setDeleting(true);
      const response = await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete villa");
      }

      // Reload villas from API
      await loadVillas();
      notify("success", "Villa deleted.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete villa";
      setError(message);
      notify("error", message);
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const slotsLeft = MAX_PHOTOS - formData.photos.length;

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Residences"
        title="Villas Manager"
        description={
          loading ? "Loading villas…" : `${villas.length} villa${villas.length === 1 ? "" : "s"} shown on the website.`
        }
      >
        <button type="button" className="adm-btn is-primary" onClick={openNew}>
          <Icon name="plus" size={16} />
          Add villa
        </button>
      </PageHeader>

      {error && !showForm && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {loading ? (
        <div className="adm-cards" aria-busy="true" aria-label="Loading villas">
          {[0, 1, 2].map((item) => (
            <div key={item} className="adm-skeleton" style={{ height: 420 }} />
          ))}
        </div>
      ) : villas.length === 0 ? (
        <div className="adm-empty">
          <Icon name="home" size={30} />
          <b>No villas yet</b>
          <p>Add your first villa and it will appear on the website straight away.</p>
          <button type="button" className="adm-btn is-primary" onClick={openNew}>
            <Icon name="plus" size={16} />
            Add villa
          </button>
        </div>
      ) : (
        <div className="adm-cards adm-stagger">
          {villas.map((villa, index) => (
            <article
              key={villa.id}
              className="adm-card adm-item is-hover adm-glow"
              style={{ "--i": index } as React.CSSProperties}
              onPointerMove={trackPointer}
            >
              <div className="adm-item-media">
                {villa.photos && villa.photos.length > 0 ? (
                  <img src={villa.photos[0]} alt={villa.name} loading="lazy" />
                ) : (
                  <span className="adm-item-empty">
                    <Icon name="image" size={28} />
                  </span>
                )}
                <StatusBadge status={villa.status} />
                <span className="adm-item-count">
                  <Icon name="image" size={14} />
                  {villa.photos?.length ?? 0} / {MAX_PHOTOS}
                </span>
              </div>
              <div className="adm-item-body">
                <h3>{villa.name}</h3>
                {villa.description && <p className="adm-item-desc">{villa.description}</p>}
                <div className="adm-facts">
                  <div>
                    <small>Size</small>
                    <b>{villa.size || "—"}</b>
                  </div>
                  <div>
                    <small>Price</small>
                    <b>₹ {villa.price || "—"}</b>
                  </div>
                  <div>
                    <small>Facing</small>
                    <b>{villa.orientation || "—"}</b>
                  </div>
                </div>
                <div className="adm-item-actions">
                  <button type="button" className="adm-btn is-small" onClick={() => handleEditVilla(villa)}>
                    <Icon name="edit" size={14} />
                    Edit
                  </button>
                  <button type="button" className="adm-btn is-small is-danger" onClick={() => setPendingDelete(villa)}>
                    <Icon name="trash" size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <>
          <div className="adm-overlay" onClick={() => setShowForm(false)} />
          <form
            className="adm-drawer"
            onSubmit={handleAddVilla}
            role="dialog"
            aria-modal="true"
            aria-labelledby="villa-form-title"
            data-lenis-prevent
          >
            <div className="adm-drawer-head">
              <div>
                <p className="adm-eyebrow">{editingId ? "Editing" : "New residence"}</p>
                <h2 id="villa-form-title">{editingId ? "Edit villa" : "Add villa"}</h2>
              </div>
              <button type="button" className="adm-icon-btn" onClick={() => setShowForm(false)} aria-label="Close form">
                <Icon name="close" />
              </button>
            </div>

            <div className="adm-drawer-body">
              {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

              <div className="adm-form-grid">
                <label className="adm-field is-wide">
                  <span>
                    Villa name <i>*</i>
                  </span>
                  <input
                    type="text"
                    className="adm-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ridge Villa"
                    autoFocus
                  />
                </label>

                <label className="adm-field">
                  <span>
                    Size <i>*</i>
                  </span>
                  <input
                    type="text"
                    className="adm-input"
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                    placeholder="e.g. 4500 sq ft"
                  />
                </label>

                <label className="adm-field">
                  <span>
                    Price <i>*</i>
                  </span>
                  <input
                    type="text"
                    className="adm-input"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="e.g. 5 Cr"
                  />
                </label>

                <label className="adm-field">
                  <span>Orientation</span>
                  <input
                    type="text"
                    className="adm-input"
                    value={formData.orientation}
                    onChange={(e) => setFormData({ ...formData, orientation: e.target.value })}
                    placeholder="e.g. East"
                  />
                </label>

                <div className="adm-field">
                  <span>Status</span>
                  <div className="adm-segment" role="group" aria-label="Status">
                    {statuses.map((status) => (
                      <button
                        type="button"
                        key={status}
                        className={formData.status === status ? "is-active" : ""}
                        aria-pressed={formData.status === status}
                        onClick={() => setFormData({ ...formData, status })}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="adm-field is-wide">
                  <span>
                    Photos ({formData.photos.length} of {MAX_PHOTOS})
                  </span>
                  <Dropzone
                    multiple
                    disabled={slotsLeft <= 0 || uploading}
                    title={uploading ? "Uploading photos…" : slotsLeft > 0 ? "Drop photos here or click to choose" : "Photo limit reached"}
                    hint={
                      slotsLeft > 0
                        ? `You can add ${slotsLeft} more (max ${MAX_PHOTOS} total). The first photo is the cover.`
                        : "Remove a photo to add another."
                    }
                    onFiles={handlePhotoUpload}
                  />
                  {formData.photos.length > 0 && (
                    <div className="adm-photos">
                      {formData.photos.map((photo, idx) => (
                        <div key={photo} className="adm-photo">
                          <img src={photo} alt={`Photo ${idx + 1}`} />
                          <span>{idx === 0 ? "Cover" : idx + 1}</span>
                          <button type="button" onClick={() => handleRemovePhoto(photo, idx)} aria-label={`Remove photo ${idx + 1}`}>
                            <Icon name="close" size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label className="adm-field is-wide">
                  <span>Highlights</span>
                  <input
                    type="text"
                    className="adm-input"
                    value={highlights}
                    onChange={(e) => setHighlights(e.target.value)}
                    placeholder="Private pool, Valley view, Garden — separate with commas"
                  />
                </label>

                <label className="adm-field is-wide">
                  <span>Description</span>
                  <textarea
                    className="adm-input"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="A few lines about this villa"
                  />
                </label>
              </div>
            </div>

            <div className="adm-drawer-foot">
              <button type="button" className="adm-btn" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="adm-btn is-primary" disabled={saving || uploading}>
                {saving ? <span className="adm-spin" /> : <Icon name="check" size={16} />}
                {saving ? "Saving…" : editingId ? "Update villa" : "Add villa"}
              </button>
            </div>
          </form>
        </>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete this villa?"
          message={`"${pendingDelete.name}" and its photos will be removed from the website. This cannot be undone.`}
          confirmLabel="Delete villa"
          busy={deleting}
          onConfirm={() => handleDeleteVilla(pendingDelete.id)}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
