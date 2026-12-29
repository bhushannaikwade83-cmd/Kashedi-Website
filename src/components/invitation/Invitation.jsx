"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_EVENT, formatEventDate, partnerSlug, phoneDigits } from "@/lib/invitationSettings";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  MessageCircle,
  Pause,
  Phone,
  Play,
  RotateCcw,
} from "lucide-react";

const logo = { url: "/invitation/vanaha-logo.jpeg" };
const welcome = { url: "/invitation/grand-welcome.jpeg" };
const wellness = { url: "/invitation/wellness.jpeg" };
const clubhouse = { url: "/invitation/clubhouse.jpeg" };
const heritage = { url: "/invitation/heritage.jpeg" };
const hillside = { url: "/invitation/hillside.webp" };

export const LAST = 7;
export const SCENE_MS = 4500;
export const OPEN_MS = 1300;
export const WEBSITE = "https://3slandkraftllp.co.in";
export const PHOTOS = [logo.url, welcome.url, wellness.url, clubhouse.url, heritage.url, hillside.url];

const SHOWCASE = {
  2: {
    eyebrow: "The grand welcome",
    lines: ["Some places you visit.", <em key="e">This one you own.</em>],
    photo: welcome.url,
    caption: "A premium hill resort destination in the making.",
  },
  3: {
    eyebrow: "Wellness & leisure",
    lines: ["Where luxury", "meets nature."],
    photo: wellness.url,
    caption: "Infinity pool · Spa · Open-air yoga",
  },
  4: {
    eyebrow: "The grand clubhouse",
    lines: ["A distinguished", "lifestyle."],
    photo: clubhouse.url,
    caption: "Premium villas · Dining · Resort amenities",
  },
  5: {
    eyebrow: "Heritage",
    lines: ["Stand where", "history was made."],
    photo: heritage.url,
    caption: "Inspired by the majestic Sahyadris.",
    arch: true,
  },
};

// Fixed values (no randomness) so the server and the browser draw the same dust.
export const DUST = Array.from({ length: 16 }, (_, n) => ({
  "--x": `${(n * 37 + 9) % 100}%`,
  "--s": `${2 + (n % 3)}px`,
  "--t": `${11 + ((n * 5) % 9)}s`,
  "--dl": `${-((n * 13) % 17)}s`,
  "--dx": `${((n * 29) % 80) - 40}px`,
}));

const delay = (seconds) => ({ "--d": `${seconds}s` });

export function Corner({ position }) {
  return (
    <svg className={`inv-corner inv-corner--${position}`} viewBox="0 0 46 46" fill="none" aria-hidden="true">
      <path d="M1 45V11C1 5.5 5.5 1 11 1h34" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 34V15c0-3.9 3.1-7 7-7h19" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
      <circle cx="8" cy="8" r="1.8" fill="currentColor" />
    </svg>
  );
}

function Rule({ at = 0 }) {
  return (
    <div className="inv-rule" style={delay(at)} aria-hidden="true">
      <i />
    </div>
  );
}

function Title({ lines, at = 0.25 }) {
  return (
    <h1 className="inv-title">
      {lines.map((line, n) => (
        <span className="inv-line" key={n}>
          <span style={delay(at + n * 0.14)}>{line}</span>
        </span>
      ))}
    </h1>
  );
}

function Photo({ src, alt, variant }) {
  return (
    <div className={`inv-photo${variant ? ` inv-photo--${variant}` : ""}`}>
      <div className="inv-photo-inner">
        <img src={src} alt={alt} decoding="async" />
      </div>
    </div>
  );
}

function Filled({ name, value }) {
  const text = value.trim();
  return (
    <span data-fill={name} className={text ? "inv-filled" : "inv-blank"}>
      {text}
    </span>
  );
}

