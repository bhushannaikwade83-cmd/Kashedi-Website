"use client";

import { useState } from "react";
import { useToast } from "@/components/admin/AdminUI";

export default function VenueEditor({ initialVenue }: { initialVenue: string }) {
  const notify = useToast();
  const [venue, setVenue] = useState(initialVenue);
  const [saved, setSaved] = useState(initialVenue);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin-content?action=settings-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationVenue: venue.trim() }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to save venue");
      setSaved(venue.trim());
      setVenue(venue.trim());
      notify("success", "Venue saved. Reload the page to see it in the preview.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save venue");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-card is-padded" style={{ marginBottom: 16 }}>
      <div className="adm-card-title">
        <h2>Venue</h2>
      </div>
      <div className="adm-form-grid">
        <label className="adm-field is-wide">
          <span>Venue address</span>
          <input
            type="text"
            className="adm-input"
            placeholder="Venue address, Kolhapur"
            maxLength={200}
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
          />
        </label>
      </div>
      <div className="adm-form-actions">
        <button
          type="button"
          className="adm-btn is-primary"
          onClick={handleSave}
          disabled={saving || venue.trim() === saved}
        >
          Save venue
        </button>
      </div>
    </div>
  );
}
