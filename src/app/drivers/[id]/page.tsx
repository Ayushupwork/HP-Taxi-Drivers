"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  PhoneCall,
  MessageCircle,
  MapPin,
  Star,
  ShieldCheck,
  Car,
  Users,
  Award,
  Languages,
  CheckCircle2,
  Compass,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import { TOP_DRIVERS, type Driver } from "@/data/drivers";
import { fetchVerifiedDriverById } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./DriverDetail.css";

export default function DriverDetailPage() {
  const params = useParams<{ id: string }>();
  const { lang, t } = useLanguage();

  const rawId = String(params?.id || "");
  const initialFallback =
    TOP_DRIVERS.find((d) => String(d.id) === rawId) || null;

  const [driver, setDriver] = useState<Driver | null>(initialFallback);
  const [loading, setLoading] = useState<boolean>(!initialFallback);

  useEffect(() => {
    if (!rawId) {
      setLoading(false);
      return;
    }
    let active = true;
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
            title={t.driverDetail.notFoundTitle}
            subtitle={t.driverDetail.notFoundDesc}
          />
          <div className="container">
            <div className="driver-not-found-card">
              <h1>{t.driverDetail.notFoundTitle}</h1>
              <p>{t.driverDetail.notFoundDesc}</p>
              <Link href="/drivers" className="driver-back-cta">
                <ArrowLeft size={17} />
                <span>{t.driverDetail.browseAllBtn}</span>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const whatsappUrl = `https://wa.me/91${
    driver.whatsapp || driver.phone
  }?text=${encodeURIComponent(t.topDrivers.whatsappPrefill)}`;

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      <main className="driver-detail-main">
        {/* Pahadi Dhauladhar Top Banner */}
        <PageBanner align="left">
          <Link href="/drivers" className="driver-back-link">
            <ArrowLeft size={17} />
            <span>{t.driverDetail.backToDrivers}</span>
          </Link>

          <div className="driver-profile-hero-card">
            <div className="driver-profile-photo-wrap">
              <img src={driver.photo} alt={driver.name[lang]} />
              <span className="driver-profile-avail-badge">
                <span className="avail-dot" />
                {driver.availabilityText[lang]}
              </span>
            </div>

            <div className="driver-profile-summary">
              <div className="driver-profile-badges">
                {driver.verified && (
                  <span className="driver-detail-verified">
                    <ShieldCheck size={15} />
                    <span>{t.driverDetail.verifiedOperator}</span>
                  </span>
                )}
                <span className="driver-detail-rating">
                  <Star size={15} fill="#eab308" color="#eab308" />
                  <span>
                    {driver.rating} ({driver.trips} {t.topDrivers.tripsSuffix})
                  </span>
                </span>
              </div>

              <h1 className="driver-profile-name">{driver.name[lang]}</h1>

              <p className="driver-profile-location">
                <MapPin size={17} />
                <span>
                  {driver.location[lang]}, {driver.district[lang]}
                </span>
              </p>

              <div className="driver-quick-specs">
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
                    {driver.experienceYears} {t.topDrivers.yearsSuffix}
                  </span>
                </div>
                <div className="driver-spec-chip">
                  <Languages size={16} />
                  <span>{driver.languagesSpoken[lang]}</span>
                </div>
              </div>

              <div className="driver-hero-actions">
                <a href={`tel:${driver.phone}`} className="detail-btn-call">
                  <PhoneCall size={18} />
                  <span>
                    {t.driverDetail.callNowBtn} ({driver.phone})
                  </span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-btn-whatsapp"
                >
                  <MessageCircle size={18} />
                  <span>{t.driverDetail.whatsappNowBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </PageBanner>

        {/* Detailed Info Grid */}
        <section className="driver-detail-body">
          <div className="container">
            <div className="driver-detail-grid">
              <div className="driver-detail-left">
                <article className="detail-panel-card">
                  <h2>{t.driverDetail.aboutHeading}</h2>
                  <p className="detail-bio-text">{driver.bio[lang]}</p>

                  <div className="detail-stats-table">
                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {t.driverDetail.vehicleModelLabel}
                      </span>
                      <span className="detail-stat-val">{driver.vehicle[lang]}</span>
                    </div>
                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {t.driverDetail.vehicleNoLabel}
                      </span>
                      <span className="detail-stat-val">{driver.vehicleNumber}</span>
                    </div>
                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {t.driverDetail.seatingLabel}
                      </span>
                      <span className="detail-stat-val">
                        {driver.seats} {t.topDrivers.seaterSuffix}
                      </span>
                    </div>
                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {t.driverDetail.experienceLabel}
                      </span>
                      <span className="detail-stat-val">
                        {driver.experienceYears} {t.topDrivers.yearsSuffix}
                      </span>
                    </div>
                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {t.driverDetail.completedTripsLabel}
                      </span>
                      <span className="detail-stat-val">
                        {driver.trips} {t.topDrivers.tripsSuffix}
                      </span>
                    </div>
                    <div className="detail-stat-box">
                      <span className="detail-stat-label">
                        {t.driverDetail.languagesLabel}
                      </span>
                      <span className="detail-stat-val">
                        {driver.languagesSpoken[lang]}
                      </span>
                    </div>
                  </div>
                </article>

                <article className="detail-panel-card">
                  <h2>{t.driverDetail.routesHeading}</h2>
                  <div className="detail-routes-list">
                    {driver.routesCovered.map((route, idx) => (
                      <div key={idx} className="detail-route-item">
                        <Compass size={18} />
                        <span>{route[lang]}</span>
                      </div>
                    ))}
                  </div>
                </article>
              </div>

              <div className="driver-detail-right">
                <article className="detail-panel-card">
                  <h2>{t.driverDetail.vehicleInfoHeading}</h2>
                  <ul className="detail-features-list">
                    {driver.vehicleFeatures.map((feat, idx) => (
                      <li key={idx}>
                        <CheckCircle2 size={18} />
                        <span>{feat[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="detail-booking-card">
                  <div className="detail-booking-icon">
                    <Users size={24} />
                  </div>
                  <h3>{t.driverDetail.directContactHeading}</h3>
                  <p>{t.driverDetail.directContactDesc}</p>
                  <a href={`tel:${driver.phone}`} className="detail-btn-call detail-btn-full">
                    <PhoneCall size={18} />
                    <span>
                      {t.driverDetail.callNowBtn}: {driver.phone}
                    </span>
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="detail-btn-whatsapp detail-btn-full"
                  >
                    <MessageCircle size={18} />
                    <span>{t.driverDetail.whatsappNowBtn}</span>
                  </a>
                </article>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
