"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, UserPlus, Languages } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import TopBar from "@/components/TopBar/TopBar";
import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  return (
    <>
      <TopBar />
      <header className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-logo" onClick={() => setOpen(false)}>
            <div className="navbar-logo-frame">
              <img src="/images/logo.webp" alt="HP Taxi Drivers" />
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
            <Link href="/contact">{t.nav.contact}</Link>
          </nav>

          <div className="navbar-actions">
            <div className="lang-switcher" role="group" aria-label="Language Switcher">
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
                className={`lang-btn lang-btn-hi ${lang === "hi" ? "active" : ""}`}
                aria-pressed={lang === "hi"}
              >
                हिंदी
              </button>
            </div>

            <Link href="/register" className="navbar-cta navbar-cta-desktop">
              <UserPlus size={16} className="navbar-cta-icon" />
              <span>{t.nav.cta}</span>
              <span className="navbar-free-badge">{t.nav.freeBadge}</span>
            </Link>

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
            <Link href="/contact" onClick={() => setOpen(false)}>
              {t.nav.contact}
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="navbar-cta navbar-cta-mobile"
            >
              <UserPlus size={16} className="navbar-cta-icon" />
              <span>{t.nav.cta}</span>
              <span className="navbar-free-badge">{t.nav.freeBadge}</span>
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
