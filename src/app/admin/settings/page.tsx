"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/fx/Icon";
import { PageHeader, useToast } from "@/components/admin/AdminUI";
import { DEFAULT_EVENT } from "@/lib/invitationSettings";

const defaults = {
  siteName: "3S Landkraft LLP",
  adminEmail: "admin@3slandcraft.com",
  contactPhone: "+91-9876543210",
  invitationVenue: "",
  invitationDate: DEFAULT_EVENT.date,
  invitationTime: DEFAULT_EVENT.time,
  maintenanceMode: false,
};

export default function SettingsPage() {
  const notify = useToast();
  const [settings, setSettings] = useState(defaults);
  const [saved, setSaved] = useState(defaults);

  const [saving, setSaving] = useState(false);

  // Load what is saved on the server.
  useEffect(() => {
    fetch(`/api/admin-content?action=settings-get&t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) throw new Error(data.error || "Could not load settings");
        const d = data.data as Record<string, string>;
        const merged = {
          siteName: d.siteName ?? defaults.siteName,
          adminEmail: d.adminEmail ?? defaults.adminEmail,
          contactPhone: d.contactPhone ?? defaults.contactPhone,
          invitationVenue: d.invitationVenue ?? "",
          invitationDate: d.invitationDate ?? DEFAULT_EVENT.date,
          invitationTime: d.invitationTime ?? DEFAULT_EVENT.time,
          maintenanceMode: d.maintenanceMode === "1",
        };
        setSettings(merged);
        setSaved(merged);
      })
      .catch((err) => notify("error", err instanceof Error ? err.message : "Could not load settings"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changed = JSON.stringify(settings) !== JSON.stringify(saved);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/admin-content?action=settings-save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to save settings");
      setSaved(settings);
      notify("success", "Settings saved successfully!");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-page">
      <PageHeader eyebrow="Office" title="Settings" description="Site name, contact details, invitation venue, date and time, and maintenance mode.">
        <button type="button" className="adm-btn is-primary" onClick={handleSave} disabled={!changed || saving}>
          <Icon name="save" size={16} />
          Save settings
        </button>
      </PageHeader>

      <div className="adm-two adm-stagger" style={{ marginTop: 0 }}>
        <div className="adm-stack">
          <div className="adm-card is-padded">
            <div className="adm-card-title">
              <h2>Site settings</h2>
            </div>
            <div className="adm-form-grid">
              <label className="adm-field is-wide">
                <span>Site name</span>
                <input
                  type="text"
                  className="adm-input"
                  value={settings.siteName}
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                />
              </label>
              <label className="adm-field">
                <span>Admin email</span>
                <div className="adm-input-wrap">
                  <Icon name="mail" size={16} />
                  <input
                    type="email"
                    className="adm-input"
                    value={settings.adminEmail}
                    onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                  />
                </div>
              </label>
              <label className="adm-field">
                <span>Contact phone</span>
                <div className="adm-input-wrap">
                  <Icon name="phone" size={16} />
                  <input
                    type="tel"
                    className="adm-input"
                    value={settings.contactPhone}
                    onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                  />
                </div>
              </label>
              <label className="adm-field is-wide">
                <span>Invitation venue</span>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Venue address, Kolhapur"
                  value={settings.invitationVenue}
                  onChange={(e) => setSettings({ ...settings, invitationVenue: e.target.value })}
                />
              </label>
              <label className="adm-field">
                <span>Invitation event date</span>
                <input
                  type="date"
                  className="adm-input"
                  value={settings.invitationDate}
                  onChange={(e) => setSettings({ ...settings, invitationDate: e.target.value })}
                />
              </label>
              <label className="adm-field">
                <span>Invitation event time</span>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="12:00 PM"
                  value={settings.invitationTime}
                  onChange={(e) => setSettings({ ...settings, invitationTime: e.target.value })}
                />
              </label>
            </div>
          </div>

          <div className="adm-card is-padded" style={{ "--i": 1 } as React.CSSProperties}>
            <div className="adm-card-title">
              <h2>System settings</h2>
            </div>
            <div className={`adm-toggle-row ${settings.maintenanceMode ? "is-on" : ""}`}>
              <div>
                <b id="maintenance-label">Maintenance mode</b>
                <small>Disable site for visitors while performing updates</small>
              </div>
              <button
                type="button"
                role="switch"
                className="adm-switch"
                aria-checked={settings.maintenanceMode}
                aria-labelledby="maintenance-label"
                onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
              />
            </div>
          </div>

          <div className="adm-form-actions">
            <button type="button" className="adm-btn is-primary" onClick={handleSave} disabled={!changed || saving}>
              <Icon name="save" size={16} />
              Save settings
            </button>
            <button type="button" className="adm-btn" onClick={() => setSettings(saved)} disabled={!changed}>
              <Icon name="refresh" size={15} />
              Undo changes
            </button>
            <Link href="/admin/dashboard" className="adm-btn">
              <Icon name="arrowLeft" size={15} />
              Back to dashboard
            </Link>
          </div>
        </div>

        <div className="adm-card adm-preview adm-sticky" style={{ "--i": 2, alignSelf: "start" } as React.CSSProperties}>
          <div className="adm-preview-art">
            <p className="adm-eyebrow">Preview</p>
            <h2>{settings.siteName || "Site name"}</h2>
          </div>
          <div className="adm-preview-body">
            <div className="adm-meta" style={{ display: "grid" }}>
              <span>
                <Icon name="mail" size={14} />
                {settings.adminEmail || "No email set"}
              </span>
              <span>
                <Icon name="phone" size={14} />
                {settings.contactPhone || "No phone set"}
              </span>
            </div>
            <div>
              <span className="adm-badge" data-tone={settings.maintenanceMode ? "red" : "green"}>
                {settings.maintenanceMode ? "Maintenance on" : "Site live"}
              </span>
            </div>
            <p className="adm-hint">{changed ? "You have unsaved changes." : "Everything is saved."}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
