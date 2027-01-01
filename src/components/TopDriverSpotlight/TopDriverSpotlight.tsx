"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Car,
  CheckCircle2,
  Crown,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Star,
  Trophy,
} from "lucide-react";
import type { Driver } from "@/data/drivers";
import { useLanguage } from "@/context/LanguageContext";
import "./TopDriverSpotlight.css";

/** Single constant for quick phone updates if needed */
const RAJU_PHONE = "9816509303";
const DEFAULT_PLATE = "HP 01 M 6002";

interface GallerySlide {
  src: string;
  alt: { en: string; hi: string };
}

const GALLERY_SLIDES: GallerySlide[] = [
  {
    src: "/images/carraju.jpg",
    alt: {
      en: "Pyar Chand (Raju) Toyota Innova Crysta commercial Himachal taxi",
      hi: "प्यार चंद (राजू) की टोयोटा इनोवा क्रिस्टा हिमाचल टैक्सी",
    },
  },
  {
    src: "/images/Raju.jpg",
    alt: {
      en: "Pyar Chand (Raju) on mountain tour with his Himachal tourist vehicle",
      hi: "प्यार चंद (राजू) अपनी हिमाचल टूरिस्ट गाड़ी के साथ",
    },
  },
  {
    src: "/images/rajuq.jpg",
    alt: {
      en: "Long-distance Himachal tour taxi operated by Pyar Chand (Raju)",
      hi: "प्यार चंद (राजू) द्वारा संचालित लंबी दूरी की हिमाचल टूर टैक्सी",
    },
  },
];

interface TopDriverSpotlightProps {
  drivers?: Driver[];
}

