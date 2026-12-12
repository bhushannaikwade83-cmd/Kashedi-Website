"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/fx/Icon";

type Tone = "success" | "error";
interface Toast {
  id: number;
  tone: Tone;
  message: string;
}

const ToastContext = createContext<(tone: Tone, message: string) => void>(() => {});

/** Shows short confirmations and errors in the corner of the admin panel. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const notify = useCallback((tone: Tone, message: string) => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, tone, message }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4200);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="adm-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="adm-toast" data-tone={toast.tone}>
            <Icon name={toast.tone === "success" ? "check" : "alert"} />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="adm-page-head">
      <div>
        <p className="adm-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </div>
  );
}

const statusTones: Record<string, "green" | "amber" | "red"> = {
  available: "green",
  reserved: "amber",
  booked: "red",
  sold: "red",
};

export function StatusBadge({ status }: { status: string }) {
  const value = (status || "available").toLowerCase();
  return (
    <span className="adm-badge" data-tone={statusTones[value] ?? "green"}>
      {value}
    </span>
  );
}

export function ErrorBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="adm-alert" role="alert">
      <Icon name="alert" />
      <p>{message}</p>
      <button type="button" onClick={onDismiss} aria-label="Dismiss">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

/** Asks before a change that cannot be undone. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <>
      <div className="adm-overlay" style={{ zIndex: 105 }} onClick={onCancel} />
      <div className="adm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="adm-confirm-title">
        <h2 id="adm-confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="adm-dialog-actions">
          <button type="button" className="adm-btn" onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button type="button" className="adm-btn is-danger" onClick={onConfirm} disabled={busy}>
            <Icon name="trash" size={15} />
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </>
  );
}

/** Click-or-drop area for choosing image files. */
export function Dropzone({
  multiple = false,
  allowVideo = false,
  disabled = false,
  title,
  hint,
  onFiles,
}: {
  multiple?: boolean;
  /** also accept video files */
  allowVideo?: boolean;
  disabled?: boolean;
  title: string;
  hint: string;
  onFiles: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []).filter(
      (file) => file.type.startsWith("image/") || (allowVideo && file.type.startsWith("video/"))
    );
    if (files.length > 0) onFiles(files);
    if (input.current) input.current.value = "";
  };

  return (
    <label
      className={`adm-drop ${over ? "is-over" : ""} ${disabled ? "is-disabled" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (!disabled) take(event.dataTransfer.files);
      }}
    >
      <Icon name="upload" size={26} />
      <b>{title}</b>
      <small>{hint}</small>
      <input
        ref={input}
        type="file"
        accept={allowVideo ? "image/*,video/*" : "image/*"}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => take(event.target.files)}
        className="fx-sr"
        style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
      />
    </label>
  );
}
