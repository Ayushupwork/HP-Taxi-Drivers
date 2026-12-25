"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Camera,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Globe,
  MapPin,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import { TOP_DRIVERS, type Driver } from "@/data/drivers";
import { fetchVerifiedDriverById } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./DriverDetail.css";

interface VehiclePhotoItem {
  key: "front" | "back" | "interior";
  label: string;
  url: string;
}

function formatCleanPhone(raw?: string): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

export default function DriverDetailPage() {
  const params = useParams<{ id: string }>();
  const { lang, t } = useLanguage();
  const d = t.driverDetail;

  const rawId = String(params?.id || "");
  const initialFallback =
    TOP_DRIVERS.find((item) => String(item.id) === rawId) || null;

  const [driver, setDriver] = useState<Driver | null>(initialFallback);
  const [loading, setLoading] = useState<boolean>(!initialFallback);
  const [profileImgFailed, setProfileImgFailed] = useState<boolean>(false);
  const [brokenGalleryKeys, setBrokenGalleryKeys] = useState<
    Record<string, boolean>
  >({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!rawId) {
      setLoading(false);
      return;
    }
    let active = true;
    setProfileImgFailed(false);
    setBrokenGalleryKeys({});
    setLightboxIndex(null);
    setLoading(!initialFallback);

    fetchVerifiedDriverById(rawId).then((resolved) => {
      if (active) {
        setDriver(resolved);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [rawId, initialFallback]);

  const galleryPhotos: VehiclePhotoItem[] = useMemo(() => {
    if (!driver?.taxiPhotos) return [];
    const candidates: {
      key: "front" | "back" | "interior";
      label: string;
      url?: string;
    }[] = [
      {
        key: "front",
        label: d.photoFrontLabel,
        url: driver.taxiPhotos.front,
      },
      {
        key: "back",
        label: d.photoBackLabel,
        url: driver.taxiPhotos.back,
      },
      {
        key: "interior",
        label: d.photoInteriorLabel,
        url: driver.taxiPhotos.interior,
      },
    ];

    return candidates
      .filter(
        (item): item is VehiclePhotoItem =>
          Boolean(item.url && item.url.trim()) && !brokenGalleryKeys[item.key]
      )
      .map((item) => ({
        ...item,
        url: item.url.trim(),
      }));
  }, [
    driver,
    brokenGalleryKeys,
    d.photoFrontLabel,
    d.photoBackLabel,
    d.photoInteriorLabel,
  ]);

  // Keyboard navigation for Vehicle Photo Lightbox
  useEffect(() => {
    if (lightboxIndex === null || galleryPhotos.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev !== null ? (prev + 1) % galleryPhotos.length : null
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev !== null
            ? (prev - 1 + galleryPhotos.length) % galleryPhotos.length
            : null
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, galleryPhotos.length]);

  if (loading) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <ScrollTaxi />
        <main className="driver-detail-main">
          <div className="container" style={{ padding: "80px 24px" }}>
            {t.driversPage.loading}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <ScrollTaxi />
        <main className="driver-detail-main">
          <PageBanner
            badge={t.driversPage.badge}
            title={d.notFoundTitle}
            subtitle={d.notFoundDesc}
          />
          <div className="container">
            <div className="driver-not-found-card">
              <h1>{d.notFoundTitle}</h1>
              <p>{d.notFoundDesc}</p>
              <Link href="/drivers" className="driver-back-cta">
                <ArrowLeft size={17} />
                <span>{d.browseAllBtn}</span>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const cleanPhone = formatCleanPhone(driver.phone);
  const cleanWhatsapp = formatCleanPhone(driver.whatsapp) || cleanPhone;
  const telHref = cleanPhone ? `tel:+91${cleanPhone}` : `tel:${driver.phone}`;
  const whatsappUrl = `https://wa.me/91${cleanWhatsapp}?text=${encodeURIComponent(
    t.topDrivers.whatsappPrefill
  )}`;

  const plateDisplay = (driver.vehicleNumber || "HP TAXI").trim().toUpperCase();
  const cleanLocationText = `${driver.location[lang]
    .trim()
    .replace(/,+$/, "")}, ${driver.district[lang]}`;
  const profilePhotoSrc = profileImgFailed
    ? "/images/drivers/driver-1.svg"
    : driver.photo || "/images/drivers/driver-1.svg";

  const activeLightboxPhoto =
    lightboxIndex !== null ? galleryPhotos[lightboxIndex] || null : null;

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      <main className="driver-detail-main">
        {/* Warm Yellow Pahadi Hero Banner + Road Animation */}
        <PageBanner align="left">
          <Link href="/drivers" className="driver-back-link">
            <ArrowLeft size={17} />
            <span>{d.backToDrivers}</span>
          </Link>

          <div className="driver-profile-hero-card">
            {/* Larger, Sharper Portrait Photo Frame */}
            <div className="driver-profile-photo-wrap">
              <img
                src={profilePhotoSrc}
                alt={driver.name[lang]}
                onError={() => setProfileImgFailed(true)}
              />
              <span className="driver-profile-avail-badge">
                <span className="avail-dot" />
                <span>{driver.availabilityText[lang]}</span>
              </span>
            </div>

            {/* Driver Identity, Shimmering Yellow Plate, Info Pills & Big CTAs */}
            <div className="driver-profile-summary">
              <div className="driver-profile-badges">
                {driver.verified && (
                  <span className="driver-detail-verified">
                    <ShieldCheck size={15} />
                    <span>{d.verifiedOperator}</span>
                  </span>
                )}
              </div>

              <h1 className="driver-profile-name">{driver.name[lang]}</h1>

              {/* Highlighted Commercial Yellow License Plate Badge */}
              <div className="driver-plate-highlight-row">
                <div
                  className="driver-yellow-plate-badge"
                  aria-label={`${d.yellowPlateBadgeTag}: ${plateDisplay}`}
                >
                  <span className="driver-plate-rivet is-left" />
                  <span className="driver-plate-ind">
                    <span className="driver-plate-chakra" />
                    <span>IND</span>
                  </span>
                  <strong className="driver-plate-number">{plateDisplay}</strong>
                  <span className="driver-plate-rivet is-right" />
                </div>

                <span className="driver-plate-caption-pill">
                  <Sparkles size={13} />
                  <span>{d.yellowPlateBadgeTag}</span>
                </span>
              </div>

              {/* Clean Labeled Info Pills */}
              <div className="driver-quick-specs">
                <div className="driver-spec-chip is-location">
                  <MapPin size={16} />
                  <span>
                    <span className="driver-spec-chip-lbl">
                      {d.locationPillLabel}
                    </span>{" "}
                    <strong>{cleanLocationText}</strong>
                  </span>
                </div>

                <div className="driver-spec-chip">
                  <Car size={16} />
                  <span>
                    <strong>{driver.vehicle[lang]}</strong> ({driver.seats}{" "}
                    {t.topDrivers.seaterSuffix})
                  </span>
                </div>

                <div className="driver-spec-chip">
                  <Award size={16} />
                  <span>
                    <strong>
                      {driver.experienceYears} {t.topDrivers.yearsFullSuffix}
                    </strong>
                  </span>
                </div>

                <div className="driver-spec-chip">
                  <Globe size={16} />
                  <span>{driver.languagesSpoken[lang]}</span>
                </div>
              </div>

              {/* Bigger, Bolder Call & WhatsApp Action Buttons */}
              <div className="driver-hero-actions">
                <a href={telHref} className="detail-btn-call">
                  <PhoneCall size={19} />
                  <span>
                    {d.callNowBtn} ({cleanPhone || driver.phone})
                  </span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-btn-whatsapp"
                >
                  <MessageCircle size={19} />
                  <span>{d.whatsappNowBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </PageBanner>

        {/* Main Content Body */}
        <section className="driver-detail-body">
          <div className="container">
            {/* NEW MAIN SECTION: Vehicle Photo Gallery (Front, Back, Interior) */}
            {galleryPhotos.length > 0 && (
              <section
                className="driver-gallery-section"
                aria-labelledby="driver-vehicle-gallery-heading"
              >
                <div className="driver-gallery-header">
                  <div>
                    <span className="driver-gallery-eyebrow">
                      <Camera size={14} />
                      <span>{d.galleryEyebrow}</span>
                    </span>
                    <h2 id="driver-vehicle-gallery-heading">
                      {d.galleryHeading}
                    </h2>
                    <p>{d.gallerySubtitle}</p>
                  </div>

                  <div className="driver-yellow-plate-mini">
                    <span className="driver-plate-ind-mini">IND</span>
                    <strong>{plateDisplay}</strong>
                  </div>
                </div>

                <div
                  className={`driver-gallery-grid count-${galleryPhotos.length}`}
                >
                  {galleryPhotos.map((photo, idx) => (
                    <button
                      key={photo.key}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="driver-gallery-card"
                    >
                      <div className="driver-gallery-img-box">
                        <img
                          src={photo.url}
                          alt={`${driver.vehicle[lang]} — ${photo.label}`}
                          onError={() =>
                            setBrokenGalleryKeys((prev) => ({
                              ...prev,
                              [photo.key]: true,
                            }))
                          }
                        />
                        <span className="driver-gallery-zoom-pill">
                          <ZoomIn size={13} />
                          <span>{d.tapToZoomLabel}</span>
                        </span>
                      </div>

                      <div className="driver-gallery-caption">
                        <span className="driver-gallery-label">
                          <Car size={15} />
                          <strong>{photo.label}</strong>
                        </span>
                        <span className="driver-gallery-plate-tag">
                          {plateDisplay}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Upgraded Info Sections (No Popular Routes) */}
            <div className="driver-detail-grid">
              {/* Left Column: 1. About the Driver + 2. Vehicle & Comfort Details */}
              <div className="driver-detail-left">
                {/* 1. About the Driver */}
                <article className="detail-panel-card">
                  <div className="detail-panel-head">
                    <h2>{d.aboutHeading}</h2>
                  </div>

                  <p className="detail-bio-text">{driver.bio[lang]}</p>

                  <div className="detail-stats-table">
                    <div className="detail-stat-box is-plate-highlight">
                      <span className="detail-stat-label">
                        {d.vehicleNoLabel}
                      </span>
                      <span className="detail-inline-plate">
                        <span className="detail-inline-plate-ind">IND</span>
                        <strong>{plateDisplay}</strong>
                      </span>
                    </div>

                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {d.verifiedStatusLabel}
                      </span>
                      <span className="detail-stat-val is-verified">
                        <ShieldCheck size={15} />
                        <span>{d.verifiedStatusValue}</span>
                      </span>
                    </div>

                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {d.experienceLabel}
                      </span>
                      <span className="detail-stat-val">
                        {driver.experienceYears} {t.topDrivers.yearsFullSuffix}
                      </span>
                    </div>

                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {driver.unionName ? d.unionLabel : d.primaryBaseLabel}
                      </span>
                      <span className="detail-stat-val">
                        {driver.unionName || cleanLocationText}
                      </span>
                    </div>

                    {driver.unionName && (
                      <div className="detail-stat-box is-span-full">
                        <span className="detail-stat-label">
                          {d.primaryBaseLabel}
                        </span>
                        <span className="detail-stat-val">
                          {cleanLocationText}
                        </span>
                      </div>
                    )}
                  </div>
                </article>

                {/* 2. Vehicle & Comfort Details */}
                <article className="detail-panel-card">
                  <div className="detail-panel-head">
                    <h2>{d.vehicleInfoHeading}</h2>
                  </div>

                  <ul className="detail-features-list">
                    <li>
                      <span className="detail-feature-check">
                        <CheckCircle2 size={18} />
                      </span>
                      <span>
                        {d.comfortPointPlatePrefix} (
                        <strong>{plateDisplay}</strong>)
                      </span>
                    </li>
                    <li>
                      <span className="detail-feature-check">
                        <CheckCircle2 size={18} />
                      </span>
                      <span>
                        <strong>
                          {driver.vehicle[lang]} • {driver.seats}{" "}
                          {t.topDrivers.seaterSuffix}
                        </strong>{" "}
                        — {d.comfortPointCabinSuffix}
                      </span>
                    </li>
                    <li>
                      <span className="detail-feature-check">
                        <CheckCircle2 size={18} />
                      </span>
                      <span>
                        {d.comfortPointHillPrefix} (
                        <strong>
                          {driver.experienceYears}{" "}
                          {t.topDrivers.yearsFullSuffix}
                        </strong>
                        )
                      </span>
                    </li>
                    <li>
                      <span className="detail-feature-check">
                        <CheckCircle2 size={18} />
                      </span>
                      <span>{d.comfortPointTrips}</span>
                    </li>
                  </ul>
                </article>
              </div>

              {/* Right Column: 3. Direct Booking — 0% Commission + 4. Quick Safety & Trust Tips */}
              <div className="driver-detail-right">
                {/* 3. Direct Booking — 0% Commission */}
                <article className="detail-booking-card">
                  <div className="detail-booking-top">
                    <div className="detail-booking-icon">
                      <Users size={23} />
                    </div>
                    <span className="detail-booking-eyebrow">
                      {d.directContactBadge}
                    </span>
                  </div>

                  <h3>{d.directContactHeading}</h3>
                  <p>{d.directContactDesc}</p>

                  <div className="detail-booking-btns">
                    <a
                      href={telHref}
                      className="detail-btn-call detail-btn-full"
                    >
                      <PhoneCall size={18} />
                      <span>
                        {d.callNowBtn} ({cleanPhone || driver.phone})
                      </span>
                    </a>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="detail-btn-whatsapp detail-btn-full"
                    >
                      <MessageCircle size={18} />
                      <span>{d.whatsappNowBtn}</span>
                    </a>
                  </div>
                </article>

                {/* 4. Quick Safety & Trust Tips */}
                <article className="detail-safety-card">
                  <div className="detail-safety-head">
                    <div className="detail-safety-icon">
                      <ShieldCheck size={20} />
                    </div>
                    <h3>{d.safetyHeading}</h3>
                  </div>

                  <ol className="detail-safety-list">
                    <li>
                      <span className="detail-safety-num">01</span>
                      <p>{d.safetyTip1}</p>
                    </li>
                    <li>
                      <span className="detail-safety-num">02</span>
                      <p>
                        {d.safetyTip2Prefix} (<strong>{plateDisplay}</strong>){" "}
                        {d.safetyTip2Suffix}
                      </p>
                    </li>
                    <li>
                      <span className="detail-safety-num">03</span>
                      <p>{d.safetyTip3}</p>
                    </li>
                  </ol>
                </article>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Full-Screen Vehicle Photo Lightbox Modal */}
      {activeLightboxPhoto && lightboxIndex !== null && (
        <div
          className="driver-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxPhoto.label}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="driver-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="driver-lightbox-header">
              <div className="driver-lightbox-title">
                <strong>{activeLightboxPhoto.label}</strong>
                <span>
                  {plateDisplay} • {lightboxIndex + 1} / {galleryPhotos.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="driver-lightbox-close"
                aria-label={d.closeModalLabel}
              >
                <X size={20} />
              </button>
            </div>

            <div className="driver-lightbox-stage">
              {galleryPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + galleryPhotos.length) %
                        galleryPhotos.length
                    )
                  }
                  className="driver-lightbox-nav is-prev"
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={22} />
                </button>
              )}

              <img
                src={activeLightboxPhoto.url}
                alt={`${driver.vehicle[lang]} — ${activeLightboxPhoto.label}`}
              />

              {galleryPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % galleryPhotos.length)
                  }
                  className="driver-lightbox-nav is-next"
                  aria-label="Next photo"
                >
                  <ChevronRight size={22} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