export function Scene({ index, opening, onOpen, venue, partner, invitedBy, eventDate = DEFAULT_EVENT.date, eventTime = DEFAULT_EVENT.time, extraRsvp, formUrl }) {
  const event = formatEventDate(eventDate);
  if (index === 0) {
    return (
      <>
        <p className="inv-eyebrow inv-rise">3S Landkraft LLP · Mumbai</p>
        <Rule at={0.1} />
        <p className="inv-eyebrow inv-rise" style={delay(0.2)}>
          By special invitation only
        </p>
        <Title lines={["A privilege", "reserved for you."]} at={0.35} />
        <div className={`inv-envelope${opening ? " is-opening" : ""}`} onClick={onOpen} aria-hidden="true">
          <div className="inv-env-back" />
          <div className="inv-env-letter">
            <span>You are invited</span>
            <strong>3S Vanaha</strong>
          </div>
          <div className="inv-env-front" />
          <svg className="inv-env-seams" viewBox="0 0 340 200" preserveAspectRatio="none" fill="none">
            <path d="M0 0 170 116 340 0M0 200 132 90M340 200 208 90" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
          </svg>
          <div className="inv-env-flap" />
          <div className="inv-seal">3S</div>
        </div>
        <div className="inv-rise" style={delay(0.9)}>
          <button type="button" className="inv-btn inv-btn--shine" data-act="open" onClick={onOpen} disabled={opening}>
            Tap to Reveal
          </button>
        </div>
        <p className="inv-eyebrow inv-rise" style={{ ...delay(1.05), marginTop: 22 }}>
          Kolhapur · {event.year}
        </p>
      </>
    );
  }

  if (index === 1) {
    return (
      <>
        <p className="inv-eyebrow inv-rise">Introducing</p>
        <Photo src={logo.url} alt="3S Vanaha Resort Mini Mahabaleshwar" variant="logo" />
        <Rule at={0.7} />
        <Title lines={["Nature. Luxury.", <em key="e">Legacy.</em>]} at={0.8} />
      </>
    );
  }

  const showcase = SHOWCASE[index];
  if (showcase) {
    return (
      <>
        <p className="inv-eyebrow inv-rise">{showcase.eyebrow}</p>
        <Title lines={showcase.lines} />
        <Photo src={showcase.photo} alt={showcase.eyebrow} variant={showcase.arch ? "arch" : undefined} />
        <p className="inv-text inv-gold inv-rise" style={delay(0.9)}>
          {showcase.caption}
        </p>
        <p className="inv-note inv-rise" style={delay(1.05)}>
          Artist’s impression · planned development
        </p>
      </>
    );
  }

  if (index === 6) {
    return (
      <>
        <p className="inv-eyebrow inv-rise">A select circle of distinguished investors</p>
        <Title lines={["Kolhapur"]} />
        <Photo src={hillside.url} alt="Iconic hillside view" />
        <h2 className="inv-subtitle inv-rise" style={delay(0.8)}>
          Elite Investor Meet
        </h2>
        <p className="inv-text inv-rise" style={delay(0.95)}>
          Discover premium villa ownership and long-term investment potential.
        </p>
      </>
    );
  }

  return (
    <>
      <p className="inv-eyebrow inv-rise">By exclusive invitation only</p>
      <h2 className="inv-subtitle inv-rise" style={{ ...delay(0.12), marginTop: 16 }}>
        3S VANAHA RESORT
      </h2>
      <p className="inv-eyebrow inv-rise" style={{ ...delay(0.2), marginTop: 8 }}>
        Mini Mahabaleshwar
      </p>
      <Rule at={0.3} />
      <h1 className="inv-date">
        <span className="inv-line">
          <span style={delay(0.4)}>{event.label}</span>
        </span>
      </h1>
      <p className="inv-text inv-gold inv-rise" style={delay(0.55)}>
        {event.weekday} · {eventTime} onwards
      </p>
      <div className="inv-panel inv-rise" style={delay(0.7)}>
        <p>
          Venue address: <Filled name="venue" value={venue} />
        </p>
        <p>
          We look forward to welcoming you and your family. For this exclusive gathering, we kindly request guests
          above 16 years of age.
        </p>
      </div>
      <div className="inv-rise" style={delay(0.85)}>
        <p className="inv-eyebrow">RSVP</p>
        <p className="inv-text">
          Ms. Shilpa P. Kurane
          <br />
          +91 86239 73745
        </p>
        <div className="inv-actions">
          <a className="inv-btn" href="tel:+918623973745">
            <Phone aria-hidden="true" />
            Call RSVP
          </a>
          {formUrl ? (
            <a className="inv-btn" href={formUrl}>
              <FileText aria-hidden="true" />
              Fill the form
            </a>
          ) : (
            <a className="inv-btn" href="https://wa.me/918623973745">
              <MessageCircle aria-hidden="true" />
              WhatsApp RSVP
            </a>
          )}
        </div>
      </div>
      {extraRsvp?.phone && (
        <div className="inv-rise" style={delay(0.95)}>
          <p className="inv-text">
            {extraRsvp.name && (
              <>
                {extraRsvp.name}
                <br />
              </>
            )}
            {extraRsvp.phone}
          </p>
          <div className="inv-actions">
            <a className="inv-btn" href={`tel:+${phoneDigits(extraRsvp.phone)}`}>
              <Phone aria-hidden="true" />
              Call RSVP
            </a>
            {formUrl ? (
              <a className="inv-btn" href={formUrl}>
                <FileText aria-hidden="true" />
                Fill the form
              </a>
            ) : (
              <a className="inv-btn" href={`https://wa.me/${phoneDigits(extraRsvp.phone)}`}>
                <MessageCircle aria-hidden="true" />
                WhatsApp RSVP
              </a>
            )}
          </div>
        </div>
      )}
      <Rule at={1} />
      <div className="inv-rise" style={delay(1.05)}>
        <p className="inv-text">
          {invitedBy ? (
            <>Invited by – {invitedBy}</>
          ) : (
            <>
              Invited by – Channel Partner
              <br />
              <Filled name="partner" value={partner} />
            </>
          )}
        </p>
        <p className="inv-eyebrow" style={{ marginTop: 18 }}>
          Hosted by 3S Landkraft LLP, Mumbai
        </p>
        <p className="inv-text">
          <a className="inv-link" href={WEBSITE} target="_blank" rel="noopener">
            3slandkraftllp.co.in
          </a>
        </p>
      </div>
    </>
  );
}

