"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/fx/Icon";
import { Dropzone, PageHeader, useToast } from "@/components/admin/AdminUI";
import { fileToPhoto } from "@/lib/siteContent";

interface Block {
  block_id?: string;
  id?: string;
  kicker: string;
  title: string;
  text: string;
}

interface Person {
  person_id?: string;
  id?: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
}

interface AboutData {
  heading: string;
  intro: string;
  blocks: Block[];
  people: Person[];
}

export default function AdminAboutPage() {
  const notify = useToast();
  const [about, setAbout] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingSettings, setEditingSettings] = useState(false);
  const [editingBlock, setEditingBlock] = useState<Block | null>(null);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);

  useEffect(() => {
    fetchAbout();
  }, []);

  const fetchAbout = async () => {
    try {
      const response = await fetch("/api/about-contact?action=about-list");
      const data = await response.json();
      if (data.success) {
        setAbout(data.data);
      }
    } catch (err) {
      notify("error", "Failed to load about page");
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!about) return;
    try {
      const response = await fetch("/api/about-contact?action=about-update-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heading: about.heading, intro: about.intro }),
      });
      const data = await response.json();
      if (data.success) {
        notify("success", "Settings saved");
        setEditingSettings(false);
      } else {
        notify("error", data.error || "Failed to save");
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error saving");
    }
  };

  const saveBlock = async () => {
    if (!editingBlock) return;
    try {
      const action = editingBlock.id || editingBlock.block_id ? "about-update-block" : "about-add-block";
      const response = await fetch(`/api/about-contact?action=${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingBlock.id || editingBlock.block_id,
          ...editingBlock,
        }),
      });
      const data = await response.json();
      if (data.success) {
        notify("success", action === "about-add-block" ? "Block added" : "Block saved");
        setEditingBlock(null);
        fetchAbout();
      } else {
        notify("error", data.error || "Failed to save");
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error saving");
    }
  };

  const deleteBlock = async (blockId: string | undefined) => {
    if (!blockId) return;
    try {
      const response = await fetch("/api/about-contact?action=about-delete-block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: blockId }),
      });
      const data = await response.json();
      if (data.success) {
        notify("success", "Block deleted");
        fetchAbout();
      } else {
        notify("error", data.error || "Failed to delete");
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error deleting");
    }
  };

  const savePerson = async () => {
    if (!editingPerson) return;
    try {
      const action = editingPerson.id || editingPerson.person_id ? "about-update-person" : "about-add-person";
      const response = await fetch(`/api/about-contact?action=${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingPerson.id || editingPerson.person_id,
          ...editingPerson,
        }),
      });
      const data = await response.json();
      if (data.success) {
        notify("success", action === "about-add-person" ? "Person added" : "Person saved");
        setEditingPerson(null);
        fetchAbout();
      } else {
        notify("error", data.error || "Failed to save");
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error saving");
    }
  };

  const deletePerson = async (personId: string | undefined) => {
    if (!personId) return;
    try {
      const response = await fetch("/api/about-contact?action=about-delete-person", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: personId }),
      });
      const data = await response.json();
      if (data.success) {
        notify("success", "Person deleted");
        fetchAbout();
      } else {
        notify("error", data.error || "Failed to delete");
      }
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Error deleting");
    }
  };

  if (loading || !about) {
    return (
      <div className="adm-page">
        <PageHeader eyebrow="Website" title="About" description="Loading..." />
        <div style={{ padding: 24, textAlign: "center" }}>Loading about page...</div>
      </div>
    );
  }

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Website"
        title="About"
        description={`${about.blocks.length} sections · ${about.people.length} directors`}
      >
        <Link href="/about" target="_blank" className="adm-btn">
          <Icon name="external" size={15} />
          View page
        </Link>
      </PageHeader>

      {/* Settings */}
      <div className="adm-card is-padded" style={{ marginBottom: 22 }}>
        <div className="adm-card-title">
          <h2>About page settings</h2>
        </div>

        {!editingSettings ? (
          <div>
            <div style={{ marginBottom: 16 }}>
              <strong>Heading:</strong>
              <p>{about.heading}</p>
            </div>
            <div style={{ marginBottom: 16 }}>
              <strong>Intro:</strong>
              <p>{about.intro}</p>
            </div>
            <button className="adm-btn" onClick={() => setEditingSettings(true)}>
              Edit
            </button>
          </div>
        ) : (
          <form
            style={{ display: "grid", gap: 16 }}
            onSubmit={(e) => {
              e.preventDefault();
              saveSettings();
            }}
          >
            <label className="adm-field is-wide">
              <span>Heading</span>
              <input
                type="text"
                className="adm-input"
                value={about.heading}
                onChange={(e) => setAbout({ ...about, heading: e.target.value })}
              />
            </label>
            <label className="adm-field is-wide">
              <span>Intro</span>
              <textarea
                className="adm-input"
                value={about.intro}
                onChange={(e) => setAbout({ ...about, intro: e.target.value })}
                rows={3}
              />
            </label>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="adm-btn is-primary">
                Save
              </button>
              <button type="button" className="adm-btn" onClick={() => setEditingSettings(false)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Blocks */}
      <div className="adm-card is-padded" style={{ marginBottom: 22 }}>
        <div className="adm-card-title">
          <h2>Sections</h2>
        </div>

        {about.blocks.length === 0 ? (
          <p>No sections yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 16, marginBottom: 16 }}>
            {about.blocks.map((block) => (
              <div key={block.block_id || block.id} style={{ padding: 16, borderRadius: 8, background: "rgba(255,255,255,0.03)" }}>
                <div style={{ marginBottom: 8 }}>
                  <strong>{block.title}</strong>
                  <small style={{ display: "block", color: "rgba(255,255,255,0.6)" }}>{block.kicker}</small>
                </div>
                <p style={{ fontSize: 14, marginBottom: 12 }}>{block.text.substring(0, 100)}...</p>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    className="adm-btn"
                    onClick={() => setEditingBlock(block)}
                    style={{ fontSize: 12, padding: "6px 12px" }}
                  >
                    Edit
                  </button>
                  <button
                    className="adm-btn"
                    onClick={() => deleteBlock(block.block_id || block.id)}
                    style={{ fontSize: 12, padding: "6px 12px", color: "#ef5350" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button className="adm-btn is-primary" onClick={() => setEditingBlock({ kicker: "", title: "", text: "" })}>
          Add section
        </button>
      </div>

      {/* Edit Block Modal */}
      {editingBlock && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            overflowY: "auto",
            overscrollBehavior: "contain",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            zIndex: 1000,
            padding: "5vh 0",
          }}
          data-lenis-prevent onClick={() => setEditingBlock(null)}
        >
          <div
            style={{
              background: "#070c1d",
              padding: 24,
              borderRadius: 12,
              width: "90%",
              maxWidth: 500,
              margin: "auto",
              flexShrink: 0,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: 16 }}>
              {editingBlock.block_id || editingBlock.id ? "Edit section" : "New section"}
            </h3>
            <form
              style={{ display: "grid", gap: 16 }}
              onSubmit={(e) => {
                e.preventDefault();
                saveBlock();
              }}
            >
              <label className="adm-field is-wide">
                <span>Kicker</span>
                <input
                  type="text"
                  className="adm-input"
                  value={editingBlock.kicker}
                  onChange={(e) => setEditingBlock({ ...editingBlock, kicker: e.target.value })}
                  placeholder="e.g. Philosophy"
                />
              </label>
              <label className="adm-field is-wide">
                <span>Title</span>
                <input
                  type="text"
                  className="adm-input"
                  value={editingBlock.title}
                  onChange={(e) => setEditingBlock({ ...editingBlock, title: e.target.value })}
                  placeholder="e.g. Development approach"
                />
              </label>
              <label className="adm-field is-wide">
                <span>Text</span>
                <textarea
                  className="adm-input"
                  value={editingBlock.text}
                  onChange={(e) => setEditingBlock({ ...editingBlock, text: e.target.value })}
                  placeholder="Section description"
                  rows={6}
                />
              </label>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="adm-btn is-primary">
                  Save
                </button>
                <button type="button" className="adm-btn" onClick={() => setEditingBlock(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* People */}
      <div className="adm-card is-padded">
        <div className="adm-card-title">
          <h2>Directors</h2>
        </div>

        {about.people.length === 0 ? (
          <p>No directors added yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 16, marginBottom: 16 }}>
            {about.people.map((person) => (
              <div key={person.person_id || person.id} style={{ padding: 16, borderRadius: 8, background: "rgba(255,255,255,0.03)" }}>
                <div style={{ display: "flex", gap: 12, alignItems: "start" }}>
                  {person.photo && (
                    <img
                      src={person.photo}
                      alt={person.name}
                      style={{ width: 50, height: 50, borderRadius: 4, objectFit: "cover" }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <strong>{person.name}</strong>
                    <small style={{ display: "block", color: "rgba(255,255,255,0.6)" }}>{person.role}</small>
                    <p style={{ fontSize: 13, marginTop: 4 }}>{person.bio.substring(0, 80)}...</p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                  <button
                    className="adm-btn"
                    onClick={() => setEditingPerson(person)}
                    style={{ fontSize: 12, padding: "6px 12px" }}
                  >
                    Edit
                  </button>
                  <button
                    className="adm-btn"
                    onClick={() => deletePerson(person.person_id || person.id)}
                    style={{ fontSize: 12, padding: "6px 12px", color: "#ef5350" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button className="adm-btn is-primary" onClick={() => setEditingPerson({ name: "", role: "", bio: "", photo: "" })}>
          Add director
        </button>
      </div>

      {/* Edit Person Modal */}
      {editingPerson && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            overflowY: "auto",
            overscrollBehavior: "contain",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            zIndex: 1000,
            padding: "5vh 0",
          }}
          data-lenis-prevent onClick={() => setEditingPerson(null)}
        >
          <div
            style={{
              background: "#070c1d",
              padding: 24,
              borderRadius: 12,
              width: "90%",
              maxWidth: 500,
              margin: "auto",
              flexShrink: 0,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: 16 }}>
              {editingPerson.person_id || editingPerson.id ? "Edit director" : "New director"}
            </h3>
            <form
              style={{ display: "grid", gap: 16 }}
              onSubmit={(e) => {
                e.preventDefault();
                savePerson();
              }}
            >
              <label className="adm-field is-wide">
                <span>Name</span>
                <input
                  type="text"
                  className="adm-input"
                  value={editingPerson.name}
                  onChange={(e) => setEditingPerson({ ...editingPerson, name: e.target.value })}
                  placeholder="Full name"
                />
              </label>
              <label className="adm-field is-wide">
                <span>Role</span>
                <input
                  type="text"
                  className="adm-input"
                  value={editingPerson.role}
                  onChange={(e) => setEditingPerson({ ...editingPerson, role: e.target.value })}
                  placeholder="e.g. Director"
                />
              </label>
              <label className="adm-field is-wide">
                <span>Bio</span>
                <textarea
                  className="adm-input"
                  value={editingPerson.bio}
                  onChange={(e) => setEditingPerson({ ...editingPerson, bio: e.target.value })}
                  placeholder="Short biography"
                  rows={4}
                />
              </label>
              <div className="adm-field is-wide">
                <span>Photo</span>
                {editingPerson.photo && (
                  <div style={{ marginBottom: 10 }}>
                    <img
                      src={editingPerson.photo}
                      alt="Current"
                      style={{ maxWidth: 100, maxHeight: 100, borderRadius: 4 }}
                    />
                    <button
                      type="button"
                      onClick={() => setEditingPerson({ ...editingPerson, photo: "" })}
                      style={{ marginLeft: 8, color: "#ef5350" }}
                      className="adm-btn"
                    >
                      Remove
                    </button>
                  </div>
                )}
                <Dropzone
                  title={editingPerson.photo ? "Replace photo" : "Drop photo here or click"}
                  hint="One photo (jpg, png, etc.)"
                  onFiles={async (files) => {
                    const file = files[0];
                    if (!file) return;
                    try {
                      const dataUrl = await fileToPhoto(file, 800, 0.85);
                      const res = await fetch("/api/about-contact?action=about-upload-photo", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ photo: dataUrl }),
                      });
                      const result = await res.json();
                      if (!result.success) throw new Error(result.error || "Upload failed");
                      setEditingPerson({ ...editingPerson, photo: result.url });
                    } catch (error) {
                      notify("error", error instanceof Error ? error.message : "Could not upload photo");
                    }
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="adm-btn is-primary">
                  Save
                </button>
                <button type="button" className="adm-btn" onClick={() => setEditingPerson(null)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
