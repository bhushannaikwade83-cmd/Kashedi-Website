"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/fx/Icon";
import { ConfirmDialog, Dropzone, ErrorBanner, PageHeader, useToast } from "@/components/admin/AdminUI";

interface ProgressStep {
  id: string;
  title: string;
  date: string;
  note: string;
  percent: number;
  photos: string[];
  videos: string[];
  media?: Array<{ id: number; url: string; type: "image" | "video" }>;
}

interface FileInput {
  stepId: string;
}

interface MediaItem {
  url: string;
  type: "image" | "video";
}

const MAX_MEDIA = 6;
const stateLabel = {
  done: "Completed",
  current: "In progress",
  upcoming: "Upcoming",
} as const;

function getState(percent: number) {
  if (percent >= 100) return "done";
  if (percent > 0) return "current";
  return "upcoming";
}

export default function AdminProgressPage() {
  const notify = useToast();
  const [steps, setSteps] = useState<ProgressStep[]>([]);
  const [settings, setSettings] = useState({ heading: "", intro: "" });
  const [form, setForm] = useState<Partial<ProgressStep> | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ProgressStep | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settingsEditing, setSettingsEditing] = useState(false);
  const fileInputRef = { current: null as HTMLInputElement | null };

  // Fetch progress steps
  const fetchSteps = async () => {
    try {
      setError(null);
      const response = await fetch(
        "/api/progress?action=list"
      );
      const data = await response.json();

      if (data.success) {
        setSteps(data.data);
      } else {
        setError(data.error || "Failed to fetch progress");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "API Error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch settings
  const fetchSettings = async () => {
    try {
      const response = await fetch(
        "/api/progress?action=settings"
      );
      const data = await response.json();

      if (data.success) {
        setSettings(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    }
  };

  useEffect(() => {
    fetchSteps();
    fetchSettings();
  }, []);

  const handleSaveStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !form.title?.trim()) return;

    try {
      const payload = {
        id: form.id,
        title: form.title.trim(),
        date: form.date || null,
        note: form.note || "",
        percent: Math.max(0, Math.min(100, form.percent || 0)),
      };

      const url = form.id
        ? "/api/progress?action=update"
        : "/api/progress?action=create";

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!data.success) {
        notify("error", data.error || "Failed to save step");
        return;
      }

      notify("success", form.id ? "Step updated" : "Step created");
      setForm(null);
      fetchSteps();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error saving step");
    }
  };

  const handleDeleteStep = async () => {
    if (!pendingDelete) return;

    try {
      const response = await fetch(
        "/api/progress?action=delete",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: pendingDelete.id }),
        }
      );

      const data = await response.json();
      if (!data.success) {
        notify("error", data.error || "Failed to delete");
        return;
      }

      notify("success", "Step deleted");
      setPendingDelete(null);
      fetchSteps();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error deleting step");
    }
  };

  const handleUploadMedia = async (files: File[], stepId: string) => {
    if (!stepId) return;

    setUploadingMedia(true);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("media", file);
        formData.append("step_id", stepId);
        formData.append("media_type", file.type.startsWith("video") ? "video" : "image");

        const response = await fetch(
          "/api/progress?action=upload-media",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();
        if (!data.success) {
          notify("error", data.error || "Upload failed");
          return;
        }
      }

      notify("success", "Media uploaded");
      fetchSteps();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Upload error");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleDeleteMedia = async (mediaId: number) => {
    try {
      const response = await fetch("/api/progress?action=delete-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ media_id: mediaId }),
      });
      const data = await response.json();
      if (!data.success) {
        notify("error", data.error || "Failed to remove file");
        return;
      }
      notify("success", "File removed");
      fetchSteps();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error removing file");
    }
  };

  const handleSaveSettings = async () => {
    try {
      const response = await fetch(
        "/api/progress?action=update-settings",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settings),
        }
      );

      const data = await response.json();
      if (!data.success) {
        notify("error", data.error || "Failed to save settings");
        return;
      }

      notify("success", "Settings saved");
      setSettingsEditing(false);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error saving");
    }
  };

  const overall = steps.length > 0 ? Math.round(steps.reduce((sum, s) => sum + s.percent, 0) / steps.length) : 0;

  if (loading) {
    return (
      <div className="adm-page">
        <PageHeader eyebrow="Website" title="Progress" description="Loading..." />
        <div style={{ padding: 24, textAlign: "center" }}>Loading progress...</div>
      </div>
    );
  }

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Website"
        title="Progress"
        description={`${steps.length} ${steps.length === 1 ? "stage" : "stages"} · ${overall}% complete`}
      >
        <Link href="/progress" target="_blank" className="adm-btn">
          <Icon name="external" size={15} />
          View page
        </Link>
        <button className="adm-btn is-primary" onClick={() => setForm({})}>
          <Icon name="plus" size={16} />
          Add step
        </button>
      </PageHeader>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {/* Settings Section */}
      <div className="adm-card is-padded" style={{ marginBottom: 22 }}>
        <div className="adm-card-title">
          <h2>Progress settings</h2>
        </div>

        {!settingsEditing ? (
          <div>
            <div style={{ marginBottom: 16 }}>
              <strong>Heading:</strong>
              <p>{settings.heading || "No heading set"}</p>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>Intro:</strong>
              <p>{settings.intro || "No intro set"}</p>
            </div>
            <button className="adm-btn" onClick={() => setSettingsEditing(true)}>
              Edit
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveSettings();
            }}
            style={{ display: "grid", gap: 16 }}
          >
            <label className="adm-field">
              <span>Heading</span>
              <input
                type="text"
                className="adm-input"
                value={settings.heading}
                onChange={(e) => setSettings({ ...settings, heading: e.target.value })}
              />
            </label>
            <label className="adm-field">
              <span>Intro</span>
              <textarea
                className="adm-input"
                value={settings.intro}
                onChange={(e) => setSettings({ ...settings, intro: e.target.value })}
                style={{ minHeight: 100 }}
              />
            </label>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="adm-btn is-primary">
                Save
              </button>
              <button type="button" className="adm-btn" onClick={() => setSettingsEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Overall Progress */}
      <div className="adm-card is-padded" style={{ marginBottom: 22 }}>
        <div className="adm-card-title">
          <h2>Overall progress</h2>
          <b style={{ color: "var(--adm-gold)", fontSize: 22 }}>{overall}%</b>
        </div>
        <div className="adm-bar">
          <span style={{ width: `${overall}%`, background: "linear-gradient(90deg,#b8905a,#e3cba6)" }} />
        </div>
      </div>

      {/* Form */}
      {form && (
        <div className="adm-card is-padded" style={{ marginBottom: 22 }}>
          <div className="adm-card-title">
            <h2>{form.id ? "Edit step" : "New step"}</h2>
          </div>

          <form onSubmit={handleSaveStep} style={{ display: "grid", gap: 16 }}>
            <label className="adm-field">
              <span>Title *</span>
              <input
                type="text"
                className="adm-input"
                value={form.title || ""}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Foundation Completed"
                required
              />
            </label>

            <label className="adm-field">
              <span>Date</span>
              <input
                type="date"
                className="adm-input"
                value={form.date || ""}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </label>

            <label className="adm-field">
              <span>Progress ({form.percent || 0}%)</span>
              <input
                type="range"
                min="0"
                max="100"
                value={form.percent || 0}
                onChange={(e) => setForm({ ...form, percent: parseInt(e.target.value) })}
                style={{ width: "100%" }}
              />
            </label>

            <label className="adm-field">
              <span>Note</span>
              <textarea
                className="adm-input"
                value={form.note || ""}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Add details about this progress"
                style={{ minHeight: 100 }}
              />
            </label>

            {/* Media upload hint */}
            <div style={{ padding: 14, background: "linear-gradient(135deg, rgba(217,189,146,.15) 0%, rgba(217,189,146,.05) 100%)", borderRadius: 8, border: "1px solid rgba(217,189,146,.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 18 }}>📸</span>
                <strong>Add Photos & Videos</strong>
              </div>
              <p style={{ fontSize: 12, color: "rgba(243,239,231,.8)", lineHeight: 1.5 }}>
                {form.id
                  ? "✓ Scroll down after saving to upload up to 6 images or videos for this step."
                  : "💡 Save the step first, then you can upload up to 6 images or videos."}
              </p>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="adm-btn is-primary" style={{ flex: 1 }}>
                {form.id ? "✓ Update step" : "✓ Create step"}
              </button>
              <button type="button" className="adm-btn" onClick={() => setForm(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Steps List */}
      {steps.length === 0 ? (
        <div className="adm-empty">
          <Icon name="target" size={30} />
          <p>No progress steps yet. Add the first one.</p>
        </div>
      ) : (
        <div className="adm-cards adm-stagger">
          {steps.map((step, i) => (
            <article key={step.id} className="adm-card is-padded">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 12 }}>
                <div>
                  <h3>{String(i + 1).padStart(2, "0")} · {step.title}</h3>
                  {step.date && <p style={{ color: "var(--bronze)", fontSize: 12 }}>{step.date}</p>}
                </div>
                <span className="adm-badge" data-tone={getState(step.percent) === "done" ? "green" : getState(step.percent) === "current" ? "orange" : "gray"}>
                  {stateLabel[getState(step.percent)]}
                </span>
              </div>

              {step.note && <p>{step.note}</p>}

              <div className="adm-bar" style={{ height: 8, marginBottom: 12 }}>
                <span style={{ width: `${step.percent}%`, background: "linear-gradient(90deg,#b8905a,#e3cba6)" }} />
              </div>

              {/* Media Section */}
              <div style={{ marginBottom: 12, padding: 12, background: "rgba(217,189,146,.05)", borderRadius: 8, border: "1px solid rgba(217,189,146,.2)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <strong style={{ fontSize: 14 }}>📸 Media Files</strong>
                  <span style={{ fontSize: 12, color: "var(--bronze)" }}>
                    {step.photos.length + step.videos.length} / {MAX_MEDIA} files
                  </span>
                </div>

                {/* Media Grid */}
                {(step.photos.length > 0 || step.videos.length > 0) && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: 8, marginBottom: 12 }}>
                    {step.photos.map((url, idx) => (
                      <div key={idx} style={{
                        position: "relative",
                        paddingBottom: "100%",
                        background: "#0d152d",
                        borderRadius: 8,
                        overflow: "hidden",
                        border: "1px solid rgba(217,189,146,.2)"
                      }}>
                        <img src={url} alt="progress" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                        {step.media?.filter((m) => m.type !== "video")[idx] && (
                          <button
                            type="button"
                            aria-label="Remove file"
                            onClick={() => handleDeleteMedia(step.media!.filter((m) => m.type !== "video")[idx]!.id)}
                            style={{ position: "absolute", top: 2, right: 2, background: "rgba(0,0,0,.75)", color: "#ef5350", border: 0, borderRadius: 4, width: 22, height: 22, cursor: "pointer", lineHeight: 1 }}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    {step.videos.map((url, idx) => (
                      <div key={idx} style={{
                        position: "relative",
                        paddingBottom: "100%",
                        background: "#0d152d",
                        borderRadius: 8,
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid rgba(217,189,146,.2)"
                      }}>
                        <Icon name="play" size={24} />
                        {step.media?.filter((m) => m.type === "video")[idx] && (
                          <button
                            type="button"
                            aria-label="Remove file"
                            onClick={() => handleDeleteMedia(step.media!.filter((m) => m.type === "video")[idx]!.id)}
                            style={{ position: "absolute", top: 2, right: 2, background: "rgba(0,0,0,.75)", color: "#ef5350", border: 0, borderRadius: 4, width: 22, height: 22, cursor: "pointer", lineHeight: 1 }}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Zone */}
                {step.photos.length + step.videos.length < MAX_MEDIA && (
                  <div style={{ marginTop: 12 }}>
                    <Dropzone
                      title={step.photos.length + step.videos.length === 0 ? "📁 Drop photos or videos here" : "Add more files"}
                      hint={`${MAX_MEDIA - (step.photos.length + step.videos.length)} slots remaining`}
                      onFiles={(files) => handleUploadMedia(files, step.id)}
                    />

                    {/* Alternative: File Input Button */}
                    <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                      <input
                        ref={(el) => {
                          if (el) fileInputRef.current = el;
                        }}
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        style={{ display: "none" }}
                        onChange={(e) => {
                          if (e.target.files) {
                            handleUploadMedia(Array.from(e.target.files), step.id);
                            e.target.value = "";
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="adm-btn is-small"
                        onClick={() => {
                          const input = document.createElement("input");
                          input.type = "file";
                          input.multiple = true;
                          input.accept = "image/*,video/*";
                          input.onchange = (e) => {
                            const files = (e.target as HTMLInputElement).files;
                            if (files) handleUploadMedia(Array.from(files), step.id);
                          };
                          input.click();
                        }}
                        disabled={uploadingMedia}
                        style={{ width: "100%" }}
                      >
                        <Icon name="upload" size={14} />
                        {uploadingMedia ? "Uploading..." : "Browse Files"}
                      </button>
                    </div>
                  </div>
                )}

                {step.photos.length + step.videos.length >= MAX_MEDIA && (
                  <div style={{ padding: 10, background: "rgba(217,189,146,.1)", borderRadius: 6, fontSize: 12, color: "var(--bronze)", textAlign: "center" }}>
                    ✓ Maximum media reached ({MAX_MEDIA}/{MAX_MEDIA})
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10 }}>
                <button className="adm-btn is-small" onClick={() => setForm(step)}>
                  <Icon name="edit" size={14} />
                  Edit
                </button>
                <button className="adm-btn is-small is-danger" onClick={() => setPendingDelete(step)}>
                  <Icon name="trash" size={14} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete this step?"
          message="It will be removed from the Progress page. This cannot be undone."
          confirmLabel="Delete step"
          onConfirm={handleDeleteStep}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
