"use client";

import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/fx/Icon";
import { CountUp } from "@/components/fx/Motion";
import { ErrorBanner, PageHeader, useToast } from "@/components/admin/AdminUI";
import { trackPointer } from "@/lib/pointerFx";

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  date: string;
  status: "new" | "contacted" | "resolved";
}

type Filter = "all" | Enquiry["status"];

const statuses: Enquiry["status"][] = ["new", "contacted", "resolved"];

const statusTone: Record<Enquiry["status"], "amber" | "gold" | "green"> = {
  new: "amber",
  contacted: "gold",
  resolved: "green",
};

const formatDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

export default function EnquiriesPage() {
  const notify = useToast();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEnquiries = async () => {
    try {
      const response = await fetch("/api/admin-content?action=enquiry-list", { cache: "no-store" });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to load enquiries");
      setEnquiries(data.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load enquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const updateStatus = async (id: string, status: Enquiry["status"]) => {
    const previous = enquiries;
    setEnquiries(enquiries.map((e) => (e.id === id ? { ...e, status } : e)));
    try {
      const response = await fetch("/api/admin-content?action=enquiry-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Failed to update status");
    } catch (err) {
      setEnquiries(previous);
      notify("error", err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const countOf = (status: Enquiry["status"]) => enquiries.filter((e) => e.status === status).length;

  const query = search.trim().toLowerCase();
  const shown = enquiries.filter(
    (e) =>
      (filter === "all" || e.status === filter) &&
      (!query || [e.name, e.email, e.phone, e.message].some((value) => value.toLowerCase().includes(query)))
  );

  const stats: Array<{ label: string; value: number; icon: IconName; tone?: string }> = [
    { label: "Total", value: enquiries.length, icon: "inbox" },
    { label: "New", value: countOf("new"), icon: "mail", tone: "amber" },
    { label: "Contacted", value: countOf("contacted"), icon: "phone" },
    { label: "Resolved", value: countOf("resolved"), icon: "check", tone: "green" },
  ];

  const filters: Array<{ key: Filter; label: string; count: number }> = [
    { key: "all", label: "All", count: enquiries.length },
    ...statuses.map((status) => ({ key: status as Filter, label: status, count: countOf(status) })),
  ];

  return (
    <div className="adm-page">
      <PageHeader
        eyebrow="Office"
        title="Enquiries"
        description="Messages from visitors. Mark each one as you follow it up."
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="adm-mini-stats adm-stagger">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="adm-card adm-mini"
            data-tone={stat.tone}
            style={{ "--i": index } as React.CSSProperties}
          >
            <span>
              <Icon name={stat.icon} size={18} />
            </span>
            <div>
              <small>{stat.label}</small>
              <b>
                <CountUp value={stat.value} />
              </b>
            </div>
          </div>
        ))}
      </div>

      <div className="adm-toolbar">
        <div className="adm-chips" role="group" aria-label="Filter enquiries">
          {filters.map((item) => (
            <button
              type="button"
              key={item.key}
              className={`adm-chip ${filter === item.key ? "is-active" : ""}`}
              aria-pressed={filter === item.key}
              onClick={() => setFilter(item.key)}
              style={{ textTransform: "capitalize" }}
            >
              {item.label}
              <b>{item.count}</b>
            </button>
          ))}
        </div>
        <div className="adm-input-wrap">
          <Icon name="search" size={16} />
          <input
            type="search"
            className="adm-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or phone"
            aria-label="Search enquiries"
          />
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="adm-empty">
          <Icon name="inbox" size={30} />
          <p>{loading ? "Loading enquiries…" : enquiries.length === 0 ? "No enquiries yet." : "No enquiries match this view."}</p>
        </div>
      ) : (
        <div className="adm-list adm-stagger">
          {shown.map((enquiry, index) => (
            <article
              key={enquiry.id}
              className="adm-card adm-enq is-hover adm-glow"
              data-status={enquiry.status}
              style={{ "--i": index } as React.CSSProperties}
              onPointerMove={trackPointer}
            >
              <span className="adm-avatar" aria-hidden="true">
                {enquiry.name.charAt(0)}
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="adm-enq-head">
                  <h3>{enquiry.name}</h3>
                  <span className="adm-badge" data-tone={statusTone[enquiry.status]}>
                    {enquiry.status}
                  </span>
                </div>

                <p className="adm-enq-msg">{enquiry.message}</p>

                <div className="adm-enq-foot">
                  <div className="adm-meta">
                    <a href={`mailto:${enquiry.email}`}>
                      <Icon name="mail" size={14} />
                      {enquiry.email}
                    </a>
                    <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`}>
                      <Icon name="phone" size={14} />
                      {enquiry.phone}
                    </a>
                    <span>
                      <Icon name="calendar" size={14} />
                      {formatDate(enquiry.date)}
                    </span>
                  </div>
                  <div className="adm-segment" role="group" aria-label={`Status for ${enquiry.name}`}>
                    {statuses.map((status) => (
                      <button
                        type="button"
                        key={status}
                        className={enquiry.status === status ? "is-active" : ""}
                        aria-pressed={enquiry.status === status}
                        onClick={() => updateStatus(enquiry.id, status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