export default function TopDriverSpotlight({
  drivers = [],
}: TopDriverSpotlightProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Match live DB driver record if present (to dynamically link profile & plate)
  const matchedDriver = useMemo(() => {
    return drivers.find((drv) => {
      const cleanDrvPhone = (drv.phone || "").replace(/\D/g, "").slice(-10);
      if (cleanDrvPhone === RAJU_PHONE) return true;
      const plate = (drv.vehicleNumber || "").replace(/\s+/g, "").toUpperCase();
      if (plate === "HP01M6002") return true;
      const nameEn = (drv.name?.en || "").toLowerCase();
      return nameEn.includes("raju rajput") || nameEn.includes("pyar chand");
    });
  }, [drivers]);

  const resolvedPlate =
    matchedDriver?.vehicleNumber?.trim().toUpperCase() || DEFAULT_PLATE;
  const resolvedPhone =
    (matchedDriver?.phone || "").replace(/\D/g, "").slice(-10) || RAJU_PHONE;
  const resolvedWhatsapp =
    (matchedDriver?.whatsapp || "").replace(/\D/g, "").slice(-10) ||
    resolvedPhone;
  const profileHref = matchedDriver
    ? `/drivers/${encodeURIComponent(String(matchedDriver.id))}`
    : "/drivers?q=Raju";

  const waMessage = isHi
    ? "नमस्ते राजू जी, मैंने taxihub.in पर आपकी प्रोफ़ाइल (हिमाचल के टॉप ड्राइवर्स) देखी और टैक्सी बुकिंग के बारे में बात करनी है।"
    : "Namaste Raju ji, I saw your featured profile on taxihub.in and would like to inquire about booking your Toyota Innova Crysta.";
  const waHref = `https://wa.me/91${resolvedWhatsapp}?text=${encodeURIComponent(
    waMessage
  )}`;

  // Auto-slide every 4 seconds (pauses on hover & respects prefers-reduced-motion)
  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % GALLERY_SLIDES.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const highlights = isHi
    ? [
        "15+ साल पहाड़ी ड्राइविंग अनुभव",
        "पूर्व टैक्सी यूनियन प्रधान, सरकाघाट",
        "लंबे टूर विशेषज्ञ (गुजरात, राजस्थान, दिल्ली, चंडीगढ़)",
        "हर मौसम में पहाड़ी रूट विशेषज्ञ",
      ]
    : [
        "15+ Years Hill Driving Expertise",
        "Former Sarkaghat Taxi Union Pradhan",
        "Long-Tour Specialist (Gujarat, Rajasthan, Delhi, Chandigarh)",
        "All-Weather Mountain Pass Expert",
      ];

  const miniStats = isHi
    ? [
        { val: "15+ साल", lbl: "का अनुभव" },
        { val: "सुरक्षित", lbl: "ड्राइविंग" },
        { val: "1,500+", lbl: "सफल सफ़र" },
      ]
    : [
        { val: "15+ Years", lbl: "Experience" },
        { val: "Safe", lbl: "Driving" },
        { val: "1,500+", lbl: "Trips" },
      ];

  return (
    <section
      id="top-driver-spotlight"
      className="tds-section"
      aria-label={
        isHi
          ? "हिमाचल के गौरव: हमारे शीर्ष ड्राइवर"
          : "Himachal's Top Drivers Spotlight"
      }
    >
      {/* Subtle Low-Opacity Himalayan Mountain Silhouette Backdrop */}
      <svg
        className="tds-mountain-bg"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,240 L140,120 L280,195 L460,58 L640,185 L840,42 L1030,175 L1210,72 L1360,155 L1440,115 L1440,280 L0,280 Z"
          fill="rgba(250, 204, 21, 0.06)"
        />
        <path
          d="M0,255 L210,165 L390,220 L580,130 L780,215 L990,138 L1200,208 L1440,150 L1440,280 L0,280 Z"
          fill="rgba(255, 255, 255, 0.035)"
        />
      </svg>

      <div className="tds-container">
        {/* Centered Section Header */}
        <div className="tds-head">
          <span className="tds-eyebrow">
            <Trophy size={14} />
            <span>
              {isHi
                ? "हिमाचल के टॉप ड्राइवर्स"
                : "FEATURED VETERAN DRIVER"}
            </span>
          </span>

          <h2 className="tds-title">
            {isHi
              ? "हिमाचल के गौरव: हमारे शीर्ष ड्राइवर"
              : "Himachal's Top Drivers Spotlight"}
          </h2>

          <p className="tds-subtitle">
            {isHi
              ? "हिमाचल प्रदेश के सबसे भरोसेमंद, अनुभवी और सम्मानित टैक्सी ड्राइवरों से मिलें।"
              : "Meet the most trusted, experienced, and respected taxi operators across Himachal Pradesh."}
          </p>
        </div>

        {/* Prestigious Dark Slate Spotlight Card */}
        <article className="tds-card">
          <div className="tds-grid">
            {/* LEFT COLUMN: Profile, Credentials & Bio */}
            <div className="tds-left">
              {/* Profile Header */}
              <div className="tds-profile-row">
                <div className="tds-avatar-frame">
                  <img
                    src="/images/rajuprofle.jpg"
                    alt={
                      isHi
                        ? "प्यार चंद (राजू) — सरकाघाट"
                        : "Pyar Chand (Raju) — Sarkaghat"
                    }
                    width={112}
                    height={112}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="tds-identity">
                  <h3 className="tds-name">
                    {isHi ? "प्यार चंद (राजू)" : "Pyar Chand (Raju)"}
                  </h3>
                  <p className="tds-alias">Raju Rajput</p>
                  <span className="tds-verified-pill">
                    <ShieldCheck size={14} />
                    <span>
                      {isHi
                        ? "वेरिफ़ाइड अनुभवी ड्राइवर"
                        : "Verified Veteran Driver"}
                    </span>
                  </span>
                </div>
              </div>

              {/* Golden Honor Badge */}
              <div className="tds-honor-box">
                <Crown size={18} className="tds-honor-icon" />
                <span>
                  {isHi
                    ? "3 बार टैक्सी यूनियन प्रधान, सरकाघाट"
                    : "3-Time Taxi Union President, Sarkaghat"}
                </span>
              </div>

              {/* 3 Mini Stats Row */}
              <div className="tds-stats-row">
                {miniStats.map((stat) => (
                  <div key={stat.val} className="tds-stat-tile">
                    <strong>{stat.val}</strong>
                    <span>{stat.lbl}</span>
                  </div>
                ))}
              </div>

              {/* Short Bio */}
              <p className="tds-bio">
                {isHi
                  ? "सरकाघाट टैक्सी यूनियन के 3 बार पूर्व प्रधान और कठिन पहाड़ी रास्तों व हाईवे पर 15+ वर्षों का ड्राइविंग अनुभव। सरकाघाट से गुजरात (गांधीनगर), राजस्थान, दिल्ली, चंडीगढ़ और हिमाचल के सभी 12 ज़िलों में लंबे और सुरक्षित टूर के विशेषज्ञ।"
                  : "Former 3-time President of the Sarkaghat Taxi Union with over 15 years of driving experience across tough mountain terrains, deep valleys, and interstate highways. Specialist in long-distance tours from Sarkaghat to Gujarat (Gandhinagar), Rajasthan, Delhi, Chandigarh, and all 12 districts of Himachal Pradesh."}
              </p>

              {/* 4 Checkmark Highlights (2x2 Grid) */}
              <ul className="tds-highlights">
                {highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} className="tds-check-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Vehicle + Commercial Yellow Plate */}
              <div className="tds-vehicle-bar">
                <span className="tds-vehicle-text">
                  <Car size={16} className="tds-vehicle-icon" />
                  <span>
                    {isHi
                      ? "गाड़ी: टोयोटा इनोवा क्रिस्टा (7+1 सीट)"
                      : "Vehicle: Toyota Innova Crysta (7+1 Seats)"}
                  </span>
                </span>
                <span className="tds-yellow-plate">
                  <span className="tds-plate-ind">IND</span>
                  <strong>{resolvedPlate}</strong>
                </span>
              </div>

              {/* Action Buttons Row */}
              <div className="tds-actions">
                <a href={`tel:+91${resolvedPhone}`} className="tds-btn-call">
                  <PhoneCall size={16} />
                  <span>
                    {isHi
                      ? "प्यार चंद (राजू) को कॉल करें"
                      : "Call Pyar Chand (Raju)"}
                  </span>
                  <ArrowRight size={15} className="tds-btn-arrow" />
                </a>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tds-btn-whatsapp"
                >
                  <MessageCircle size={16} />
                  <span>{isHi ? "व्हाट्सएप" : "WhatsApp"}</span>
                </a>

                <Link href={profileHref} className="tds-btn-profile">
                  <span>
                    {isHi ? "ड्राइवर प्रोफ़ाइल देखें" : "View Driver Profile"}
                  </span>
                  <ArrowRight size={15} className="tds-btn-arrow" />
                </Link>
              </div>
            </div>

            {/* RIGHT COLUMN: Auto-Sliding Vehicle & Trip Gallery */}
            <div
              className="tds-right"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="tds-gallery-stage">
                {GALLERY_SLIDES.map((slide, idx) => (
                  <img
                    key={slide.src}
                    src={slide.src}
                    alt={slide.alt[lang]}
                    width={960}
                    height={600}
                    loading={idx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className={`tds-gallery-img ${
                      idx === activeSlide ? "is-active" : ""
                    }`}
                  />
                ))}

                <div className="tds-gallery-vignette" aria-hidden="true" />

                <span className="tds-gallery-caption">
                  <Award size={14} />
                  <span>
                    {isHi
                      ? "टोयोटा इनोवा क्रिस्टा • लंबे और आरामदायक सफ़र के लिए"
                      : "Toyota Innova Crysta • Comfort & Long-Tour Ready"}
                  </span>
                </span>
              </div>

              {/* Clickable Thumbnail Strip */}
              <div
                className="tds-thumbs"
                role="tablist"
                aria-label={isHi ? "गैलरी फ़ोटो" : "Gallery photos"}
              >
                {GALLERY_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSlide}
                    onClick={() => setActiveSlide(idx)}
                    className={`tds-thumb-btn ${
                      idx === activeSlide ? "is-active" : ""
                    }`}
                    aria-label={slide.alt[lang]}
                  >
                    <img
                      src={slide.src}
                      alt=""
                      width={160}
                      height={100}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                ))}
              </div>

              {/* Compact Trust Bar Below Thumbnails */}
              <div className="tds-trust-bar">
                <Star size={15} className="tds-star-icon" />
                <span>
                  {isHi
                    ? "परिवारों और लंबे टूर यात्रियों की पहली पसंद"
                    : "Trusted by Families & Long-Tour Travellers"}
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
