"use client";

import { useState } from "react";
import { useToast } from "@/components/admin/AdminUI";

export default function FormLinkEditor({ initialFormUrl }: { initialFormUrl: string }) {
  const notify = useToast();
  const [formUrl, setFormUrl] = useState(initialFormUrl);
  const [saved, setSaved] = useState(initialFormUrl);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin-content?action=settings-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationFormUrl: formUrl.trim() }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to save form link");
      setSaved(formUrl.trim());
      setFormUrl(formUrl.trim());
      notify("success", "Form link saved. Reload the page to see it in the preview.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save form link");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-card is-padded" style={{ marginBottom: 16 }}>
      <div className="adm-card-title">
        <h2>RSVP form link</h2>
      </div>
      <p className="adm-muted" style={{ marginBottom: 12 }}>
        When this link is set, the &ldquo;Fill the form&rdquo; button replaces the WhatsApp RSVP button on the
        invitation. It opens the link in the same tab. Leave it empty to keep WhatsApp.
      </p>
      <div className="adm-form-grid">
        <label className="adm-field is-wide">
          <span>Form link</span>
          <input
            type="url"
            className="adm-input"
            placeholder="https://forms.example.com/your-form"
            maxLength={500}
            value={formUrl}
            onChange={(e) => setFormUrl(e.target.value)}
          />
        </label>
      </div>
      <div className="adm-form-actions">
        <button
          type="button"
          className="adm-btn is-primary"
          onClick={handleSave}
          disabled={saving || formUrl.trim() === saved}
        >
          Save form link
        </button>
      </div>
    </div>
  );
}
