"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Code2,
  Globe,
  Mail,
  MapPin,
  Mountain,
  PhoneCall,
  Quote,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import HowItWorks from "@/components/HowItWorks/HowItWorks";
import { useLanguage } from "@/context/LanguageContext";
import "./About.css";

export default function AboutPage() {
  const { t } = useLanguage();
  const a = t.aboutPage;

  const pillarIcons = [MapPin, PhoneCall, ShieldCheck];

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      <main className="about-page-main">
        {/* 1. Pahadi / Dhauladhar Mountain Top Banner */}
        <PageBanner
          badge={a.bannerBadge}
          badgeIcon={<Mountain size={14} />}
          title={a.bannerTitle}
          subtitle={a.bannerSubtitle}
        />

        {/* 2. About HP Taxi Hub — 2-Column Mission & Problem Solved */}
        <section className="about-mission-section">
          <div className="container">
            <div className="about-mission-grid">
              {/* Left Column: Story & Why Built */}
              <div className="about-mission-copy">
                <span className="about-eyebrow">
                  <Sparkles size={14} />
                  <span>{a.missionEyebrow}</span>
                </span>

                <h2 className="about-section-heading">{a.missionTitle}</h2>

                <p className="about-body-text">{a.missionPara1}</p>
                <p className="about-body-text">{a.missionPara2}</p>

                <div className="about-highlight-banner">
                  <CheckCircle2 size={18} />
                  <span>{a.missionHighlight}</span>
                </div>

                <div className="about-mission-actions">
                  <Link href="/drivers" className="about-btn-navy">
                    <span>{a.missionCtaDrivers}</span>
                    <ArrowRight size={16} />
                  </Link>
                  <Link
                    href="/signup"
                    className="about-btn-yellow"
                  >
                    <UserPlus size={16} />
                    <span>{a.missionCtaRegister}</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: 3 Core Value Pillar Cards */}
              <div className="about-pillars-stack">
                {a.missionPillars.map((pillar, idx) => {
                  const IconComp = pillarIcons[idx] || ShieldCheck;
                  return (
                    <article key={pillar.title} className="about-pillar-card">
                      <div className="about-pillar-icon">
                        <IconComp size={22} />
                      </div>
                      <div className="about-pillar-body">
                        <h3>{pillar.title}</h3>
                        <p>{pillar.desc}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          <SectionRoadTaxi />
        </section>

        {/* 2B. Full Uncut Founder's Message (Moved from Homepage) */}
        <section id="founder-message" className="about-full-founder-section">
          <div className="container">
            <div className="about-full-founder-card">
              <div className="about-full-founder-copy">
                <div className="about-full-founder-meta">
                  <span className="about-full-founder-pill">
                    {t.founder.badge}
                  </span>
                  <Quote size={38} className="about-full-founder-quote" />
                </div>

                <h2 className="about-full-founder-heading">
                  {t.founder.title}
                </h2>

                <p className="about-full-founder-para">{t.founder.para1}</p>
                <p className="about-full-founder-para">{t.founder.para2}</p>
                <p className="about-full-founder-para">{t.founder.para3}</p>

                <div className="about-full-founder-sig">
                  <span className="about-full-founder-sig-bar" />
                  <div className="about-full-founder-sig-details">
                    <p className="about-full-founder-sig-name">
                      {t.founder.signatureLine}
                    </p>
                    <a
                      href={`mailto:${t.founder.email}`}
                      className="about-full-founder-sig-email"
                    >
                      <Mail size={14} />
                      <span>{t.founder.email}</span>
                    </a>
                    <p className="about-full-founder-sig-place">
                      {t.founder.location}
                    </p>
                  </div>
                </div>
              </div>

              <div className="about-full-founder-portrait">
                <div className="about-full-founder-portrait-wrap">
                  <div className="about-full-founder-portrait-glow" />
                  <div className="about-full-founder-portrait-box">
                    <img
                      src="/images/founder.webp"
                      alt={t.founder.photoAlt}
                      width={895}
                      height={1120}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="about-full-founder-plate">
                      <strong>{t.founder.photoCaptionName}</strong>
                      <span>{t.founder.photoCaptionRole}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. How It Works — Warm Cream/Yellow Contrast Directly Below Founder Message */}
        <HowItWorks />

        {/* 4. Meet the Founder — Dark Navy Contrast Below How It Works */}
        <section className="about-founder-section">
          <div className="about-founder-container">
            <div className="about-founder-header">
              <span className="about-eyebrow about-eyebrow-dark">
                <Code2 size={14} />
                <span>{a.founderEyebrow}</span>
              </span>
              <h2 className="about-section-heading">{a.founderSectionTitle}</h2>
            </div>

            <div className="founder-profile-grid">
              {/* Left Column: Balanced Framed Founder Photo */}
              <aside className="founder-profile-left">
                <div className="founder-photo-card">
                  <div className="founder-photo-showcase">
                    <div className="founder-photo-accent-frame" />
                    <div className="founder-photo-container">
                      <img
                        src="/images/founder.webp"
                        alt={a.founderPhotoAlt}
                        width={895}
                        height={1120}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="founder-exp-floating-pill">
                        {a.founderExpBadge}
                      </span>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Right Column: ONE Unified Compact White Card */}
              <div className="founder-content-card">
                {/* 1. Name & Role */}
                <div className="founder-unified-header">
                  <h3 className="founder-full-name">{a.founderName}</h3>
                  <p className="founder-full-role">{a.founderRole}</p>
                </div>

                {/* 2. Short Bio */}
                <p className="founder-full-bio">{a.founderBio}</p>

                {/* 3. Compact Current Role Bar */}
                <div className="founder-current-role-card">
                  <div className="founder-current-role-meta">
                    <span className="founder-role-eyebrow">
                      <Briefcase size={14} />
                      <span>{a.currentRole.heading}</span>
                    </span>
                    <span className="founder-present-badge">
                      <span className="founder-present-dot" />
                      <span>{a.currentRole.badge}</span>
                    </span>
                  </div>

                  <h4 className="founder-current-role-title">
                    {a.currentRole.title}
                  </h4>

                  <div className="founder-role-divider" />

                  <div className="founder-current-role-company">
                    <Building2 size={15} />
                    <span>{a.currentRole.company}</span>
                  </div>
                </div>

                {/* 4. Compact Portfolio & Address Rows */}
                <div className="founder-contact-stack">
                  <a
                    href="https://www.ayushthakur.site"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="founder-stack-card is-link"
                  >
                    <span className="founder-stack-icon">
                      <Globe size={16} />
                    </span>
                    <div className="founder-stack-text">
                      <span className="founder-stack-label">
                        {a.portfolioLabel}
                      </span>
                      <strong className="founder-stack-value is-nowrap">
                        www.ayushthakur.site
                      </strong>
                    </div>
                    <span className="founder-stack-arrow">
                      <ArrowUpRight size={15} />
                    </span>
                  </a>

                  <div className="founder-stack-card is-address-card">
                    <span className="founder-stack-icon">
                      <MapPin size={16} />
                    </span>
                    <div className="founder-stack-text">
                      <span className="founder-stack-label">
                        {a.addressLabel}
                      </span>
                      <strong className="founder-stack-value is-address">
                        {a.editableAddress}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <SectionRoadTaxi reverse />
        </section>
      </main>

      <Footer />
    </div>
  );
}
