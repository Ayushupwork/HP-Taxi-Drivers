"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, ShieldCheck, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import DriverCtaBanner from "@/components/DriverCtaBanner";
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
          <div className="footer-brand-col">
            <Link href="/" className="footer-logo">
              <div className="footer-logo-frame">
                <img src="/images/logo.webp" alt="HP Taxi Drivers" />
              </div>
              <span className="footer-title">{t.footer.brandName}</span>
            </Link>
            <p className="footer-text">{t.footer.desc}</p>
            <div className="footer-trust-pill">
              <ShieldCheck size={16} />
              <span>hptaxidriver.com</span>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">{t.footer.quickLinksTitle}</h4>
            <ul className="footer-list">
              <li>
                <Link href="/">
                  <span>{t.footer.home}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/drivers">
                  <span>{t.footer.drivers}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/daily-cabs">
                  <span>{t.footer.dailyCabs}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/fare-calculator">
                  <span>{t.footer.fareCalculator}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/travel-help">
                  <span>{t.footer.travelHelp}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/blog">
                  <span>{t.footer.blog}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/faq">
                  <span>{t.footer.faq}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/about">
                  <span>{t.nav.about}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <span>{t.nav.contact}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/terms" className="footer-legal-link">
                  <span>{t.footer.terms}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="footer-legal-link">
                  <span>{t.footer.privacy}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">{t.footer.contactTitle}</h4>
            <ul className="footer-contact-list">
              <li className="footer-contact-item">
                <span className="footer-icon-badge">
                  <Phone size={15} />
                </span>
                <a href="tel:+918219743301">+91-8219743301</a>
              </li>
              <li className="footer-contact-item">
                <span className="footer-icon-badge">
                  <Mail size={15} />
                </span>
                <a href="mailto:founder@hptaxidriver.com">founder@hptaxidriver.com</a>
              </li>
              <li className="footer-contact-item">
                <span className="footer-icon-badge">
                  <MapPin size={15} />
                </span>
                <span>{t.footer.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-rights">{t.footer.rights}</p>
          <p className="footer-credit">
            {t.footer.designedByPrefix} <strong>{t.footer.authorName}</strong> |{" "}
            {t.footer.mobileLabel}:{" "}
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
