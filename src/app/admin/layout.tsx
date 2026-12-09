"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Icon, type IconName } from "@/components/fx/Icon";
import { ToastProvider } from "@/components/admin/AdminUI";
import "./admin.css";

type NavItem = { href: string; label: string; hint: string; icon: IconName };

const navGroups: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Manage",
    items: [
      { href: "/admin/dashboard", label: "Dashboard", hint: "Project overview", icon: "grid" },
      { href: "/admin/villas", label: "Villas", hint: "Manage villas", icon: "home" },
      { href: "/admin/masterplan", label: "Masterplan", hint: "Manage plots", icon: "map" },
      { href: "/admin/amenities", label: "Amenities", hint: "Upload photos", icon: "sparkle" },
      { href: "/admin/gallery", label: "Gallery", hint: "Site images", icon: "image" },
      { href: "/admin/look-around", label: "Look Around", hint: "Manage vantage points", icon: "eye" },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/admin/progress", label: "Progress", hint: "Work done so far", icon: "target" },
      { href: "/admin/about", label: "About", hint: "About page content", icon: "users" },
      { href: "/admin/contact", label: "Contact", hint: "Contact information", icon: "phone" },
      { href: "/admin/pages", label: "Site pages", hint: "Look Around", icon: "book" },
    ],
  },
  {
    label: "Office",
    items: [
      { href: "/admin/enquiries", label: "Enquiries", hint: "Visitor messages", icon: "mail" },
      { href: "/admin/settings", label: "Settings", hint: "Site details", icon: "sliders" },
    ],
  },
];

const navItems = navGroups.flatMap((group) => group.items);

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const isLogin = pathname === "/admin" || pathname.startsWith("/admin/login");
  const [email, setEmail] = useState<string>("");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isLogin) return;
    const token = localStorage.getItem("admin_token");
    const storedEmail = localStorage.getItem("admin_email");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    setEmail(storedEmail || "admin");
  }, [router, isLogin, pathname]);

  // Close the phone menu after moving to another screen.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_email");
    router.push("/admin/login");
  };

  if (isLogin) {
    return (
      <div className="adm">
        <ToastProvider>{children}</ToastProvider>
      </div>
    );
  }

  if (!email) return null;

  const current = navItems.find((item) => pathname.startsWith(item.href));

  return (
    <div className={`adm ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "is-open" : ""}`}>
      <ToastProvider>
        {mobileOpen && <div className="adm-overlay" style={{ zIndex: 55 }} onClick={() => setMobileOpen(false)} />}

        <aside className="adm-side">
          <Link href="/" className="adm-brand" aria-label="Back to the website">
            <span className="adm-brand-mark"><img src="/brand/logo.png" alt="" className="w-full h-full object-contain" /></span>
            <span className="adm-brand-text">
              <b>3S Landkraft LLP</b>
              <small>Admin panel</small>
            </span>
          </Link>

          <nav className="adm-nav" aria-label="Admin">
            {navGroups.map((group, groupIndex) => (
              <div key={group.label} className="adm-nav-group">
                <p className="adm-nav-label">{group.label}</p>
                {group.items.map((item, index) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`adm-link ${active ? "is-active" : ""}`}
                      aria-current={active ? "page" : undefined}
                      title={item.label}
                      style={{ "--i": groupIndex * 5 + index } as React.CSSProperties}
                    >
                      <Icon name={item.icon} size={19} />
                      <span className="adm-link-text">
                        <b>{item.label}</b>
                        <small>{item.hint}</small>
                      </span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="adm-side-foot">
            <button type="button" onClick={handleLogout} className="adm-logout" title="Logout">
              <Icon name="logout" size={19} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className="adm-main">
          <header className="adm-top">
            <div className="adm-top-left">
              <button
                type="button"
                className="adm-icon-btn adm-only-desktop"
                onClick={() => setCollapsed(!collapsed)}
                aria-label={collapsed ? "Expand menu" : "Collapse menu"}
              >
                <Icon name="sidebar" />
              </button>
              <button
                type="button"
                className="adm-icon-btn adm-only-mobile"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Icon name="menu" />
              </button>
              <p className="adm-crumb">
                Admin / <b>{current?.label ?? "Panel"}</b>
              </p>
            </div>
            <div className="adm-top-right">
              <Link href="/" className="adm-btn is-small adm-only-desktop">
                <Icon name="external" size={14} />
                View site
              </Link>
              <div className="adm-user">
                <div className="adm-user-text">
                  <small>Welcome back</small>
                  <b>{email}</b>
                </div>
                <span className="adm-avatar" aria-hidden="true">
                  {email.charAt(0)}
                </span>
              </div>
            </div>
          </header>

          {children}
        </div>
      </ToastProvider>
    </div>
  );
}
