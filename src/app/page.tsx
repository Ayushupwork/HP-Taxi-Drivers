"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  PhoneCall,
  MessageCircle,
  ShieldCheck,
  Car,
  Users,
  Award,
  ArrowRight,
  Quote,
  Sparkles,
  CheckCircle2,
  Navigation,
  Mountain,
  Wallet,
  Globe,
  Zap,
  Calendar,
  Clock,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import FaqSection from "@/components/FaqSection";
import EmergencyRouteShowcase from "@/components/EmergencyRouteShowcase/EmergencyRouteShowcase";
import FleetShowcase from "@/components/FleetShowcase/FleetShowcase";
import PopularRoutesShowcase from "@/components/PopularRoutesShowcase/PopularRoutesShowcase";
import InstallAppButton from "@/components/InstallAppButton/InstallAppButton";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import {
  TOP_DRIVERS,
  buildLocationSuggestions,
  filterSearchSuggestions,
  type Driver,
} from "@/data/drivers";
import {
  fetchVerifiedDrivers,
  fetchOpenDailyCabs,
  formatCabDate,
  formatCabTime,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./Home.css";

function SideProfileTaxiSvg({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="86"
      height="38"
      viewBox="0 0 116 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={flip ? "side-taxi-svg is-flipped" : "side-taxi-svg"}
      aria-hidden="true"
    >
      {/* Headlight Beam */}
      <path
        d="M105 29L116 24V38L105 34V29Z"
        fill="url(#sideTaxiBeam)"
        opacity="0.85"
      />
      {/* Roof Taxi Sign */}
      <rect x="45" y="4" width="20" height="7" rx="2.5" fill="#0F172A" />
      <rect x="48.5" y="6.2" width="3.5" height="2.6" rx="0.6" fill="#FACC15" />
      <rect x="53.5" y="6.2" width="3.5" height="2.6" rx="0.6" fill="#FFFFFF" />
      <rect x="58.5" y="6.2" width="3.5" height="2.6" rx="0.6" fill="#FACC15" />

      {/* Main Car Silhouette */}
      <path
        d="M10 34L17 21C20 15 26 11 36 11H69C79 11 86 15 92 22L103 26C107 27.5 109 30 109 34V39C109 40.5 107.8 41.5 106 41.5H11C9.2 41.5 8 40.2 8 38.5V36C8 34.8 8.8 34.2 10 34Z"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="2"
      />

      {/* Side Windows */}
      <path d="M25 22L31 15H52V23H23.5L25 22Z" fill="#0F172A" />
      <path
        d="M56 15H70C76 15 81 17.5 85.5 22L86.5 23H56V15Z"
        fill="#0F172A"
      />

      {/* Checkered Taxi Door Stripe */}
      <rect x="34" y="28" width="5" height="3.5" fill="#0F172A" />
      <rect x="39" y="31.5" width="5" height="3.5" fill="#0F172A" />
      <rect x="44" y="28" width="5" height="3.5" fill="#0F172A" />
      <rect x="49" y="31.5" width="5" height="3.5" fill="#0F172A" />
      <rect x="54" y="28" width="5" height="3.5" fill="#0F172A" />
      <rect x="59" y="31.5" width="5" height="3.5" fill="#0F172A" />

      {/* Headlight & Taillight */}
      <rect x="103" y="29" width="5" height="4" rx="1.5" fill="#FFFFFF" />
      <rect x="8.5" y="28.5" width="3.5" height="5" rx="1.2" fill="#EF4444" />

      {/* Wheels */}
      <circle cx="28" cy="41" r="8" fill="#0F172A" />
      <circle cx="28" cy="41" r="3.6" fill="#F8FAFC" />
      <circle cx="86" cy="41" r="8" fill="#0F172A" />
      <circle cx="86" cy="41" r="3.6" fill="#F8FAFC" />

      <defs>
        <linearGradient
          id="sideTaxiBeam"
          x1="105"
          y1="31"
          x2="116"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FEF08A" />
          <stop offset="1" stopColor="#FEF08A" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [drivers, setDrivers] = useState<Driver[]>(TOP_DRIVERS);
  const [liveDailyCabs, setLiveDailyCabs] = useState<SupabaseDailyCabRow[]>([]);
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const driversSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchVerifiedDrivers().then((liveDrivers) => {
      if (active) {
        setDrivers(liveDrivers);
      }
    });
    fetchOpenDailyCabs().then((openCabs) => {
      if (active) {
        setLiveDailyCabs(openCabs);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Refs for Hero 3D mountain parallax
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const farPeaksRef = useRef<SVGSVGElement | null>(null);
  const midPeaksRef = useRef<SVGSVGElement | null>(null);
  const nearHillsRef = useRef<SVGSVGElement | null>(null);

  // Scroll-triggered IntersectionObserver for vertical "How It Works" rows
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [visibleRows, setVisibleRows] = useState<boolean[]>([
    false,
    false,
    false,
  ]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Smooth scroll-linked parallax for Dhauladhar peaks
  useEffect(() => {
    let rafId = 0;

    const updateHeroParallax = () => {
      const scrollY = window.scrollY || 0;

      if (heroSectionRef.current) {
        const clampedHeroScroll = Math.min(scrollY, 620);
        if (farPeaksRef.current) {
          farPeaksRef.current.style.transform = `translate3d(0, ${(
            clampedHeroScroll * 0.16
          ).toFixed(1)}px, 0)`;
        }
        if (midPeaksRef.current) {
          midPeaksRef.current.style.transform = `translate3d(0, ${(
            clampedHeroScroll * 0.09
          ).toFixed(1)}px, 0)`;
        }
        if (nearHillsRef.current) {
          nearHillsRef.current.style.transform = `translate3d(0, ${(
            clampedHeroScroll * 0.03
          ).toFixed(1)}px, 0)`;
        }
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateHeroParallax);
    };

    updateHeroParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    rowRefs.current.forEach((el, idx) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setVisibleRows((prev) => {
                if (prev[idx]) return prev;
                const next = [...prev];
                next[idx] = true;
                return next;
              });
            }
          });
        },
        {
          threshold: 0.2,
          rootMargin: "0px 0px -50px 0px",
        }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  const locationSuggestions = useMemo(
    () => buildLocationSuggestions(drivers),
    [drivers]
  );
  const filteredSuggestions = useMemo(
    () => filterSearchSuggestions(query, locationSuggestions, drivers),
    [query, locationSuggestions, drivers]
  );

  const handleSearch = (targetQuery?: string, targetDistrict?: string) => {
    const finalQuery = (targetQuery ?? query).trim();
    const params = new URLSearchParams();
    if (finalQuery) params.set("q", finalQuery);
    if (targetDistrict) params.set("district", targetDistrict);
    const qs = params.toString();
    router.push(qs ? `/drivers?${qs}` : "/drivers");
  };

  const aboutIcons = [MapPin, PhoneCall, ShieldCheck];
  const trustStatIcons = [MapPin, PhoneCall, ShieldCheck, Sparkles];
  const whyJoinIcons = [Wallet, Globe, Zap];
  const whatsappPrefillEncoded = encodeURIComponent(
    t.topDrivers.whatsappPrefill
  );

  const handleHeroFindTaxiClick = () => {
    if (driversSectionRef.current) {
      driversSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } else if (searchBoxRef.current) {
      searchBoxRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      searchInputRef.current?.focus();
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      {/* ===================================================
          1. HERO BANNER — WARM YELLOW THEME & DHAULADHAR HIGHWAY
         =================================================== */}
      <section id="hero" className="hero-section" ref={heroSectionRef}>
        {/* Warm Himalayan Sun Halo */}
        <div className="hero-sun-orb" aria-hidden="true" />

        {/* Rich Golden-Amber Layered Himalayan Peaks & Deodar Pine Backdrop */}
        <div className="hero-himalaya-backdrop" aria-hidden="true">
          <svg
            className="hero-himalaya-svg"
            viewBox="0 0 1440 540"
            preserveAspectRatio="xMidYMax slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="himPeakFar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D97706" stopOpacity="0.62" />
                <stop offset="75%" stopColor="#B45309" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#B45309" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id="himPeakMid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B45309" stopOpacity="0.78" />
                <stop offset="78%" stopColor="#92400E" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#92400E" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="himPeakNear" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#92400E" stopOpacity="0.88" />
                <stop offset="85%" stopColor="#78350F" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#78350F" stopOpacity="0.16" />
              </linearGradient>
              <linearGradient id="himPineSlope" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#78350F" stopOpacity="0.96" />
                <stop offset="82%" stopColor="#92400E" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#92400E" stopOpacity="0.18" />
              </linearGradient>
              <g id="deodar-tree">
                <path
                  d="M0,-74 L-8,-54 L-3,-55 L-13,-34 L-6,-36 L-18,-15 L-9,-17 L-22,7 L-12,5 L-26,29 L-4,28 L-4,44 L4,44 L4,28 L26,29 L12,5 L22,7 L9,-17 L18,-15 L6,-36 L13,-34 L3,-55 L8,-54 Z"
                  fill="url(#himPineSlope)"
                />
              </g>
            </defs>

            {/* Layer 1: Distant Grand Himalayan Peaks */}
            <path
              d="M0,335 L85,175 L175,245 L295,88 L420,218 L555,142 L685,245 L825,155 L955,232 L1095,78 L1225,208 L1340,122 L1440,215 L1440,540 L0,540 Z"
              fill="url(#himPeakFar)"
            />

            {/* Crisp Golden-White Snow Cap Accents on High Peaks */}
            <path
              d="M85,175 L58,215 L73,210 L85,222 L98,209 L112,216 Z M295,88 L256,136 L278,130 L295,146 L313,128 L334,138 Z M555,142 L526,178 L543,174 L555,186 L569,172 L584,179 Z M1095,78 L1054,128 L1077,122 L1095,138 L1115,120 L1136,130 Z M1340,122 L1310,160 L1327,155 L1340,167 L1355,154 L1370,161 Z"
              fill="#FEF9C3"
              fillOpacity="0.65"
            />

            {/* Layer 2: Mid-Ground Layered Golden-Amber Ridges */}
            <path
              d="M0,390 L130,255 L260,318 L405,210 L565,335 L720,282 L885,330 L1035,220 L1190,295 L1335,212 L1440,288 L1440,540 L0,540 Z"
              fill="url(#himPeakMid)"
            />

            {/* Layer 3: Lower Pine-Covered Side Foothills */}
            <path
              d="M0,415 C120,368 230,382 350,432 C460,478 580,492 720,492 C860,492 985,475 1095,430 C1215,380 1325,365 1440,410 L1440,540 L0,540 Z"
              fill="url(#himPeakNear)"
            />

            {/* Left Slope Deodar (Himalayan Cedar/Pine) Forest */}
            <use href="#deodar-tree" transform="translate(22, 362) scale(1.42)" />
            <use href="#deodar-tree" transform="translate(64, 378) scale(1.18)" />
            <use href="#deodar-tree" transform="translate(104, 354) scale(1.5)" />
            <use href="#deodar-tree" transform="translate(148, 382) scale(1.14)" />
            <use href="#deodar-tree" transform="translate(188, 396) scale(1.02)" />
            <use href="#deodar-tree" transform="translate(228, 408) scale(0.9)" />
            <use href="#deodar-tree" transform="translate(268, 422) scale(0.78)" />
            <use href="#deodar-tree" transform="translate(308, 434) scale(0.66)" />
            <use href="#deodar-tree" transform="translate(346, 444) scale(0.56)" />

            {/* Right Slope Deodar (Himalayan Cedar/Pine) Forest */}
            <use href="#deodar-tree" transform="translate(1098, 442) scale(0.58)" />
            <use href="#deodar-tree" transform="translate(1136, 430) scale(0.7)" />
            <use href="#deodar-tree" transform="translate(1176, 418) scale(0.84)" />
            <use href="#deodar-tree" transform="translate(1218, 404) scale(0.98)" />
            <use href="#deodar-tree" transform="translate(1260, 388) scale(1.16)" />
            <use href="#deodar-tree" transform="translate(1302, 368) scale(1.36)" />
            <use href="#deodar-tree" transform="translate(1346, 380) scale(1.2)" />
            <use href="#deodar-tree" transform="translate(1388, 356) scale(1.48)" />
            <use href="#deodar-tree" transform="translate(1426, 372) scale(1.26)" />
          </svg>
        </div>

        <div className="container hero-inner">
          <div className="hero-pill-badge">
            <span className="hero-live-dot" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="hero-heading">
            <span className="hero-heading-main">{t.hero.titleLine1}</span>
            <span className="hero-heading-accent">{t.hero.titleHighlight}</span>
          </h1>

          <p className="hero-lead">{t.hero.subtitle}</p>

          {/* Hero Primary & Secondary CTA Buttons */}
          <div className="hero-cta-actions">
            <Link href="/signup" className="hero-cta-primary">
              <span>{t.hero.primaryCta}</span>
            </Link>
            <button
              type="button"
              onClick={handleHeroFindTaxiClick}
              className="hero-cta-secondary"
            >
              <Search size={16} />
              <span>{t.hero.secondaryCta}</span>
            </button>
            <InstallAppButton variant="hero" />
          </div>

          {/* Elevated Command Search Bar */}
          <div className="hero-search-wrap" ref={searchBoxRef}>
            <form
              className="hero-search-bar"
              onSubmit={(e) => {
                e.preventDefault();
                setShowSuggestions(false);
                handleSearch();
              }}
            >
              <div className="hero-search-icon-box">
                <Search size={18} />
              </div>
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setShowSuggestions(false);
                  }
                }}
                placeholder={t.hero.searchPlaceholder}
                className="hero-search-input"
              />
              <button type="submit" className="hero-search-submit">
                <span>{t.hero.searchBtn}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            {showSuggestions &&
              query.trim().length > 0 &&
              filteredSuggestions.length > 0 && (
                <div className="hero-suggestions">
                  {filteredSuggestions.slice(0, 7).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setQuery(item.fillQuery[lang]);
                        setShowSuggestions(false);
                        handleSearch(item.fillQuery[lang], item.district);
                      }}
                      className="hero-suggestion-btn"
                    >
                      {item.kind === "vehicle" ? (
                        <Car size={16} />
                      ) : item.kind === "driver" ? (
                        <Users size={16} />
                      ) : (
                        <MapPin size={16} />
                      )}
                      <span>{item.label[lang]}</span>
                    </button>
                  ))}
                </div>
              )}
          </div>

          {/* Quick Popular District Chips */}
          <div className="hero-quick-row">
            <span className="hero-quick-label">{t.hero.popularLabel}</span>
            <div className="hero-quick-chips">
              {t.hero.popularCities.map((city) => (
                <button
                  key={city.query}
                  type="button"
                  onClick={() => handleSearch(city.query)}
                  className="hero-chip"
                >
                  <MapPin size={13} />
                  <span>{city.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3D PARALLAX DHAULADHAR SNOW-CAPPED MOUNTAINS & WINDING ROAD STAGE */}
        <div className="hero-dhauladhar-stage" aria-hidden="true">
          {/* Layer 1: Distant Misty Golden-Slate Ridges */}
          <svg
            ref={farPeaksRef}
            className="dhauladhar-layer dhauladhar-far"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
          >
            <path
              d="M0,210 L130,115 L255,175 L410,68 L565,165 L735,54 L910,162 L1085,62 L1260,158 L1385,95 L1440,135 L1440,260 L0,260 Z"
              fill="rgba(15, 23, 42, 0.14)"
            />
          </svg>

          {/* Layer 2: Main Snow-Capped Dhauladhar Peaks */}
          <svg
            ref={midPeaksRef}
            className="dhauladhar-layer dhauladhar-mid"
            viewBox="0 0 1440 280"
            preserveAspectRatio="none"
          >
            <path
              d="M0,235 L155,112 L290,196 L475,52 L665,192 L855,38 L1055,188 L1235,66 L1440,210 L1440,280 L0,280 Z"
              fill="#1E293B"
            />
            <path d="M155,112 L290,196 L195,280 L155,280 Z" fill="#0F172A" />
            <path d="M475,52 L665,192 L525,280 L475,280 Z" fill="#0F172A" />
            <path d="M855,38 L1055,188 L905,280 L855,280 Z" fill="#0F172A" />
            <path d="M1235,66 L1440,210 L1275,280 L1235,280 Z" fill="#0F172A" />

            <path
              d="M155,112 L114,145 L134,142 L148,154 L155,143 L169,156 L181,144 L198,148 Z"
              fill="#FFFFFF"
            />
            <path
              d="M155,112 L155,143 L169,156 L181,144 L198,148 Z"
              fill="#E2E8F0"
            />

            <path
              d="M475,52 L412,101 L438,96 L456,114 L475,98 L496,118 L516,101 L542,106 Z"
              fill="#FFFFFF"
            />
            <path
              d="M475,52 L475,98 L496,118 L516,101 L542,106 Z"
              fill="#CBD5E1"
            />

            <path
              d="M855,38 L782,94 L812,88 L834,110 L855,90 L880,114 L904,94 L934,100 Z"
              fill="#FFFFFF"
            />
            <path
              d="M855,38 L855,90 L880,114 L904,94 L934,100 Z"
              fill="#CBD5E1"
            />

            <path
              d="M1235,66 L1176,110 L1202,105 L1219,122 L1235,107 L1255,124 L1273,109 L1298,114 Z"
              fill="#FFFFFF"
            />
            <path
              d="M1235,66 L1235,107 L1255,124 L1273,109 L1298,114 Z"
              fill="#CBD5E1"
            />
          </svg>

          {/* Layer 3: Pine-Forested Pahadi Foothills */}
          <svg
            ref={nearHillsRef}
            className="dhauladhar-layer dhauladhar-near"
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
          >
            <path
              d="M0,112 C210,64 380,128 620,86 C860,44 1110,124 1440,74 L1440,160 L0,160 Z"
              fill="#0F172A"
            />
          </svg>

          {/* Right-Side Himachal Tourist Taxi SUV */}
          <img
            src="/images/hero-hp-taxi.webp"
            alt=""
            aria-hidden="true"
            width={960}
            height={634}
            decoding="async"
            className="hero-side-taxi"
          />

          {/* Winding Mountain Highway Base + Driving Yellow Taxi */}
          <div className="hero-mountain-highway">
            <div className="hero-highway-shoulder-top" />
            <div className="hero-highway-lane-dashes" />
            <div className="hero-driving-taxi-track">
              <div className="hero-driving-taxi-mover">
                <div className="hero-driving-taxi-suspension">
                  <SideProfileTaxiSvg />
                </div>
              </div>
            </div>
            <div className="hero-highway-shoulder-bottom" />
          </div>
        </div>

        {/* Metrics Dock Below the Mountain Road */}
        <div className="hero-dock-wrap">
          <div className="hero-metrics-dock">
            {t.hero.stats.map((stat) => (
              <div key={stat.value} className="hero-metric-item">
                <span className="hero-metric-val">{stat.value}</span>
                <span className="hero-metric-lbl">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compact Trust Strip Below Hero Road Divider */}
      <div className="hero-trust-strip" role="region" aria-label={lang === "hi" ? "मुख्य भरोसा बिंदु" : "Key Trust Highlights"}>
        <div className="container hero-trust-strip-inner">
          <span className="hero-trust-item">
            <Wallet size={15} />
            <span>{lang === "hi" ? "0% कमीशन" : "0% Commission"}</span>
          </span>
          <span className="hero-trust-sep" aria-hidden="true">•</span>
          <span className="hero-trust-item">
            <PhoneCall size={15} />
            <span>{lang === "hi" ? "सीधा ड्राइवर कॉल" : "Direct Driver Call"}</span>
          </span>
          <span className="hero-trust-sep" aria-hidden="true">•</span>
          <span className="hero-trust-item">
            <ShieldCheck size={15} />
            <span>{lang === "hi" ? "सत्यापित HP गाड़ियाँ" : "Verified HP Vehicles"}</span>
          </span>
          <span className="hero-trust-sep" aria-hidden="true">•</span>
          <span className="hero-trust-item">
            <MapPin size={15} />
            <span>{lang === "hi" ? "सभी 12 ज़िले" : "All 12 Districts"}</span>
          </span>
        </div>
      </div>

      {/* ===================================================
          2. WHO WE ARE SECTION (2-COLUMN INTRO + PILLARS + BOTTOM ROAD TAXI)
         =================================================== */}
      <section id="about" className="about-section">
        <img
          src="/images/who-are-bg.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="about-bg-illustration"
        />
        <div className="about-bg-gradient" aria-hidden="true" />
        <div className="container about-content-layer">
          <div className="about-split-top">
            <div className="about-intro-left">
              <span className="eyebrow-tag">
                <Mountain size={14} />
                <span>{t.about.eyebrow}</span>
              </span>
              <h2 className="section-h2">{t.about.title}</h2>
              <p className="about-lead-headline">{t.about.leadTitle}</p>
              <p className="about-lead-body">{t.about.desc}</p>
              <div className="about-devbhoomi-note">
                <ShieldCheck size={17} />
                <span>{t.about.subNote}</span>
              </div>
            </div>

            <div className="about-stats-right">
              {t.about.trustStats.map((item, idx) => {
                const StatIcon = trustStatIcons[idx] || ShieldCheck;
                return (
                  <div key={item.value} className="about-trust-tile">
                    <div className="about-trust-icon">
                      <StatIcon size={20} />
                    </div>
                    <strong className="about-trust-val">{item.value}</strong>
                    <span className="about-trust-lbl">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom 3 Core Pillars */}
          <div className="about-cards-grid">
            {t.about.cards.map((card, idx) => {
              const IconComp = aboutIcons[idx] || ShieldCheck;
              return (
                <article key={card.title} className="about-card">
                  <div className="about-card-accent" />
                  <div className="about-card-top">
                    <div className="about-icon-navy">
                      <IconComp size={24} />
                    </div>
                    <div className="about-card-meta">
                      <span className="about-badge-pill">{card.badge}</span>
                      <span className="about-num-watermark">{card.num}</span>
                    </div>
                  </div>
                  <h3 className="about-card-title">{card.title}</h3>
                  <p className="about-card-desc">{card.desc}</p>
                  <div className="about-card-footer">
                    <CheckCircle2 size={16} />
                    <span>{card.highlight}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <SectionRoadTaxi />
      </section>

      {/* Vehicles Available on HP Taxi Hub (Fleet Showcase) */}
      <FleetShowcase />

      {/* ===================================================
          2B. TODAY'S RETURNING DAILY CABS STRIP (HIDDEN IF 0 CABS)
         =================================================== */}
      {liveDailyCabs.length > 0 && (
        <section
          className="home-daily-cabs-strip"
          aria-label={
            lang === "hi"
              ? "आज की उपलब्ध डेली कैब्स"
              : "Today's Returning Daily Cabs"
          }
        >
          <div className="container">
            <div className="home-dc-header">
              <div className="home-dc-title-group">
                <span className="home-dc-live-pill">
                  <span className="home-dc-live-dot" />
                  <span>
                    {lang === "hi"
                      ? "लाइव खाली वापसी सीटें • 0% कमीशन"
                      : "Live Empty Return Seats • 0% Commission"}
                  </span>
                </span>
                <h2>
                  {lang === "hi"
                    ? "आज और आने वाले दिनों की डेली कैब्स"
                    : "Today's Returning Daily Cabs"}
                </h2>
              </div>
            </div>

            <div className="home-dc-cards-row">
              {liveDailyCabs.slice(0, 8).map((cab) => {
                const total = Math.max(1, Number(cab.total_seats) || 4);
                const booked = Math.max(0, Number(cab.booked_seats) || 0);
                const emptySeats = Math.max(1, total - booked);

                return (
                  <Link
                    key={String(cab.id)}
                    href="/daily-cabs"
                    className="home-dc-mini-card"
                  >
                    <div className="home-dc-route-line">
                      <strong>{cab.from_location}</strong>
                      <ArrowRight size={15} />
                      <strong>{cab.to_location}</strong>
                    </div>

                    <div className="home-dc-meta-row">
                      <span className="home-dc-seats-badge">
                        <span className="home-dc-live-dot" />
                        <span>
                          {lang === "hi"
                            ? `${emptySeats} सीट खाली`
                            : `${emptySeats} ${
                                emptySeats === 1 ? "Seat" : "Seats"
                              } Empty`}
                        </span>
                      </span>

                      <span className="home-dc-date-chip">
                        <Calendar size={12} />
                        <span>{formatCabDate(cab.travel_date)}</span>
                      </span>
                      <span className="home-dc-date-chip">
                        <Clock size={12} />
                        <span>{formatCabTime(cab.travel_time)}</span>
                      </span>
                    </div>

                    <div className="home-dc-vehicle-line">
                      <span className="home-dc-plate-tag">
                        IND {(cab.taxi_number || "HP").toUpperCase()}
                      </span>
                      <span className="home-dc-car-name">
                        {cab.vehicle_name}
                      </span>
                      <span className="home-dc-book-arrow">
                        {lang === "hi" ? "सीट देखें →" : "View →"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="home-dc-bottom-cta-wrap">
              <Link href="/daily-cabs" className="home-dc-view-all">
                <span>
                  {lang === "hi"
                    ? liveDailyCabs.length > 8
                      ? `सभी डेली कैब्स देखें (${liveDailyCabs.length})`
                      : "सभी डेली कैब्स देखें"
                    : liveDailyCabs.length > 8
                    ? `View All Daily Cabs (${liveDailyCabs.length})`
                    : "View All Daily Cabs"}
                </span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================
          3. TOP TAXI DRIVERS SECTION (UNIFORM DIRECTORY CARDS)
         =================================================== */}
      <section
        id="top-drivers"
        className="drivers-section"
        ref={driversSectionRef}
      >
        <div className="container">
          <div className="drivers-header-row">
            <div className="drivers-header-copy">
              <span className="drivers-verified-eyebrow">
                <ShieldCheck size={14} />
                <span>{t.topDrivers.eyebrow}</span>
              </span>
              <h2 className="section-h2">{t.topDrivers.title}</h2>
              <p className="drivers-section-subtitle">{t.topDrivers.desc}</p>
            </div>
            <Link href="/drivers" className="drivers-view-all-btn">
              <span>{t.topDrivers.viewAll}</span>
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="drivers-cards-grid">
            {drivers.slice(0, 8).map((driver) => (
              <article key={driver.id} className="driver-booking-card">
                <div className="driver-photo-frame-wrap">
                  <div className="driver-photo-aspect">
                    <img
                      src={driver.photo}
                      alt={`${driver.name[lang]} — ${driver.vehicle[lang]} taxi in ${driver.district[lang]}`}
                      width={294}
                      height={170}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="driver-photo-scrim" />

                    {driver.verified && (
                      <span className="driver-floating-verified">
                        <ShieldCheck size={13} />
                        <span>{t.topDrivers.verifiedBadge}</span>
                      </span>
                    )}

                    <span className="driver-floating-avail">
                      <span className="avail-live-pulse" />
                      <span>{driver.availabilityText[lang]}</span>
                    </span>
                  </div>
                </div>

                {/* Mobile-Only (<= 640px) Compact Header: 84px Circular Photo + Full-Width Name & Badges */}
                <div className="driver-mobile-header">
                  <div className="driver-mobile-avatar">
                    <img
                      src={driver.photo}
                      alt={`${driver.name[lang]} — ${driver.vehicle[lang]} taxi in ${driver.district[lang]}`}
                      width={84}
                      height={84}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  <div className="driver-mobile-identity">
                    <h3 className="driver-mobile-name">{driver.name[lang]}</h3>

                    {driver.verified && (
                      <span className="driver-mobile-verified">
                        <ShieldCheck size={13} />
                        <span>{t.topDrivers.verifiedBadge}</span>
                      </span>
                    )}

                    <span className="driver-mobile-avail">
                      <span className="avail-live-pulse" />
                      <span>{driver.availabilityText[lang]}</span>
                    </span>
                  </div>
                </div>

                <div className="driver-booking-body">
                  <div className="driver-name-block">
                    <h3 className="driver-booking-name">{driver.name[lang]}</h3>
                    <p className="driver-booking-city">
                      <MapPin size={14} />
                      <span>
                        {driver.location[lang]}, {driver.district[lang]}
                      </span>
                    </p>
                  </div>

                  {/* Mobile-Only (<= 640px) Highlighted Location Bar Directly Above Vehicle Row */}
                  <div className="driver-mobile-loc-bar">
                    <MapPin size={15} />
                    <span>
                      {driver.location[lang]}, {driver.district[lang]}
                    </span>
                  </div>

                  <div className="driver-specs-list">
                    <div className="driver-spec-line">
                      <span className="driver-spec-key">
                        <Car size={15} />
                        <span>{t.topDrivers.vehicleLabel}</span>
                      </span>
                      <strong
                        className="driver-spec-value"
                        title={driver.vehicle[lang]}
                      >
                        {driver.vehicle[lang]}
                      </strong>
                    </div>

                    <div className="driver-spec-line">
                      <span className="driver-spec-key">
                        <Users size={15} />
                        <span>{t.topDrivers.seatsLabel}</span>
                      </span>
                      <strong className="driver-spec-value">
                        {driver.seats} {t.topDrivers.seaterSuffix}
                      </strong>
                    </div>

                    <div className="driver-spec-line">
                      <span className="driver-spec-key">
                        <Award size={15} />
                        <span>{t.topDrivers.expLabel}</span>
                      </span>
                      <strong className="driver-spec-value">
                        {driver.experienceYears} {t.topDrivers.yearsFullSuffix}
                      </strong>
                    </div>
                  </div>

                  <div className="driver-booking-footer">
                    <div className="driver-primary-actions">
                      <a
                        href={`tel:${driver.phone}`}
                        className="btn-driver-call"
                      >
                        <PhoneCall size={15} className="btn-call-phone-icon" />
                        <span>{t.topDrivers.callBtn}</span>
                      </a>
                      <a
                        href={`https://wa.me/91${
                          driver.whatsapp || driver.phone
                        }?text=${whatsappPrefillEncoded}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-driver-whatsapp"
                      >
                        <MessageCircle size={15} />
                        <span>{t.topDrivers.whatsappBtn}</span>
                      </a>
                    </div>
                    <Link
                      href={`/drivers/${driver.id}`}
                      className="btn-driver-details"
                    >
                      <span>{t.topDrivers.viewDetailsBtn}</span>
                      <ArrowRight size={15} className="btn-details-arrow" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="drivers-bottom-cta-wrap">
            <Link
              href="/drivers"
              className="drivers-view-all-btn drivers-view-all-bottom"
            >
              <span>{t.topDrivers.viewAll}</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        <SectionRoadTaxi reverse onYellow />
      </section>

      {/* ===================================================
          3B. WHY JOIN HP TAXI HUB ("HP Taxi Hub पर ही क्यों जुड़ें?")
         =================================================== */}
      <section id="why-join" className="why-join-section">
        <div className="container">
          <div className="section-head-center">
            <span className="eyebrow-tag">
              <Sparkles size={14} />
              <span>{t.whyJoin.badge}</span>
            </span>
            <h2 className="section-h2">{t.whyJoin.title}</h2>
            <p className="section-sub">{t.whyJoin.subtitle}</p>
          </div>

          <div className="why-join-grid">
            {t.whyJoin.cards.map((card, idx) => {
              const IconComp = whyJoinIcons[idx] || ShieldCheck;
              return (
                <article key={card.num} className="why-join-card">
                  <div className="why-join-card-accent" />
                  <div className="why-join-card-head">
                    <div className="why-join-icon-box">
                      <IconComp size={23} />
                    </div>
                    <span className="why-join-tag">{card.tag}</span>
                  </div>

                  <h3 className="why-join-card-title">
                    <span className="why-join-card-num">{card.num}</span>{" "}
                    <span>{card.title}</span>
                  </h3>
                  <p className="why-join-card-desc">{card.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Visual Popular Himachal Taxi Routes Section */}
      <PopularRoutesShowcase />

      {/* ===================================================
          4. COMPACT FOUNDER'S MESSAGE TEASER (FULL-WIDTH DARK NAVY BAND)
         =================================================== */}
      <section id="founder" className="founder-section">
        <div className="container">
          <div className="founder-showcase">
            <div className="founder-message-side">
              <div className="founder-top-meta">
                <span className="founder-pill">
                  {lang === "hi" ? "फ़ाउंडर का संदेश" : "FOUNDER'S MESSAGE"}
                </span>
                <Quote size={34} className="founder-quote-mark" />
              </div>

              <h2 className="founder-heading">
                {lang === "hi"
                  ? "हिमाचल के लिए, हिमाचल से"
                  : "Built by Himachal, for Himachal"}
              </h2>

              <p className="founder-paragraph">
                {lang === "hi"
                  ? "हमने टैक्सी हब पहाड़ों की दो असली दिक्कतों को हल करने के लिए बनाया है — ताकि परिवारों को समय पर भरोसेमंद टैक्सी मिले और ड्राइवर भाई बिना किसी कमीशन के सीधा पूरा पैसा कमा सकें।"
                  : "We built Taxi Hub to solve two real problems on our mountain roads — helping families find reliable local taxis in time, and helping hardworking drivers earn 100% directly with zero commission."}
              </p>

              <div className="founder-teaser-sig-block">
                <p className="founder-teaser-signature" aria-hidden="true">
                  Ayush Thakur
                </p>
                <p className="founder-teaser-role">
                  {lang === "hi"
                    ? "आयुष ठाकुर — फ़ाउंडर, HP Taxi Hub"
                    : "Ayush Thakur — Founder, HP Taxi Hub"}
                </p>

                <Link href="/about" className="founder-teaser-link">
                  <span>
                    {lang === "hi"
                      ? "हमारे बारे में और जानें"
                      : "More About Us"}
                  </span>
                  <ArrowRight size={16} className="founder-teaser-link-arrow" />
                </Link>
              </div>
            </div>

            <div className="founder-portrait-side">
              <div className="founder-teaser-photo-frame">
                <img
                  src="/images/founder.webp"
                  alt={t.founder.photoAlt}
                  width={895}
                  height={1120}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>

        <SectionRoadTaxi />
      </section>

      {/* ===================================================
          5. HOW IT WORKS (VERTICAL ONE-BY-ONE STORYTELLING ROWS)
         =================================================== */}
      <section id="how-it-works" className="how-section">
        <div className="container">
          <div className="section-head-center">
            <span className="eyebrow-tag">
              <Navigation size={14} />
              <span>{t.howItWorks.eyebrow}</span>
            </span>
            <h2 className="section-h2">{t.howItWorks.title}</h2>
            <p className="section-sub">{t.howItWorks.desc}</p>
          </div>

          <div className="how-rows-stack">
            {t.howItWorks.steps.map((step, idx) => {
              const isFlipped = idx === 1;
              const isVisible = visibleRows[idx];

              return (
                <div key={step.num} className="how-row-block">
                  <div
                    ref={(el) => {
                      rowRefs.current[idx] = el;
                    }}
                    className={`how-story-row ${
                      isFlipped ? "is-flipped" : ""
                    } ${isVisible ? "is-revealed" : ""}`}
                  >
                    {/* VISUAL SIDE */}
                    <div className="how-visual-col">
                      <div className="how-visual-card">
                        <div className="how-visual-window-dots">
                          <span />
                          <span />
                          <span />
                        </div>

                        {idx === 0 && (
                          <div className="how-scene-search">
                            <p className="scene-label">
                              {t.howItWorks.visual1Label}
                            </p>
                            <div className="scene-search-input-mock">
                              <Search size={18} className="scene-search-icon" />
                              <span className="scene-typed-city">
                                {t.howItWorks.visual1Input}
                              </span>
                              <span className="scene-caret" />
                            </div>
                            <div className="scene-district-radar">
                              <div className="scene-radar-pin active">
                                <MapPin size={15} />
                                <span>{t.howItWorks.visual1Tag1}</span>
                              </div>
                              <div className="scene-radar-pin">
                                <MapPin size={15} />
                                <span>{t.howItWorks.visual1Tag2}</span>
                              </div>
                              <div className="scene-radar-pin">
                                <MapPin size={15} />
                                <span>{t.howItWorks.visual1Tag3}</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {idx === 1 && (
                          <div className="how-scene-choose">
                            <p className="scene-label">
                              {t.howItWorks.visual2Header}
                            </p>

                            <div className="scene-driver-option selected">
                              <div className="scene-driver-avatar">
                                <Car size={18} />
                              </div>
                              <div className="scene-driver-text">
                                <strong>{t.howItWorks.visual2Driver2}</strong>
                                <span>{t.howItWorks.visual2Car2}</span>
                              </div>
                              <div className="scene-driver-right">
                                <span className="scene-match-tag">
                                  {t.howItWorks.visual2Selected}
                                </span>
                              </div>
                            </div>

                            <div className="scene-driver-option secondary">
                              <div className="scene-driver-avatar muted">
                                <Car size={17} />
                              </div>
                              <div className="scene-driver-text">
                                <strong>{t.howItWorks.visual2Driver1}</strong>
                                <span>{t.howItWorks.visual2Car1}</span>
                              </div>
                              <div className="scene-driver-right">
                                <span className="scene-match-tag">
                                  {t.topDrivers.verifiedBadge}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {idx === 2 && (
                          <div className="how-scene-travel">
                            <div className="scene-call-banner">
                              <div className="scene-call-icon-ring">
                                <PhoneCall size={17} />
                              </div>
                              <div>
                                <strong>{t.howItWorks.visual3Status}</strong>
                                <span>{t.howItWorks.visual3ZeroFee}</span>
                              </div>
                            </div>

                            <div className="scene-highway-box">
                              <div className="scene-highway-endpoints">
                                <span>
                                  <MapPin size={13} />{" "}
                                  {t.howItWorks.visual3From}
                                </span>
                                <span>
                                  <MapPin size={13} /> {t.howItWorks.visual3To}
                                </span>
                              </div>
                              <div className="scene-highway-road">
                                <div className="scene-highway-stripes" />
                                <div className="scene-highway-taxi">
                                  <Car size={18} />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* TEXT STORYTELLING SIDE */}
                    <div className="how-content-col">
                      <div className="how-step-badge-row">
                        <span className="how-step-pill">
                          {t.howItWorks.stepPrefix} {step.num}
                        </span>
                        <span className="how-step-ghost-num">{step.num}</span>
                      </div>

                      <h3 className="how-step-title">{step.title}</h3>
                      <p className="how-step-desc">{step.desc}</p>

                      <ul className="how-step-points">
                        {step.points.map((pt) => (
                          <li key={pt}>
                            <CheckCircle2 size={18} />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>

                      {idx === 2 && (
                        <div className="how-final-cta-wrap">
                          <Link href="/drivers" className="navy-pill-cta">
                            <span>{t.howItWorks.ctaBtn}</span>
                            <ArrowRight size={17} />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>

                  {idx < 2 && (
                    <div
                      className={`how-dotted-connector ${
                        isVisible ? "is-drawn" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 600 90"
                        fill="none"
                        className="how-connector-svg"
                      >
                        {idx === 0 ? (
                          <path
                            d="M 150 6 C 150 52, 450 38, 450 84"
                            stroke="#0f172a"
                            strokeWidth="2.5"
                            strokeDasharray="8 8"
                            strokeLinecap="round"
                          />
                        ) : (
                          <path
                            d="M 450 6 C 450 52, 150 38, 150 84"
                            stroke="#0f172a"
                            strokeWidth="2.5"
                            strokeDasharray="8 8"
                            strokeLinecap="round"
                          />
                        )}
                      </svg>
                      <span className="how-connector-node">
                        <Car size={15} />
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <SectionRoadTaxi onYellow />
      </section>

      {/* Spacious White Emergency & HP Taxi Route Showcase Banner */}
      <EmergencyRouteShowcase />

      {/* Homepage FAQ Accordion Section (Right Above Bottom Driver CTA & Footer) */}
      <FaqSection compact variant="dark" maxItems={6} />

      <Footer />
    </div>
  );
}
