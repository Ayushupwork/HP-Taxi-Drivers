"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { Menu, X, UserPlus, Languages, User, LogIn, Car } from "lucide-react";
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
  const [hasCabProfile, setHasCabProfile] = useState<boolean | null>(null);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let mounted = true;

    const checkCabProfile = async (user: SupabaseUser | null) => {
      if (!user) {
        if (mounted) setHasCabProfile(null);
        return;
      }
      try {
        let { data, error } = await supabase
          .from("drivers")
          .select("id")
          .eq("user_id", user.id)
          .limit(1);

        if (error && /user_id/i.test(error.message) && user.email) {
          const retry = await supabase
            .from("drivers")
            .select("id")
            .eq("email", user.email)
            .limit(1);
          data = retry.data;
        }

        if (mounted) {
          setHasCabProfile(Array.isArray(data) && data.length > 0);
        }
      } catch {
        if (mounted) setHasCabProfile(null);
      }
    };

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) {
          const user = data.session?.user ?? null;
          setAuthUser(user);
          void checkCabProfile(user);
        }
      })
      .catch(() => undefined);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        const user = nextSession?.user ?? null;
        setAuthUser(user);
        void checkCabProfile(user);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const firstName = extractFirstName(authUser);
  const showConvertToCab = Boolean(authUser && hasCabProfile === false);

  return (
    <div className="site-sticky-header">
      <TopBar />
      <header className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo" onClick={() => setOpen(false)}>
            <div className="navbar-logo-frame">
              <img
                src="/images/logo.webp"
                alt="Taxi Hub logo – taxi and cab service in Himachal Pradesh"
                width={83}
                height={74}
                decoding="async"
              />
            </div>
            <div className="navbar-brand-group">
              <span className="navbar-brand">{t.nav.brandName}</span>
              <span className="navbar-tagline">{t.nav.brandTagline}</span>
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
              <div className="navbar-auth-group navbar-cta-desktop">
                {showConvertToCab && (
                  <Link
                    href="/register"
                    className="navbar-convert-pill"
                    title={
                      lang === "hi"
                        ? "अपनी टैक्सी को कैब में बदलें"
                        : "Convert your account to a Taxi / Cab profile"
                    }
                  >
                    <Car size={14} />
                    <span>
                      {lang === "hi" ? "कैब में बदलें" : "Convert to Cab"}
                    </span>
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  className="navbar-cta navbar-user-greeting"
                  title={lang === "hi" ? "ड्राइवर डैशबोर्ड खोलें" : "Open Driver Dashboard"}
                >
                  <span className="navbar-user-avatar-dot">
                    <User size={13} />
                  </span>
                  <span>
                    {lang === "hi" ? `नमस्ते, ${firstName}` : `Hi, ${firstName}`}
                  </span>
                </Link>
              </div>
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
              <div className="navbar-mobile-auth-btns">
                {showConvertToCab && (
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="navbar-convert-pill navbar-convert-mobile"
                  >
                    <Car size={15} />
                    <span>
                      {lang === "hi"
                        ? "कैब में बदलें (टैक्सी जोड़ें)"
                        : "Convert to Cab"}
                    </span>
                  </Link>
                )}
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
              </div>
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