export default function Invitation({ initialVenue = "", initialPartner = "", showPersonalise = true, invitedBy = "", eventDate = DEFAULT_EVENT.date, eventTime = DEFAULT_EVENT.time, extraRsvp, formUrl }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [opening, setOpening] = useState(false);
  const [venue] = useState(initialVenue);
  const [partner, setPartner] = useState(initialPartner);
  const [origin, setOrigin] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const openTimer = useRef(undefined);

  // Warm up the photos so each scene appears instantly.
  useEffect(() => {
    PHOTOS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    return () => clearTimeout(openTimer.current);
  }, []);

  // Autoplay: scenes 1–6 move on by themselves while playing.
  useEffect(() => {
    if (!playing || index === 0 || index >= LAST) return undefined;
    const id = setTimeout(() => setIndex((i) => Math.min(i + 1, LAST)), SCENE_MS);
    return () => clearTimeout(id);
  }, [playing, index]);

  const open = () => {
    if (opening || index !== 0) return;
    setOpening(true);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    openTimer.current = setTimeout(() => {
      setOpening(false);
      setIndex(1);
      setPlaying(!calm);
    }, OPEN_MS);
  };

  const step = (by) => {
    clearTimeout(openTimer.current);
    setOpening(false);
    setPlaying(false);
    setIndex((i) => Math.max(0, Math.min(LAST, i + by)));
  };

  const replay = () => {
    clearTimeout(openTimer.current);
    setOpening(false);
    setPlaying(false);
    setIndex(0);
  };

  // Same as the original invitation: download a self-contained, personalised HTML file.
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const slug = partnerSlug(partner);
  const shareUrl = `${origin}/invitation${slug ? `/${slug}` : ""}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus("Link copied.");
    } catch {
      setCopyStatus("Could not copy. Select the link and copy it manually.");
    }
  };

  const atEnds = index === 0 || index === LAST;

  return (
    <div className="inv-root">
      <main className="inv-main">
        <div className="inv-stage">
          <Corner position="tl" />
          <Corner position="tr" />
          <Corner position="bl" />
          <Corner position="br" />
          <div className="inv-dust" aria-hidden="true">
            {DUST.map((style, n) => (
              <span key={n} style={style} />
            ))}
          </div>
          <div className="inv-scene" key={index} aria-live="polite">
            <Scene index={index} opening={opening} onOpen={open} venue={venue} partner={partner} invitedBy={invitedBy} eventDate={eventDate} eventTime={eventTime} extraRsvp={extraRsvp} formUrl={formUrl} />
          </div>
        </div>

        <div
          className="inv-progress"
          role="progressbar"
          aria-label="Invitation progress"
          aria-valuemin={0}
          aria-valuemax={LAST}
          aria-valuenow={index}
        >
          {Array.from({ length: LAST }, (_, n) => {
            const scene = n + 1;
            const state = scene < index ? " is-done" : scene === index ? " is-active" : "";
            const live = scene === index && playing && index < LAST ? " is-playing" : "";
            return (
              <div className={`inv-seg${state}${live}`} key={`${scene}-${index}-${playing}`}>
                <i />
              </div>
            );
          })}
        </div>

        <nav className="inv-nav" aria-label="Invitation controls">
          <button type="button" className="inv-btn inv-btn--ghost" onClick={() => step(-1)} disabled={index === 0}>
            <ChevronLeft aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            className="inv-btn inv-btn--ghost"
            onClick={() => setPlaying((p) => !p)}
            disabled={atEnds}
          >
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" className="inv-btn inv-btn--ghost" onClick={() => step(1)} disabled={index === LAST}>
            Next
            <ChevronRight aria-hidden="true" />
          </button>
          <button type="button" className="inv-btn inv-btn--ghost" onClick={replay}>
            <RotateCcw aria-hidden="true" />
            Replay
          </button>
        </nav>

        {showPersonalise && (
          <details className="inv-personalise">
            <summary>
              Channel Partner share link
              <ChevronDown aria-hidden="true" />
            </summary>
            <div className="inv-personalise-body">
              <label className="inv-field">
                Channel Partner
                <input
                  value={partner}
                  onChange={(event) => {
                    setPartner(event.target.value);
                    setCopyStatus("");
                  }}
                  placeholder="Channel Partner name"
                  maxLength={200}
                />
              </label>
              <label className="inv-field">
                Share link
                <input value={shareUrl} readOnly onFocus={(event) => event.target.select()} />
              </label>
              <button type="button" className="inv-btn" onClick={copyLink} disabled={!origin}>
                <Copy aria-hidden="true" />
                Copy link
              </button>
              <p className="inv-hint" role="status">
                {copyStatus}
              </p>
            </div>
          </details>
        )}

        <footer className="inv-footer">
          <p className="inv-note">Private invitation · 3S Landkraft LLP, Mumbai</p>
          <a className="inv-link" href={WEBSITE} target="_blank" rel="noopener">
            3slandkraftllp.co.in
          </a>
        </footer>
      </main>
    </div>
  );
}
