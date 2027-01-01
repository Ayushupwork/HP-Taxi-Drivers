"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Car,
  Clock,
  Info,
  MapPin,
  MessageCircle,
  PhoneCall,
  User,
  Users,
} from "lucide-react";
import type { Driver } from "@/data/drivers";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import {
  formatCabDate,
  formatCabTime,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "@/app/daily-cabs/DailyCabs.css";
import "./HomeDailyCabsSection.css";

interface HomeDailyCabsSectionProps {
  cabs: SupabaseDailyCabRow[];
  drivers?: Driver[];
}

function normalizeTenDigitPhone(raw?: string | null): string {
  const digits = (raw || "").replace(/\D/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function getDriverInitials(name?: string | null): string {
  const cleaned = (name || "").trim();
  if (!cleaned) return "";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return Array.from(parts[0])[0]?.toUpperCase() || "";
  }
  const first = Array.from(parts[0])[0] || "";
  const last = Array.from(parts[parts.length - 1])[0] || "";
  return `${first}${last}`.toUpperCase();
}

function MiniRouteTaxiSvg() {
  return (
    <svg
      width="30"
      height="14"
      viewBox="0 0 60 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="dc-route-taxi-svg"
      aria-hidden="true"
    >
      <rect x="21" y="2" width="16" height="5" rx="2" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
      <path
        d="M9 14 L15 7.5 C16.5 6 18.5 5.5 21 5.5 H38 C40.5 5.5 42.5 6.3 44 8 L50 14 H9 Z"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M18 13 L21 8.5 H28 V13 H18 Z" fill="#0F172A" />
      <path d="M31 8.5 H39 L42.5 13 H31 V8.5 Z" fill="#0F172A" />
      <path
        d="M5 14 H53 C55.5 14 57 15.5 57 17.8 V21 C57 22 56.2 22.8 55 22.8 H6.5 C5 22.8 4 21.8 4 20.5 V16 C4 14.8 4.5 14 5 14 Z"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="1.6"
      />
      <circle cx="15.5" cy="22.5" r="4.3" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.3" />
      <circle cx="15.5" cy="22.5" r="1.5" fill="#FACC15" />
      <circle cx="44.5" cy="22.5" r="4.3" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.3" />
      <circle cx="44.5" cy="22.5" r="1.5" fill="#FACC15" />
    </svg>
  );
}

export default function HomeDailyCabsSection({
  cabs,
  drivers = [],
}: HomeDailyCabsSectionProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === "hi";
  const d = t.dailyCabsPage;
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>(
    {}
  );
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleCabs = useMemo(() => (cabs ? cabs.slice(0, 3) : []), [cabs]);
  const placeholderCount = Math.max(0, 3 - visibleCabs.length);

  const driverMatchMap = useMemo(() => {
    const map: Record<string, { driverId: string; avatarUrl: string | null }> =
      {};
    for (const cab of visibleCabs) {
      const cabKey = String(cab.id);
      const cabDriverId =
        cab.driver_id !== null && cab.driver_id !== undefined
          ? String(cab.driver_id).trim()
          : "";
      const cabPhone = normalizeTenDigitPhone(cab.phone);
      const cabPlate = (cab.taxi_number || "")
        .replace(/\s+/g, "")
        .toUpperCase();
      const cabName = (cab.driver_name || "").trim().toLowerCase();

      const matched = drivers.find((drv) => {
        if (cabDriverId && String(drv.id).trim() === cabDriverId) return true;
        const drvPhone = normalizeTenDigitPhone(drv.phone);
        if (cabPhone && drvPhone && drvPhone === cabPhone) return true;
        const drvPlate = (drv.vehicleNumber || "")
          .replace(/\s+/g, "")
          .toUpperCase();
        if (cabPlate && drvPlate && drvPlate === cabPlate) return true;
        if (
          cabName &&
          (drv.name.en.trim().toLowerCase() === cabName ||
            drv.name.hi.trim().toLowerCase() === cabName)
        ) {
          return true;
        }
        return false;
      });

      const rawPhoto = (matched?.photo || "").trim();
      const isPlaceholder =
        !rawPhoto || /placeholder|default-avatar/i.test(rawPhoto);

      map[cabKey] = {
        driverId: matched ? String(matched.id) : cabDriverId,
        avatarUrl: isPlaceholder ? null : rawPhoto,
      };
    }
    return map;
  }, [visibleCabs, drivers]);

  if (!cabs || cabs.length === 0) {
    return null;
  }

  return (
    <section
      id="daily-cabs-home"
      ref={sectionRef}
      className={`home-dc-section ${revealed ? "is-revealed" : ""}`}
      aria-label={
        isHi ? "आज की वापसी वाली डेली कैब्स" : "Today's Returning Daily Cabs"
      }
    >
      <div className="home-dc-stage">
        {/* Four-Corner Rich Himachal Mountain & Winding Road Illustrations */}
        <div className="home-dc-corners-layer" aria-hidden="true">
          <img
            src="/images/daily-cabs-corners/top-left.webp"
            alt=""
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            className="home-dc-corner home-dc-corner-tl"
          />
          <img
            src="/images/daily-cabs-corners/top-right.webp"
            alt=""
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            className="home-dc-corner home-dc-corner-tr"
          />
          <img
            src="/images/daily-cabs-corners/bottom-left.webp"
            alt=""
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            className="home-dc-corner home-dc-corner-bl"
          />
          <img
            src="/images/daily-cabs-corners/bottom-right.webp"
            alt=""
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            className="home-dc-corner home-dc-corner-br"
          />
        </div>

        {/* Organic Billowing White Mountain Cloud / Mist Layer (Top Heading -> Cards -> Bottom CTA) */}
        <div className="home-dc-cloud-mist" aria-hidden="true">
          <div className="home-dc-cloud-core" />
          <div className="home-dc-cloud-plume home-dc-cloud-top" />
          <div className="home-dc-cloud-plume home-dc-cloud-mid-left" />
          <div className="home-dc-cloud-plume home-dc-cloud-mid-right" />
          <div className="home-dc-cloud-plume home-dc-cloud-bottom" />
        </div>

        <div className="container home-dc-content">
        {/* Centered Section Header Matching Other Homepage Sections */}
        <div className="home-dc-centered-head">
          <span className="home-dc-badge">
            <span className="home-dc-live-dot" aria-hidden="true" />
            <span>
              {isHi
                ? "लाइव खाली वापसी सीटें • 0% कमीशन"
                : "LIVE EMPTY RETURN SEATS • 0% COMMISSION"}
            </span>
          </span>

          <h2 className="home-dc-heading">
            {isHi
              ? "आज की वापसी वाली डेली कैब्स"
              : "Today's Returning Daily Cabs"}
          </h2>

          <p className="home-dc-subtitle">
            {isHi
              ? "पहले से आपके रूट पर वापस लौट रही वेरिफ़ाइड हिमाचल टैक्सियों में कम किराए पर सफ़र करें। सीट बुक करने के लिए सीधे ड्राइवर को कॉल करें।"
              : "Save on fares by riding in verified Himachal taxis already returning on your route. Call the driver directly to book your seat."}
          </p>
        </div>

        {/* Strict 4-Column Left-Aligned Grid (Col 1 -> Col 2 -> Col 3 -> Col 4) */}
        <div className="home-dc-grid">
          {visibleCabs.map((cab, idx) => {
            const cabKey = String(cab.id);
            const total = Math.max(1, Number(cab.total_seats) || 4);
            const booked = Math.max(
              0,
              Math.min(total, Number(cab.booked_seats) || 0)
            );
            const emptySeats = Math.max(0, total - booked);
            const cleanPhone = normalizeTenDigitPhone(cab.phone);
            const cleanWhatsapp =
              normalizeTenDigitPhone(cab.whatsapp) || cleanPhone;
            const formattedDate = formatCabDate(cab.travel_date);
            const formattedTime = formatCabTime(cab.travel_time);
            const plateUpper = (cab.taxi_number || "HP TAXI")
              .trim()
              .toUpperCase();
            const driverDisplayName = (
              cab.driver_name || "Verified Driver"
            ).trim();
            const matchedMeta = driverMatchMap[cabKey];
            const resolvedDriverId =
              matchedMeta?.driverId ||
              (cab.driver_id !== null && cab.driver_id !== undefined
                ? String(cab.driver_id).trim()
                : "");
            const profileHref = resolvedDriverId
              ? `/drivers/${encodeURIComponent(resolvedDriverId)}`
              : "/drivers";
            const avatarUrl = matchedMeta?.avatarUrl || null;
            const avatarFailed = Boolean(failedAvatars[cabKey]);
            const initials = getDriverInitials(driverDisplayName);
            const vehicleLabel = (cab.vehicle_name || "Taxi").trim();

            const waText = isHi
              ? `नमस्ते ${driverDisplayName} जी, मैंने taxihub.in पर आपकी ${cab.from_location} से ${cab.to_location} (${formattedDate}, ${formattedTime}) की ${vehicleLabel} डेली कैब देखी। क्या सीट उपलब्ध है?`
              : `Namaste ${driverDisplayName} ji, I saw your ${vehicleLabel} Daily Cab from ${cab.from_location} to ${cab.to_location} on ${formattedDate} at ${formattedTime} on taxihub.in. Are seats available?`;
            const waHref = `https://wa.me/91${cleanWhatsapp}?text=${encodeURIComponent(
              waText
            )}`;

            return (
              <article
                key={cabKey}
                className="dc-cab-card home-dc-card-item"
                style={{ transitionDelay: `${idx * 80}ms` }}
              >
                <div className="dc-cab-card-accent" />

                {/* 1. Animated Route Visualizer Header */}
                <div
                  className="dc-route-visualizer"
                  aria-label={`${cab.from_location} → ${cab.to_location}`}
                >
                  <div className="dc-route-cities-row">
                    <div className="dc-route-endpoint is-origin">
                      <span className="dc-route-endpoint-lbl">
                        {isHi ? "प्रस्थान" : "FROM"}
                      </span>
                      <strong
                        className="dc-route-city"
                        title={cab.from_location}
                      >
                        {cab.from_location}
                      </strong>
                    </div>

                    <span className="dc-route-mid-arrow" aria-hidden="true">
                      <ArrowRight size={15} />
                    </span>

                    <div className="dc-route-endpoint is-dest">
                      <span className="dc-route-endpoint-lbl">
                        {isHi ? "गंतव्य" : "TO"}
                      </span>
                      <strong
                        className="dc-route-city"
                        title={cab.to_location}
                      >
                        {cab.to_location}
                      </strong>
                    </div>
                  </div>

                  <div className="dc-route-road-stage" aria-hidden="true">
                    <span className="dc-road-origin-dot" />
                    <div className="dc-road-asphalt-track">
                      <div className="dc-road-lane-dashes" />
                      <div className="dc-road-taxi-mover">
                        <MiniRouteTaxiSvg />
                      </div>
                    </div>
                    <span className="dc-road-dest-pin">
                      <MapPin size={14} />
                    </span>
                  </div>
                </div>

                {/* 2. Live Seats Empty Pill */}
                <div className="dc-seats-fixed-row">
                  <span className="dc-seats-empty-pill">
                    <span className="dc-seats-live-dot" aria-hidden="true" />
                    <Users size={13} />
                    <span>
                      {emptySeats}{" "}
                      {emptySeats === 1
                        ? d.seatEmptySingular
                        : d.seatsEmptySuffix}
                    </span>
                  </span>
                </div>

                {/* 3. Dark Navy Date & Time Bar */}
                <div className="dc-datetime-bar">
                  <span className="dc-datetime-item">
                    <Calendar size={14} />
                    <strong>{formattedDate}</strong>
                  </span>
                  <span className="dc-datetime-dot">•</span>
                  <span className="dc-datetime-item">
                    <Clock size={14} />
                    <strong>{formattedTime}</strong>
                  </span>
                </div>

                {/* 4. Vehicle & Driver Row */}
                <div className="dc-vehicle-info-box">
                  <div className="dc-plate-vehicle-row">
                    <span
                      className="dc-yellow-plate"
                      title="Commercial Yellow Number Plate"
                    >
                      <span className="dc-plate-ind">IND</span>
                      <strong>{plateUpper}</strong>
                    </span>

                    <strong
                      className="dc-vehicle-model"
                      title={cab.vehicle_name || "Commercial Taxi"}
                    >
                      <Car size={14} />
                      <span>{cab.vehicle_name || "Commercial Taxi"}</span>
                    </strong>
                  </div>

                  <div className="dc-driver-seats-row">
                    <div className="dc-driver-identity">
                      <span className="dc-driver-avatar home-dc-avatar" aria-hidden="true">
                        {avatarUrl && !avatarFailed ? (
                          <img
                            src={avatarUrl}
                            alt={`${driverDisplayName} — ${vehicleLabel}`}
                            width={36}
                            height={36}
                            loading="lazy"
                            decoding="async"
                            onError={() =>
                              setFailedAvatars((prev) => ({
                                ...prev,
                                [cabKey]: true,
                              }))
                            }
                          />
                        ) : initials ? (
                          <span className="dc-driver-initials">{initials}</span>
                        ) : (
                          <User size={14} />
                        )}
                      </span>

                      <span
                        className="dc-driver-name"
                        title={driverDisplayName}
                      >
                        <span className="dc-driver-name-text">
                          {d.driverLabel}: <strong>{driverDisplayName}</strong>
                        </span>
                      </span>
                    </div>

                    <span className="dc-seats-breakdown">
                      {booked} {d.bookedLabel} / {total} {d.totalLabel}
                    </span>
                  </div>
                </div>

                {/* 5. Direct Negotiation Note */}
                <p className="dc-direct-note">
                  <Info size={14} />
                  <span>{d.directNegotiationNote}</span>
                </p>

                {/* 6. Pinned Bottom Action Buttons */}
                <div className="dc-card-actions">
                  {cleanPhone ? (
                    <a
                      href={`tel:+91${cleanPhone}`}
                      className="dc-action-call"
                    >
                      <PhoneCall size={15} />
                      <span>{d.callDriverBtn}</span>
                    </a>
                  ) : (
                    <span />
                  )}

                  {cleanWhatsapp ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dc-action-whatsapp"
                    >
                      <MessageCircle size={15} />
                      <span>{d.whatsappBtn}</span>
                    </a>
                  ) : (
                    <span />
                  )}

                  <Link href={profileHref} className="dc-action-profile">
                    <span>{d.driverProfileBtn}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}

          {/* Auto-Fill Remaining Grid Slots (Up to 3 Total) With Matching "Coming Soon" Cards */}
          {Array.from({ length: placeholderCount }).map((_, idx) => (
            <article
              key={`coming-soon-${idx}`}
              className="home-dc-coming-card"
              style={{
                transitionDelay: `${(visibleCabs.length + idx) * 80}ms`,
              }}
              aria-label={
                isHi
                  ? "और भी वापसी कैब्स जल्द जुड़ेंगी"
                  : "More Returning Cabs Coming Soon"
              }
            >
              <span className="home-dc-coming-pill">
                {isHi ? "जल्द आ रही है" : "COMING SOON"}
              </span>

              <div className="home-dc-coming-icon" aria-hidden="true">
                <Car size={28} />
              </div>

              <h3 className="home-dc-coming-title">
                {isHi
                  ? "और भी वापसी कैब्स जल्द जुड़ेंगी"
                  : "More Returning Cabs Coming Soon"}
              </h3>

              <p className="home-dc-coming-desc">
                {isHi
                  ? "हिमाचल के सभी रूटों पर नई डेली रिटर्न कैब्स रोज़ जुड़ रही हैं।"
                  : "New daily return routes across Himachal are being added every day."}
              </p>

              <Link href="/dashboard?tab=daily_cabs" className="home-dc-coming-cta">
                <span>
                  {isHi ? "अपनी वापसी कैब जोड़ें" : "List Your Return Cab"}
                </span>
                <ArrowRight size={15} className="home-dc-coming-arrow" />
              </Link>
            </article>
          ))}
        </div>

          {/* Bottom Centered Dark Navy CTA Button (Enveloped in Lower Cloud Mist) */}
          <div className="home-dc-cta-wrap">
            <Link href="/daily-cabs" className="home-dc-cta-btn">
              <span>
                {isHi
                  ? cabs.length > 3
                    ? `सभी डेली कैब्स देखें (${cabs.length})`
                    : "सभी डेली कैब्स देखें"
                  : cabs.length > 3
                  ? `View All Daily Cabs (${cabs.length})`
                  : "View All Daily Cabs"}
              </span>
              <ArrowRight size={17} className="home-dc-cta-arrow" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Animated Road Divider */}
      <SectionRoadTaxi />
    </section>
  );
}
