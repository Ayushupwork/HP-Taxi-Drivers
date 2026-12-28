"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Camera,
  Car,
  CheckCircle2,
  Clock,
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
import {
  fetchVerifiedDriverById,
  fetchDriverOpenDailyCabs,
  formatCabDate,
  formatCabTime,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./DriverDetail.css";

interface VehiclePhotoItem {
  key: "front";
  label: string;
  url: string;
}

export interface DriverDetailClientProps {
  driverId: string;
  initialDriver?: Driver | null;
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

export default function DriverDetailClient({
  driverId,
  initialDriver = null,
}: DriverDetailClientProps) {
  const { lang, t } = useLanguage();
  const d = t.driverDetail;
  const isHi = lang === "hi";

  const rawId = String(driverId || "");
  const seedDriver =
    initialDriver ||
    TOP_DRIVERS.find((item) => String(item.id) === rawId) ||
    null;

  const [driver, setDriver] = useState<Driver | null>(seedDriver);
  const [loading, setLoading] = useState<boolean>(!seedDriver);
  const [activeCabs, setActiveCabs] = useState<SupabaseDailyCabRow[]>([]);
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

    if (initialDriver && String(initialDriver.id) === rawId) {
      setDriver(initialDriver);
      setLoading(false);
      return;
    }

    let active = true;
    setProfileImgFailed(false);
    setBrokenGalleryKeys({});
    setLightboxIndex(null);
    setLoading(!seedDriver);

    fetchVerifiedDriverById(rawId).then((resolved) => {
      if (active) {
        setDriver(resolved);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [rawId, initialDriver, seedDriver]);

  // Check if this driver has any upcoming open Daily Cab (reuses 45s cache)
  useEffect(() => {
    if (!driver) {
      setActiveCabs([]);
      return;
    }
    let mounted = true;
    fetchDriverOpenDailyCabs(driver.id, driver.vehicleNumber).then((rows) => {
      if (mounted) {
        setActiveCabs(rows);
      }
    });
    return () => {
      mounted = false;
    };
  }, [driver]);

  const galleryPhotos: VehiclePhotoItem[] = useMemo(() => {
    const frontUrl = driver?.taxiPhotos?.front?.trim() || "";
    if (!frontUrl || brokenGalleryKeys.front) {
      return [];
    }
    return [
      {
        key: "front",
        label: d.photoFrontLabel,
        url: frontUrl,
      },
    ];
  }, [driver, brokenGalleryKeys.front, d.photoFrontLabel]);

  // Keyboard navigation for Vehicle Front Photo Lightbox
  useEffect(() => {
    if (lightboxIndex === null || galleryPhotos.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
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

  const plateDisplay = (driver.vehicleNumber || "HP TAXI").trim().toUpperCase();
  const cleanLocationText = `${driver.location[lang]
    .trim()
    .replace(/,+$/, "")}, ${driver.district[lang]}`;
  const profileWhatsappMsg = isHi
    ? `नमस्ते ${driver.name.hi.trim()} जी, मुझे hptaxihub.com पर आपकी ${driver.vehicle.hi.trim()} (${plateDisplay}, ${cleanLocationText}) की प्रोफ़ाइल मिली। मुझे यात्रा के लिए टैक्सी की जानकारी चाहिए। क्या आप उपलब्ध हैं?`
    : `Namaste ${driver.name.en.trim()} ji, I found your ${driver.vehicle.en.trim()} (${plateDisplay}) profile in ${cleanLocationText} on hptaxihub.com. I would like to inquire about booking a cab. Are you available?`;
  const whatsappUrl = `https://wa.me/91${cleanWhatsapp}?text=${encodeURIComponent(
    profileWhatsappMsg
  )}`;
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
                alt={`${driver.name[lang]} — ${driver.vehicle[lang]} taxi in ${driver.district[lang]}`}
                width={270}
                height={310}
                decoding="async"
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

                {driver.isFoundingDriver && (
                  <span className="driver-detail-founding-pill">
                    <Award size={14} />
                    <span>
                      {isHi ? "संस्थापक ड्राइवर" : "Founding Driver"}
                    </span>
                  </span>
                )}

                {activeCabs.length > 0 && (
                  <span className="driver-detail-live-cab-pill">
                    <span className="driver-live-cab-dot" />
                    <span>
                      {isHi
                        ? "खाली वापसी ट्रिप उपलब्ध"
                        : "Empty Return Trip Active"}
                    </span>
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
            {/* LIVE ACTIVE EMPTY-RETURN / DAILY CAB BANNER (When Driver Has Upcoming Open Cab) */}
            {activeCabs.length > 0 && (
              <section
                className="driver-active-cab-section"
                aria-label={
                  isHi
                    ? "ड्राइवर की सक्रिय डेली कैब ट्रिप"
                    : "Active Empty Return Daily Cab"
                }
              >
                <div className="driver-active-cab-head">
                  <span className="driver-active-cab-badge">
                    <span className="driver-live-cab-dot" />
                    <span>
                      {isHi
                        ? "खाली वापसी / डेली कैब उपलब्ध"
                        : "Empty Return Trip Active"}
                    </span>
                  </span>

                  <Link href="/daily-cabs" className="driver-active-cab-all">
                    <span>
                      {isHi ? "सभी डेली कैब्स देखें" : "View All Daily Cabs"}
                    </span>
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <div className="driver-active-cab-list">
                  {activeCabs.map((cab) => {
                    const total = Math.max(1, Number(cab.total_seats) || 4);
                    const booked = Math.max(0, Number(cab.booked_seats) || 0);
                    const emptySeats = Math.max(1, total - booked);
                    const cabWaMsg = isHi
                      ? `नमस्ते ${driver.name.hi}, मैंने hptaxihub.com पर आपकी ${cab.from_location} से ${cab.to_location} (${formatCabDate(cab.travel_date)}, ${formatCabTime(cab.travel_time)}) की डेली कैब देखी। क्या सीट उपलब्ध है?`
                      : `Hello ${driver.name.en}, I saw your ${cab.from_location} to ${cab.to_location} Daily Cab (${formatCabDate(cab.travel_date)} at ${formatCabTime(cab.travel_time)}) on hptaxihub.com. Are seats available?`;
                    const cabWaHref = `https://wa.me/91${cleanWhatsapp}?text=${encodeURIComponent(
                      cabWaMsg
                    )}`;

                    return (
                      <div
                        key={String(cab.id)}
                        className="driver-active-cab-row"
                      >
                        <div className="driver-active-cab-route">
                          <strong>{cab.from_location}</strong>
                          <ArrowRight size={16} />
                          <strong>{cab.to_location}</strong>
                        </div>

                        <div className="driver-active-cab-meta">
                          <span className="driver-active-cab-chip">
                            <Calendar size={13} />
                            <span>{formatCabDate(cab.travel_date)}</span>
                          </span>
                          <span className="driver-active-cab-chip">
                            <Clock size={13} />
                            <span>{formatCabTime(cab.travel_time)}</span>
                          </span>
                          <span className="driver-active-cab-seats">
                            {isHi
                              ? `${emptySeats} सीट खाली`
                              : `${emptySeats} ${
                                  emptySeats === 1 ? "Seat" : "Seats"
                                } Empty`}
                          </span>
                        </div>

                        <div className="driver-active-cab-actions">
                          <a
                            href={telHref}
                            className="driver-active-cab-call"
                          >
                            <PhoneCall size={14} />
                            <span>{isHi ? "कॉल करें" : "Call"}</span>
                          </a>
                          <a
                            href={cabWaHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="driver-active-cab-wa"
                          >
                            <MessageCircle size={14} />
                            <span>{isHi ? "सीट पूछें" : "Book Seat"}</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* MAIN SECTION: Car Front Photo (Yellow Plate) */}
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

                <div className="driver-gallery-grid count-1">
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
                          alt={`${driver.name[lang]} — ${driver.vehicle[lang]} taxi in ${driver.district[lang]} (${photo.label})`}
                          width={400}
                          height={300}
                          loading="lazy"
                          decoding="async"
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

            {/* Upgraded Info Sections */}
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
                <span>{plateDisplay}</span>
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
              <img
                src={activeLightboxPhoto.url}
                alt={`${driver.vehicle[lang]} — ${activeLightboxPhoto.label}`}
                width={800}
                height={600}
                decoding="async"
              />
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
