"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Shows a "back soon" screen to visitors when Maintenance mode is switched on in the admin panel. */
export default function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const [state, setState] = useState<{ on: boolean; name: string }>({ on: false, name: "" });
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
    fetch(`/api/admin-content?action=settings-get&t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setState({ on: data.data.maintenanceMode === "1", name: data.data.siteName || "" });
      })
      .catch(() => {});
  }, [isAdmin, pathname]);

  if (!isAdmin && state.on) {
    return (
      <main
        id="main-content"
        style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center", background: "var(--bg)", color: "var(--ink)" }}
      >
        <div>
          <p style={{ letterSpacing: "0.25em", textTransform: "uppercase", fontSize: 12, color: "var(--bronze)" }}>
            {state.name || "3S Landkraft LLP"}
          </p>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 48px)", margin: "16px 0" }}>We&apos;ll be back shortly.</h1>
          <p style={{ color: "var(--ink-dim)" }}>The website is being updated. Please check back soon.</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
