"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/fx/Icon";
import { SplitText } from "@/components/fx/Motion";
import "@/components/fx/showcase.css";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!email || !password) {
        setError("Please fill in all fields");
        setLoading(false);
        return;
      }

      // Authenticate with database API
      let data;
      try {
        const response = await fetch("/api/admin-auth?action=login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: email, password }),
        });

        data = await response.json();
      } catch (apiErr) {
        console.error("API call failed:", apiErr);
        setError("Authentication service unavailable");
        setLoading(false);
        return;
      }

      if (!data.success) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }

      // Store token and user info
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_email", data.username);
      localStorage.setItem("admin_name", data.username);

      // Redirect to dashboard
      router.push("/admin/dashboard");
    } catch (err) {
      setError("Authentication failed. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adm-login">
      <div className="adm-login-art" style={{ backgroundImage: "url(/cta-bg.png)" }}>
        <Link href="/" className="adm-brand" style={{ border: 0, padding: 0, height: "auto" }}>
          <span className="adm-brand-mark"><img src="/brand/logo.png" alt="" className="w-full h-full object-contain" /></span>
          <span className="adm-brand-text">
            <b>3S Landkraft LLP</b>
            <small>Admin panel</small>
          </span>
        </Link>
        <div>
          <h1>
            <SplitText text="Shape the" />
            <br />
            <em>
              <SplitText text="retreat." delay={200} />
            </em>
          </h1>
          <p>Manage villas, plots and amenity photos for the website from one calm, focused place.</p>
        </div>
      </div>

      <div className="adm-login-panel">
        <div className="adm-login-card">
          <p className="adm-eyebrow">Admin access</p>
          <h2>Welcome back</h2>
          <p>Authorized personnel only.</p>

          {error && (
            <div className="adm-alert" role="alert">
              <Icon name="alert" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <label className="adm-field">
              <span>Email</span>
              <div className="adm-input-wrap">
                <Icon name="mail" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  autoComplete="username"
                  className="adm-input"
                  disabled={loading}
                />
              </div>
            </label>

            <label className="adm-field">
              <span>Password</span>
              <div className="adm-input-wrap">
                <Icon name="lock" size={16} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="adm-input"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
                </button>
              </div>
            </label>

            <button type="submit" disabled={loading} className="adm-btn is-primary" style={{ padding: "14px 18px" }}>
              {loading ? (
                <>
                  <span className="adm-spin" /> Authenticating…
                </>
              ) : (
                <>
                  Sign in <Icon name="arrowRight" size={16} />
                </>
              )}
            </button>
          </form>

          <Link href="/" className="adm-back">
            <Icon name="arrowLeft" size={14} /> Back to site
          </Link>
        </div>
      </div>
    </div>
  );
}
