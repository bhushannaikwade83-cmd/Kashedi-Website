const SETTINGS_URL =
  "https://api1.digitrixmedia.com/KASHEDI/api/admin-content-api.php?action=settings-get";

export const DEFAULT_EVENT = { date: "2027-01-17", time: "12:00 PM" };

export type ExtraRsvp = { name: string; phone: string };

export type InvitationSettings = {
  venue: string;
  date: string;
  time: string;
  rsvp: ExtraRsvp;
  formUrl: string;
};

// Only http(s) links are accepted, so the button cannot point at javascript: or other schemes.
function safeUrl(value: unknown): string {
  const url = text(value, 500);
  return /^https?:\/\/\S+$/i.test(url) ? url : "";
}

function text(value: unknown, max = 200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function getInvitationSettings(): Promise<InvitationSettings> {
  let saved: Record<string, unknown> = {};
  try {
    const response = await fetch(SETTINGS_URL, { cache: "no-store" });
    const data = await response.json();
    if (data?.data && typeof data.data === "object") saved = data.data;
  } catch {
    saved = {};
  }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text(saved.invitationDate))
    ? text(saved.invitationDate)
    : DEFAULT_EVENT.date;
  return {
    venue: text(saved.invitationVenue),
    date,
    time: text(saved.invitationTime, 40) || DEFAULT_EVENT.time,
    rsvp: {
      name: text(saved.invitationRsvpName, 80),
      phone: text(saved.invitationRsvpPhone, 20),
    },
    formUrl: safeUrl(saved.invitationFormUrl),
  };
}

// Digits only, with a leading "+" kept, for tel: and wa.me links.
export function phoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function isInvitationExpired(date: string): boolean {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  return today > date;
}

export function formatEventDate(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return {
    label: d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
    weekday: d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" }),
    year: d.toLocaleDateString("en-GB", { year: "numeric", timeZone: "UTC" }),
  };
}

export function partnerSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function partnerNameFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
