"use client";

import Link from "next/link";
import { ArrowRight, Compass, PhoneCall } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import "./EmergencyRouteShowcase.css";

export default function EmergencyRouteShowcase() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  return (
    <section className="ers-section" aria-labelledby="ers-heading">
      <div className="container ers-container">
        {/* Top Pastel Red Emergency Badge Pill */}
        <span className="ers-badge">
          <span className="ers-badge-dot" aria-hidden="true" />
          <span>
            {isHi
              ? "24/7 आपातकालीन एवं रोड सहायता"
              : "24/7 EMERGENCY & ROAD ASSISTANCE"}
          </span>
        </span>

        {/* Main Heading & Subtitle (Strictly Single-Language EN or HI) */}
        <h2 id="ers-heading" className="ers-heading">
          {isHi
            ? "हिमाचल यात्रा मार्गदर्शक एवं आपातकालीन हेल्पलाइन"
            : "HP Taxi Route Guides & Emergency Support"}
        </h2>

        <p className="ers-subtitle">
          {isHi
            ? "पहाड़ी रास्तों की सही जानकारी और तुरंत आपातकालीन संपर्क — आपके सुरक्षित सफ़र के लिए"
            : "Accurate mountain route info & instant emergency helpline for your safe journey"}
        </p>

        {/* Center 3/4 Perspective HP Taxi SUV & Himalayan Highway Scene */}
        <div className="ers-stage">
          <div className="ers-scene-wrap">
            <img
              src="/images/hp-taxi-highway-scene.webp"
              alt={
                isHi
                  ? "हिमाचल प्रदेश पहाड़ी हाईवे पर चलती पीली और सफ़ेद एचपी टैक्सी इनोवा"
                  : "Yellow and white HP Taxi Innova SUV driving along a Himalayan mountain highway"
              }
              width={1197}
              height={543}
              loading="lazy"
              decoding="async"
              className="ers-scene-img"
            />
            <span className="ers-breeze-line is-1" aria-hidden="true" />
            <span className="ers-breeze-line is-2" aria-hidden="true" />
          </div>
          <div className="ers-tire-shadow" aria-hidden="true" />
        </div>

        {/* Bottom Animated CTA Buttons */}
        <div className="ers-cta-row">
          <Link href="/blog" className="ers-btn ers-btn-routes">
            <span className="ers-btn-icon ers-icon-yellow" aria-hidden="true">
              <Compass size={18} />
            </span>
            <span className="ers-btn-text">
              {isHi
                ? "77 हिमाचल टैक्सी रूट गाइड देखें"
                : "Explore 77 HP Taxi Route Guides"}
            </span>
            <ArrowRight size={17} className="ers-btn-arrow" />
          </Link>

          <Link href="/travel-help" className="ers-btn ers-btn-helpline">
            <span className="ers-btn-icon ers-icon-red" aria-hidden="true">
              <PhoneCall size={16} />
            </span>
            <span className="ers-sos-badge" aria-hidden="true">
              <span className="ers-sos-ring" />
              <span>SOS</span>
            </span>
            <span className="ers-btn-text">
              {isHi
                ? "हाईवे हेल्पलाइन (112 / 108 / 1077)"
                : "Highway Helplines (112 / 108 / 1077)"}
            </span>
            <ArrowRight size={17} className="ers-btn-arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
