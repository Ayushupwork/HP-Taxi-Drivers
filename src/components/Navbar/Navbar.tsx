"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { Menu, X, UserPlus, Languages, User, LogIn } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import TopBar from "@/components/TopBar/TopBar";
import "./Navbar.css";

function extractFirstName(user: SupabaseUser | null): string {
  if (!user) return "";
  const fullName =
    (user.user_metadata?.full_name as string | undefined)?.trim() || "";
  const rawFirst = fullName
    ? fullName.split(/\s+/)[0]
    : (user.email || "").split("@")[0] || "Driver";
  return rawFirst.length > 14 ? `${rawFirst.slice(0, 14)}…` : rawFirst;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [authUser, setAuthUser] = useState<SupabaseUser | null>(null);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) {
          setAuthUser(data.session?.user ?? null);
        }
      })
      .catch(() => undefined);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setAuthUser(nextSession?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const firstName = extractFirstName(authUser);

  return (
    <div className="site-sticky-header">
      <TopBar />
      <header className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo" onClick={() => setOpen(false)}>
            <div className="navbar-logo-frame">
              <img
                src="/images/logo.webp"
                alt="HP Taxi Hub"
                width={83}
                height={74}
                decoding="async"
              />
            </div>
            <div className="navbar-brand-group">
              <span className="navbar-brand">{t.nav.brandName}</span>
              <span className="navbar-tagline">{t.nav.brandTagline}</span>
              <span className="navbar-mobile-road" aria-hidden="true">
                <svg
                  className="navbar-mobile-taxi-svg"
                  viewBox="0 0 36 18"
                  width="22"
                  height="11"
                  fill="none"
                >
                  <rect x="13" y="1" width="9" height="3.2" rx="1.2" fill="#0f172a" />
                  <path
                    d="M5 10.5L9 5.2C9.6 4.4 10.5 4 11.5 4H23.2C24.3 4 25.3 4.5 26 5.4L29.5 9.8H32.5C33.9 9.8 35 10.9 35 12.3V13.8C35 14.5 34.4 15 33.8 15H2.5C1.7 15 1 14.3 1 13.5V12.2C1 11.3 1.7 10.5 2.6 10.5H5Z"
                    fill="#facc15"
                    stroke="#0f172a"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M10.2 5.7H17V9.4H7.6L10.2 5.7ZM18.8 5.7H23.2L26.2 9.4H18.8V5.7Z"
                    fill="#1e293b"
                  />
                  <circle cx="9.2" cy="14.8" r="2.6" fill="#0f172a" />
                  <circle cx="9.2" cy="14.8" r="1.1" fill="#e2e8f0" />
                  <circle cx="26.8" cy="14.8" r="2.6" fill="#0f172a" />
                  <circle cx="26.8" cy="14.8" r="1.1" fill="#e2e8f0" />
                </svg>
              </span>
            </div>
          </Link>

          <nav className="navbar-links">
            <Link href="/">{t.nav.home}</Link>
            <Link href="/drivers">{t.nav.drivers}</Link>
            <Link href="/daily-cabs">{t.nav.dailyCabs}</Link>
            <Link href="/about">{t.nav.about}</Link>
            <Link href="/blog">{t.nav.blog}</Link>
            <Link href="/travel-help">{t.nav.travelHelp}</Link>
            <Link href="/contact">{t.nav.contact}</Link>
          </nav>

          <div className="navbar-actions">
            <div
              className="lang-switcher"
              role="group"
              aria-label="Language Switcher"
            >
              <Languages size={15} className="lang-switcher-icon" />
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`lang-btn ${lang === "en" ? "active" : ""}`}
                aria-pressed={lang === "en"}
              >
                EN
              </button>
              <span className="lang-divider">|</span>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`lang-btn lang-btn-hi ${
                  lang === "hi" ? "active" : ""
                }`}
                aria-pressed={lang === "hi"}
              >
                हिंदी
              </button>
            </div>

            {authUser ? (
              <Link
                href="/dashboard"
                className="navbar-cta navbar-user-greeting navbar-cta-desktop"
                title={lang === "hi" ? "ड्राइवर डैशबोर्ड खोलें" : "Open Driver Dashboard"}
              >
                <span className="navbar-user-avatar-dot">
                  <User size={13} />
                </span>
                <span>
                  {lang === "hi" ? `नमस्ते, ${firstName}` : `Hi, ${firstName}`}
                </span>
              </Link>
            ) : (
              <Link href="/signup" className="navbar-cta navbar-cta-desktop">
                <UserPlus size={16} className="navbar-cta-icon" />
                <span>{t.nav.cta}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="navbar-hamburger"
              aria-label={t.nav.toggleMenuAria}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="navbar-mobile-menu">
            <Link href="/" onClick={() => setOpen(false)}>
              {t.nav.home}
            </Link>
            <Link href="/drivers" onClick={() => setOpen(false)}>
              {t.nav.drivers}
            </Link>
            <Link href="/daily-cabs" onClick={() => setOpen(false)}>
              {t.nav.dailyCabs}
            </Link>
            <Link href="/about" onClick={() => setOpen(false)}>
              {t.nav.about}
            </Link>
            <Link href="/blog" onClick={() => setOpen(false)}>
              {t.nav.blog}
            </Link>
            <Link href="/travel-help" onClick={() => setOpen(false)}>
              {t.nav.travelHelp}
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)}>
              {t.nav.contact}
            </Link>

            {authUser ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="navbar-cta navbar-user-greeting navbar-cta-mobile"
              >
                <span className="navbar-user-avatar-dot">
                  <User size={13} />
                </span>
                <span>
                  {lang === "hi"
                    ? `नमस्ते, ${firstName} • ड्राइवर डैशबोर्ड`
                    : `Hi, ${firstName} • Driver Dashboard`}
                </span>
              </Link>
            ) : (
              <div className="navbar-mobile-auth-btns">
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="navbar-cta navbar-cta-mobile"
                >
                  <UserPlus size={16} className="navbar-cta-icon" />
                  <span>{t.nav.cta}</span>
                </Link>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="navbar-login-mobile"
                >
                  <LogIn size={15} />
                  <span>{lang === "hi" ? "ड्राइवर लॉगिन" : "Driver Sign In"}</span>
                </Link>
              </div>
            )}
          </div>
        )}
      </header>
    </div>
  );
}
