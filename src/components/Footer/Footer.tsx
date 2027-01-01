"use client";

import Link from "next/link";
import { ShieldCheck, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import DriverCtaBanner from "@/components/DriverCtaBanner";
import InstallAppButton from "@/components/InstallAppButton/InstallAppButton";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import "./Footer.css";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <>
      <DriverCtaBanner />
      <footer id="contact" className="footer">
        <div className="footer-top-accent" />
        <div className="container">
          <div className="footer-grid">
            {/* Compact Brand Column */}
            <div className="footer-brand-col">
              <div className="footer-brand-row">
                <Link href="/" className="footer-logo">
                  <div className="footer-logo-frame">
                    <img
                      src="/images/logo.webp"
                      alt="Taxi Hub logo – taxi and cab service in Himachal Pradesh"
                      width={59}
                      height={52}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <span className="footer-title">{t.footer.brandName}</span>
                </Link>
                <div className="footer-trust-pill">
                  <ShieldCheck size={14} />
                  <span>taxihub.in</span>
                </div>
              </div>
              <p className="footer-text">{t.footer.desc}</p>
              <InstallAppButton />
            </div>

            {/* Two Compact Link Groups */}
            <div className="footer-links-columns">
              {/* Group 1 (Left Side): Legal & Info */}
              <div className="footer-link-group">
                <h4 className="footer-heading">{t.footer.legalInfoTitle}</h4>
                <ul className="footer-list">
                  <li>
                    <Link href="/terms">
                      <span>{t.footer.terms}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy">
                      <span>{t.footer.privacy}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/faq">
                      <span>{t.footer.faq}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Group 2 (Right Side): Quick Links */}
              <div className="footer-link-group">
                <h4 className="footer-heading">{t.footer.quickLinksTitle}</h4>
                <ul className="footer-list">
                  <li>
                    <Link href="/drivers">
                      <span>{t.footer.drivers}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/daily-cabs">
                      <span>{t.footer.dailyCabs}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog">
                      <span>{t.footer.blog}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact">
                      <span>{t.nav.contact}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <nav className="footer-popular" aria-labelledby="footer-popular-h">
            <h4 id="footer-popular-h" className="footer-heading">
              {t.footer.popularTitle}
            </h4>
            <ul className="footer-popular-list">
              {SEO_LANDING_PAGES.map((p) => (
                <li key={p.slug}>
                  <Link href={`/${p.slug}`}>{p.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-bottom">
            <p className="footer-rights">{t.footer.rights}</p>
            <p className="footer-credit">
              {t.footer.designedByPrefix} <strong>{t.footer.authorName}</strong>{" "}
              | {t.footer.mobileLabel}:{" "}
              <a href="tel:+918219743301" className="footer-phone-link">
                <strong>+91-8219743301</strong>
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
