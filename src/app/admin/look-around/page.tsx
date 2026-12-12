"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/fx/Icon";
import { ConfirmDialog, Dropzone, ErrorBanner, PageHeader, useToast } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";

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

export default function LookAroundAdminPage() {
  const notify = useToast();
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Location | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    tagline: "",
    description: "",
    still_image: "",
  });
  const [createImageFile, setCreateImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Location | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const fetchLocations = async () => {
    try {
      setError(null);
      console.log("Fetching locations from API...");
      const timestamp = Date.now();
      const response = await fetch(`https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=list&_t=${timestamp}`);
      console.log("API Response status:", response.status);
      const data = await response.json();
      console.log("API Response data:", data);
      if (data.success && Array.isArray(data.data)) {
        console.log("Setting locations:", data.data.length);
        setLocations(data.data);
      } else {
        setError("Failed to fetch locations: " + JSON.stringify(data));
      }
    } catch (error) {
      console.error("Error fetching locations:", error);
      setError("API Error: " + String(error));
    } finally {
      setLoading(false);
    }
  };

  const clearFile = () => {
    setCreateImageFile(null);
    setPreview(null);
  };

  const handleFiles = (files: File[]) => {
    const selectedFile = files[0];
    if (!selectedFile) return;
    setCreateImageFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleEdit = (location: Location) => {
    setEditing(location);
    setFormData({
      name: location.name,
      tagline: location.tagline,
      description: location.description,
      still_image: location.still_image,
    });
    clearFile();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadingImage(true);

    try {
      let imageUrl = formData.still_image;

      // Helper to generate slug from name
      const generateSlug = (name: string) => {
        return name
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-');
      };

      // Upload image if file is selected and it's a new location
      if (createImageFile && !editing) {
        const formDataObj = new FormData();
        formDataObj.append("image", createImageFile);
        formDataObj.append("display_order", "0");

        // First create location without image to get the ID
        const payload = {
          ...formData,
          slug: generateSlug(formData.name),
          chapters: 3,
        };

        const createUrl = "https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=create";
        const createResponse = await fetch(createUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const createData = await createResponse.json();
        if (!createData.success) {
          notify("error", `Error: ${createData.error}`);
          setUploadingImage(false);
          return;
        }

        const locationId = createData.id;

        // Then upload image for that location
        formDataObj.set("location_id", locationId.toString());
        const uploadResponse = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=upload-image", {
          method: "POST",
          body: formDataObj,
        });

        const uploadData = await uploadResponse.json();
        if (uploadData.success) {
          imageUrl = uploadData.image_url;

          // Update location with image URL
          const updatePayload = {
            id: locationId,
            still_image: imageUrl,
          };

          const updateResponse = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=update", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatePayload),
          });

          const updateData = await updateResponse.json();
          if (updateData.success) {
            notify("success", "Location created successfully!");
          } else {
            notify("error", "Location created but image save failed");
          }
        } else {
          notify("error", "Location created but image upload failed");
        }
      } else if (editing) {
        // Replace the photo first, if a new one was chosen
        let editedImage = formData.still_image;
        if (createImageFile) {
          const fd = new FormData();
          fd.append("image", createImageFile);
          fd.append("display_order", "0");
          fd.append("location_id", String(editing.id));
          const uploadRes = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=upload-image", {
            method: "POST",
            body: fd,
          });
          const uploadJson = await uploadRes.json();
          if (!uploadJson.success) {
            notify("error", uploadJson.error || "Photo upload failed");
            setUploadingImage(false);
            return;
          }
          editedImage = uploadJson.image_url;
        }

        const updateUrl = "https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=update";
        const updateResponse = await fetch(updateUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData, still_image: editedImage, id: editing.id }),
        });

        const updateData = await updateResponse.json();
        if (!updateData.success) {
          notify("error", updateData.error || "Could not save changes");
          setUploadingImage(false);
          return;
        }
        notify("success", "Location updated.");
      }
      setFormData({ name: "", tagline: "", description: "", still_image: "" });
      setCreateImageFile(null);
      setEditing(null);
      fetchLocations();
    } catch (error) {
      console.error("Error saving location:", error);
      notify("error", error instanceof Error ? error.message : "Could not save location");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteLocation = async (locationId: number) => {
    setDeleting(true);
    try {
      const response = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/look-around-api.php?action=delete", {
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
    } catch (error) {
      notify("error", "Error deleting location.");
      console.error(error);
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };


  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Experience"
        title="Look Around Locations"
        description="Create vantage points showing different views of the property."
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="adm-split">
        <div className="adm-card is-padded adm-sticky">
          <div className="adm-card-title">
            <h2>{editing ? "Edit location" : "New location"}</h2>
            {!editing && preview && (
              <span className="adm-badge" data-tone="green">
                Ready to upload
              </span>
            )}
          </div>

          <form onSubmit={handleSave} style={{ display: "grid", gap: 16 }}>
            {preview ? (
              <div className="adm-photo" style={{ aspectRatio: "16 / 10" }}>
                <img src={preview} alt="Location preview" />
                <span>Ready to upload</span>
                <button type="button" onClick={clearFile} aria-label="Remove selected photo">
                  <Icon name="close" size={13} />
                </button>
              </div>
            ) : (
              !editing && (
                <Dropzone
                  title="Drop a photo here or click to choose"
                  hint="This will be the main image for this location."
                  onFiles={handleFiles}
                />
              )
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
              <span>Tagline</span>
              <input
                type="text"
                className="adm-input"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                placeholder="Short description"
              />
            </label>

            <label className="adm-field">
              <span>Description</span>
              <textarea
                className="adm-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Detailed description of this location"
              />
            </label>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="submit"
                className="adm-btn is-primary"
                disabled={uploadingImage || (!editing && !createImageFile)}
              >
                {uploadingImage ? (
                  <>
                    <span className="adm-spin" />
                    Uploading…
                  </>
                ) : editing ? (
                  "Update location"
                ) : (
                  "Create location"
                )}
              </button>
              {editing && (
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => {
                    setEditing(null);
                    setFormData({ name: "", tagline: "", description: "", still_image: "" });
                    clearFile();
                  }}
                >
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
              <p>Create the first one using the form.</p>
            </div>
          ) : (
            <div className="adm-cards adm-stagger">
              {locations.map((loc, index) => (
                <article
                  key={loc.id}
                  className="adm-card adm-item is-hover adm-glow"
                  style={{ "--i": index } as React.CSSProperties}
                  onPointerMove={trackPointer}
                >
                  {loc.still_image && (
                    <div className="adm-item-media">
                      <img src={loc.still_image} alt={loc.name} loading="lazy" />
                    </div>
                  )}
                  <div className="adm-item-body">
                    <h3>{loc.name}</h3>
                    {loc.tagline && <p className="adm-item-desc">{loc.tagline}</p>}
                    {loc.description && <p className="adm-item-desc">{loc.description}</p>}
                    {loc.images && loc.images.length > 0 && (
                      <div className="adm-tags">
                        {loc.images.map((img) => (
                          <span key={img.id}>{img.alt_text || "Image"}</span>
                        ))}
                      </div>
                    )}
                    <div className="adm-item-actions">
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
              ))}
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
