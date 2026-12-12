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
const PROGRESS_API = "https://api1.digitrixmedia.com/KASHEDI/api/progress-api.php";

/** Shrinks a photo (longest side 1920px, JPEG) so it uploads quickly and fits server limits. */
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
  // Photo/video changes made in the edit form are held here until Save is pressed.
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settingsEditing, setSettingsEditing] = useState(false);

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

  const openForm = (step: Partial<ProgressStep> | null) => {
    setPendingFiles([]);
    setRemovedIds([]);
    setForm(step);
  };

  const handleSaveStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !form.title?.trim() || saving) return;

    setSaving(true);
    try {
      const payload = {
        id: form.id,
        title: form.title.trim(),
        date: form.date || null,
        note: form.note || "",
        percent: Math.max(0, Math.min(100, form.percent || 0)),
      };

      const url = form.id ? "/api/progress?action=update" : "/api/progress?action=create";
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
      const stepRef: string = form.id || data.step_id || data.id;

      // photos/videos removed in the form
      let mediaProblem = "";
      for (const mediaId of removedIds) {
        try {
          const res = await fetch("/api/progress?action=delete-media", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ media_id: mediaId }),
          });
          const out = await res.json();
          if (!out.success) mediaProblem = out.error || "Could not remove a file.";
        } catch {
          mediaProblem = "Could not remove a file.";
        }
      }

      // photos/videos added in the form
      if (pendingFiles.length > 0 && stepRef) {
        const result = await uploadFilesToStep(pendingFiles, stepRef);
        if (result.error) mediaProblem = result.error;
      }

      fetchSteps();
      if (mediaProblem) {
        // keep the form open so nothing is lost; text changes are already saved
        notify("error", `Step saved, but: ${mediaProblem}`);
        setPendingFiles([]);
        setRemovedIds([]);
        if (!form.id) setForm({ ...form, id: stepRef });
        return;
      }

      notify("success", form.id ? "Changes saved" : "Step created");
      openForm(null);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error saving step");
    } finally {
      setSaving(false);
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

  /** Uploads photos/videos to a step. Photos are shrunk first so they fit the server's upload limit. */
  const uploadFilesToStep = async (files: File[], stepRef: string): Promise<{ uploaded: number; error: string }> => {
    let uploaded = 0;
    for (const file of files) {
      const isVideo = file.type.startsWith("video");
      if (isVideo && file.size > 50 * 1024 * 1024) {
        return { uploaded, error: `"${file.name}" is over 50 MB. Please use a shorter or compressed video.` };
      }
      try {
        const formData = new FormData();
        if (isVideo) {
          formData.append("media", file);
        } else {
          const blob = await resizeToBlob(file);
          formData.append("media", blob, file.name.replace(/\.[^.]+$/, "") + ".jpg");
        }
        formData.append("step_id", stepRef);
        formData.append("media_type", isVideo ? "video" : "image");

        // Sent straight to the PHP server (the site's own server has a small upload limit).
        const response = await fetch(`${PROGRESS_API}?action=upload-media`, { method: "POST", body: formData });
        const text = await response.text();
        let out: { success?: boolean; error?: string } | null = null;
        try {
          out = JSON.parse(text);
        } catch {
          // not JSON, e.g. "Request Entity Too Large"
        }
        if (!out?.success) {
          const reason =
            out?.error ||
            (response.status === 413 ? "The file is too large for the server." : `Server error (${response.status}).`);
          return { uploaded, error: `${file.name}: ${reason}` };
        }
        uploaded += 1;
      } catch (err) {
        return { uploaded, error: `${file.name}: ${err instanceof Error ? err.message : "upload failed"}` };
      }
    }
    return { uploaded, error: "" };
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
        <button className="adm-btn is-primary" onClick={() => openForm({})}>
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

            {/* Photos & videos: changes apply when Save is pressed */}
            {(() => {
              const existing = (form.media ?? []).filter((m) => !removedIds.includes(m.id));
              const total = existing.length + pendingFiles.length;
              const thumb: React.CSSProperties = {
                position: "relative",
                paddingBottom: "100%",
                background: "#0d152d",
                borderRadius: 8,
                overflow: "hidden",
                border: "1px solid rgba(217,189,146,.25)",
              };
              const xBtn: React.CSSProperties = {
                position: "absolute",
                top: 3,
                right: 3,
                zIndex: 2,
                width: 24,
                height: 24,
                border: 0,
                borderRadius: 5,
                background: "rgba(0,0,0,.78)",
                color: "#ef7a6c",
                cursor: "pointer",
                lineHeight: 1,
              };
              return (
                <div style={{ padding: 14, background: "rgba(217,189,146,.06)", borderRadius: 10, border: "1px solid rgba(217,189,146,.25)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <strong>📸 Photos &amp; videos</strong>
                    <span style={{ fontSize: 12, color: "var(--bronze)" }}>{total} / {MAX_MEDIA}</span>
                  </div>

                  {total > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(88px, 1fr))", gap: 8, marginBottom: 12 }}>
                      {existing.map((m) => (
                        <div key={m.id} style={thumb}>
                          {m.type === "video" ? (
                            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                              <Icon name="play" size={24} />
                            </div>
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={m.url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                          )}
                          <button type="button" aria-label="Remove file" style={xBtn} onClick={() => setRemovedIds((ids) => [...ids, m.id])}>
                            ×
                          </button>
                        </div>
                      ))}
                      {pendingFiles.map((file, i) => (
                        <div key={file.name + i + file.size} style={{ ...thumb, borderColor: "rgba(217,189,146,.7)", borderStyle: "dashed" }}>
                          {file.type.startsWith("video") ? (
                            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                              <Icon name="play" size={24} />
                            </div>
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={URL.createObjectURL(file)} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                          )}
                          <span style={{ position: "absolute", left: 3, bottom: 3, zIndex: 2, padding: "1px 6px", borderRadius: 4, background: "rgba(0,0,0,.78)", color: "#e3cba6", fontSize: 10 }}>
                            New
                          </span>
                          <button type="button" aria-label="Remove file" style={xBtn} onClick={() => setPendingFiles((files) => files.filter((_, idx) => idx !== i))}>
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {total < MAX_MEDIA ? (
                    <Dropzone
                      multiple
                      allowVideo
                      disabled={saving}
                      title={total === 0 ? "📁 Drop photos or videos here" : "Add more files"}
                      hint={`${MAX_MEDIA - total} slot${MAX_MEDIA - total === 1 ? "" : "s"} left · photos are added when you press Save`}
                      onFiles={(files) => {
                        const free = MAX_MEDIA - total;
                        if (files.length > free) notify("error", `Only ${free} more file${free === 1 ? "" : "s"} fit (max ${MAX_MEDIA}).`);
                        setPendingFiles((cur) => [...cur, ...files.slice(0, free)]);
                      }}
                    />
                  ) : (
                    <p style={{ fontSize: 12, color: "var(--bronze)", textAlign: "center" }}>Maximum of {MAX_MEDIA} files reached. Remove one to add another.</p>
                  )}
                </div>
              );
            })()}

            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="adm-btn is-primary" style={{ flex: 1 }} disabled={saving}>
                {saving ? "Saving…" : form.id ? "✓ Save changes" : "✓ Create step"}
              </button>
              <button type="button" className="adm-btn" onClick={() => openForm(null)} disabled={saving}>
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
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10 }}>
                <button className="adm-btn is-small" onClick={() => {
                    openForm(step);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}>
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
