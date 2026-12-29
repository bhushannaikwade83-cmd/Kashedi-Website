"use client";

import { useState } from "react";
import { useToast } from "@/components/admin/AdminUI";

export default function RsvpEditor({ initialName, initialPhone }: { initialName: string; initialPhone: string }) {
  const notify = useToast();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [saved, setSaved] = useState({ name: initialName, phone: initialPhone });
  const [saving, setSaving] = useState(false);

  const dirty = name.trim() !== saved.name || phone.trim() !== saved.phone;

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin-content?action=settings-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationRsvpName: name.trim(),
          invitationRsvpPhone: phone.trim(),
        }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to save RSVP contact");
      setSaved({ name: name.trim(), phone: phone.trim() });
      setName(name.trim());
      setPhone(phone.trim());
      notify("success", "RSVP contact saved. Reload the page to see it in the preview.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save RSVP contact");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-card is-padded" style={{ marginBottom: 16 }}>
      <div className="adm-card-title">
        <h2>Second RSVP contact (optional)</h2>
      </div>
      <p className="adm-muted" style={{ marginBottom: 12 }}>
        The default RSVP contact always shows on the invitation. Fill in a second contact below it to show it as well.
        Leave it empty to hide it.
      </p>
      <div className="adm-form-grid">
        <label className="adm-field">
          <span>RSVP name</span>
          <input
            type="text"
            className="adm-input"
            placeholder="Ms. Shilpa P. Kurane"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="adm-field">
          <span>RSVP mobile number</span>
          <input
            type="tel"
            className="adm-input"
            placeholder="+91 98765 43210"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
      </div>
      <div className="adm-form-actions">
        <button type="button" className="adm-btn is-primary" onClick={handleSave} disabled={saving || !dirty}>
          Save RSVP contact
        </button>
      </div>
    </div>
  );
}
