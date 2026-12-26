"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  BookOpen,
  MapPin,
  Clock,
  Search,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Car,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import {
  CITY_TAXI_GUIDES,
  type CityTaxiGuide,
  type TaxiGuideCategory,
} from "@/data/taxiGuides";
import { useLanguage } from "@/context/LanguageContext";
import "./Blog.css";

type FilterTab = "all" | "districts" | TaxiGuideCategory;

const GUIDES_PER_PAGE = 24;

/**
 * The 12 official Himachal Pradesh district / district-HQ taxi guides.
 */
const OFFICIAL_DISTRICT_SLUGS = new Set<string>([
  "taxi-in-shimla",
  "taxi-in-mandi",
  "taxi-in-kangra",
  "taxi-in-kullu",
  "taxi-in-hamirpur",
  "taxi-in-solan",
  "taxi-in-chamba",
  "taxi-in-bilaspur",
  "taxi-in-una",
  "taxi-in-nahan",
  "taxi-in-reckong-peo",
  "taxi-in-keylong-lahaul",
]);

/**
 * Extracts a crisp, short station/place name for the 82px animated highway banner
 * (stripping "Taxi in / Taxi to", parenthetical qualifiers, and district suffixes).
 */
function getShortBannerPlaceName(
  guide: CityTaxiGuide,
  lang: "en" | "hi"
): string {
  let raw = guide.city[lang].trim();

  if (lang === "en") {
    raw = raw
      .replace(/^taxi\s+(?:in|to|at|for)\s+/i, "")
      .replace(/\s*\([^)]*\)/g, "")
      .trim();

    if (raw.includes(",")) {
      raw = raw.split(",")[0].trim();
    }
    if (raw.includes(" / ")) {
      raw = raw.split(" / ")[0].trim();
    }
    if (raw === "Kasol & Parvati Valley") return "Kasol";
    if (raw === "Sissu & Lahaul Valley") return "Sissu";
    if (raw === "Banjar & Tirthan Valley") return "Banjar • Tirthan";
    if (raw === "Spiti Valley & Kaza") return "Spiti • Kaza";
    if (raw === "Atal Tunnel & Rohtang Pass") return "Atal Tunnel";
    if (raw === "The Ridge & Mall Road") return "Mall Road Shimla";
    raw = raw
      .replace(/\s+Mata\s+Temple$/i, "")
      .replace(/\s+Shiv\s+Temple$/i, "")
      .replace(/\s+Temple$/i, "")
      .trim();
    return raw;
  }

  // Hindi clean short name
  raw = raw
    .replace(/के लिए टैक्सी|में टैक्सी सेवा|में टैक्सी|टैक्सी सेवा/g, "")
    .replace(/\s*\([^)]*\)/g, "")
    .trim();

  if (raw.includes(",")) {
    raw = raw.split(",")[0].trim();
  }
  if (raw === "कसोल एवं पार्वती घाटी") return "कसोल";
  if (raw === "सिस्सू एवं लाहौल घाटी") return "सिस्सू";
  if (raw === "बंजार एवं तीर्थन घाटी") return "बंजार • तीर्थन";
  if (raw === "स्पीति घाटी एवं काज़ा") return "स्पीति • काज़ा";
  if (raw === "अटल टनल एवं रोहतांग पास") return "अटल टनल";
  if (raw === "द रिज एवं मॉल रोड") return "शिमला मॉल रोड";
  return raw;
}

function MiniTaxiSvg({ variant = "yellow" }: { variant?: "yellow" | "white" }) {
  const bodyFill = variant === "yellow" ? "#facc15" : "#f8fafc";
  const roofFill = variant === "yellow" ? "#fde047" : "#facc15";
  return (
    <svg
      width="26"
      height="12"
      viewBox="0 0 52 24"
      fill="none"
      aria-hidden="true"
      className="blog-mini-car-svg"
    >
      {/* Headlight glow */}
      <path d="M46 13L52 10.5V17.5L46 15.5V13Z" fill="#fef08a" opacity="0.7" />
      {/* Taxi roof sign */}
      <rect x="20" y="2" width="9" height="3.2" rx="1.2" fill={roofFill} />
      {/* Car body */}
      <path
        d="M5 15.5L9 9.5C10.8 7 13.5 5.5 18 5.5H31C35.5 5.5 39 7.2 41.8 10.5L46.5 12.2C48 12.8 49 14 49 15.8V18C49 18.8 48.3 19.5 47.4 19.5H5.5C4.6 19.5 4 18.8 4 18V16.6C4 16 4.4 15.7 5 15.5Z"
        fill={bodyFill}
        stroke="#0f172a"
        strokeWidth="1.2"
      />
      {/* Windows */}
      <path d="M12.5 10.5L15.5 7.2H24V11H12L12.5 10.5Z" fill="#0f172a" />
      <path
        d="M26 7.2H31.5C34.2 7.2 36.6 8.3 38.6 10.5L39 11H26V7.2Z"
        fill="#0f172a"
      />
      {/* Tail & head lamps */}
      <rect x="46.5" y="13.5" width="2.2" height="2.2" rx="0.8" fill="#ffffff" />
      <rect x="4" y="13.5" width="1.8" height="2.5" rx="0.7" fill="#ef4444" />
      {/* Wheels */}
      <circle cx="13.5" cy="19.5" r="3.6" fill="#0f172a" />
      <circle cx="13.5" cy="19.5" r="1.6" fill="#cbd5e1" />
      <circle cx="38.5" cy="19.5" r="3.6" fill="#0f172a" />
      <circle cx="38.5" cy="19.5" r="1.6" fill="#cbd5e1" />
    </svg>
  );
}

export default function BlogIndexClient() {
  const { lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FilterTab>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const directoryTopRef = useRef<HTMLDivElement | null>(null);

  const categoryCounts = useMemo(() => {
    let districts = 0;
    let city = 0;
    let temple = 0;
    let tourist = 0;
    for (const g of CITY_TAXI_GUIDES) {
      if (OFFICIAL_DISTRICT_SLUGS.has(g.slug)) districts += 1;
      if (g.category === "city") city += 1;
      else if (g.category === "temple") temple += 1;
      else if (g.category === "tourist") tourist += 1;
    }
    return {
      all: CITY_TAXI_GUIDES.length,
      districts,
      city,
      temple,
      tourist,
    };
  }, []);

  /**
   * Precomputed full-text index covering EVERY visible text field on a card
   * (in both English and Hindi) + keywords, category labels, read time, and slug.
   */
  const searchCorpusBySlug = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of CITY_TAXI_GUIDES) {
      const shortEn = getShortBannerPlaceName(g, "en");
      const shortHi = getShortBannerPlaceName(g, "hi");
      const cardTitleEn = g.cardTitle?.en ?? `Taxi in ${g.city.en}`;
      const cardTitleHi = g.cardTitle?.hi ?? `${g.city.hi} में टैक्सी सेवा`;
      const btnEn = g.driverBtnLabel?.en ?? `${g.city.en} Drivers`;
      const btnHi = g.driverBtnLabel?.hi ?? `${g.city.hi} ड्राइवर`;
      const catAliases =
        g.category === "temple"
          ? "temple temples shakti peeths pilgrimage मंदिर शक्तिपीठ"
          : g.category === "tourist"
          ? "tourist spots sightseeing hill station पर्यटन स्थल"
          : "city cities towns tehsils शहर कस्बे";
      const districtAlias = OFFICIAL_DISTRICT_SLUGS.has(g.slug)
        ? "all himachal districts official district hq सभी हिमाचल ज़िले"
        : "";

      const fullBlob = [
        g.slug,
        g.slug.replace(/-/g, " "),
        shortEn,
        shortHi,
        g.city.en,
        g.city.hi,
        g.searchCity,
        g.district.en,
        g.district.hi,
        g.readTime.en,
        g.readTime.hi,
        cardTitleEn,
        cardTitleHi,
        btnEn,
        btnHi,
        g.regionTag.en,
        g.regionTag.hi,
        g.cardSummary.en,
        g.cardSummary.hi,
        g.heroTitle.en,
        g.heroTitle.hi,
        ...g.popularRoutes.en,
        ...g.popularRoutes.hi,
        ...g.seoKeywords,
        catAliases,
        districtAlias,
      ]
        .join(" ")
        .toLowerCase();

      map.set(g.slug, fullBlob);
    }
    return map;
  }, []);

  const filterTabs: {
    key: FilterTab;
    labelEn: string;
    labelHi: string;
    count: number;
  }[] = [
    {
      key: "all",
      labelEn: "All",
      labelHi: "सभी गाइड",
      count: categoryCounts.all,
    },
    {
      key: "districts",
      labelEn: "All Himachal Districts",
      labelHi: "सभी हिमाचल ज़िले",
      count: categoryCounts.districts,
    },
    {
      key: "city",
      labelEn: "Cities & Towns",
      labelHi: "शहर व कस्बे",
      count: categoryCounts.city,
    },
    {
      key: "temple",
      labelEn: "Temples & Shakti Peeths",
      labelHi: "मंदिर व शक्तिपीठ",
      count: categoryCounts.temple,
    },
    {
      key: "tourist",
      labelEn: "Tourist Spots",
      labelHi: "पर्यटन स्थल",
      count: categoryCounts.tourist,
    },
  ];

  const filteredGuides = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];

    return CITY_TAXI_GUIDES.filter((g) => {
      if (activeCategory === "districts") {
        if (!OFFICIAL_DISTRICT_SLUGS.has(g.slug)) return false;
      } else if (activeCategory !== "all" && g.category !== activeCategory) {
        return false;
      }

      if (tokens.length === 0) return true;
      const haystack = searchCorpusBySlug.get(g.slug) || "";
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [query, activeCategory, searchCorpusBySlug]);

  const totalFiltered = filteredGuides.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / GUIDES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * GUIDES_PER_PAGE;
  const endIndex = Math.min(startIndex + GUIDES_PER_PAGE, totalFiltered);
  const paginatedGuides = filteredGuides.slice(startIndex, endIndex);

  const handleQueryChange = (nextValue: string) => {
    setQuery(nextValue);
    setCurrentPage(1);
  };

  const handleCategoryChange = (nextCategory: FilterTab) => {
    setActiveCategory(nextCategory);
    setCurrentPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === safePage) return;
    setCurrentPage(nextPage);
    if (directoryTopRef.current) {
      const yOffset = -96;
      const y =
        directoryTopRef.current.getBoundingClientRect().top +
        window.scrollY +
        yOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  return (
    <div className="blog-page-wrap">
      <ScrollTaxi />
      <Navbar />

      <PageBanner
        badge={
          lang === "hi"
            ? "हिमाचल प्रदेश टैक्सी एवं यात्रा गाइड"
            : "Himachal Pradesh Taxi & Travel Guides"
        }
        badgeIcon={<BookOpen size={14} />}
        title={
          lang === "hi"
            ? "हिमाचल टैक्सी ब्लॉग, मंदिर व शहर गाइड"
            : "Himachal Taxi Blog, Temple & City Guides"
        }
        subtitle={
          lang === "hi"
            ? `शिमला, मनाली, शक्तिपीठ मंदिरों, पर्यटन स्थलों और सभी प्रमुख तहसीलों सहित कुल ${CITY_TAXI_GUIDES.length} गाइड — सत्यापित पीली नंबर प्लेट लोकल टैक्सी सीधे कॉल या व्हाट्सएप पर बुक करें।`
            : `Explore ${CITY_TAXI_GUIDES.length} local guides across Himachal Pradesh's cities, tehsils, Shakti Peeth temples, valleys, and taxi hubs — book verified yellow-plate cabs directly with 0% commission.`
        }
      />

      <main className="blog-hub-main">
        <div className="container" ref={directoryTopRef}>
          <div className="blog-hub-toolbar">
            <div className="blog-hub-toolbar-top">
              <div className="blog-search-box">
                <Search size={18} className="blog-search-icon" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder={
                    lang === "hi"
                      ? "शहर, ज़िला, रूट या कुछ भी खोजें (जैसे: शिमला, ज्वाला जी, एयरपोर्ट...)"
                      : "Search place, district, route, or keyword (e.g., Shimla, Airport, 3 min...)"
                  }
                  className="blog-search-input"
                  aria-label={
                    lang === "hi" ? "टैक्सी गाइड खोजें" : "Search taxi guides"
                  }
                />
              </div>

              <div className="blog-trust-pills">
                <span className="blog-trust-pill">
                  <MapPin size={14} />
                  <span>
                    {lang === "hi"
                      ? `${CITY_TAXI_GUIDES.length} हिमाचल गाइड`
                      : `${CITY_TAXI_GUIDES.length} Himachal Guides`}
                  </span>
                </span>
                <span className="blog-trust-pill">
                  <ShieldCheck size={14} />
                  <span>
                    {lang === "hi"
                      ? "पीली प्लेट सत्यापित ड्राइवर"
                      : "Verified Yellow-Plate Cabs"}
                  </span>
                </span>
                <span className="blog-trust-pill">
                  <CheckCircle2 size={14} />
                  <span>{lang === "hi" ? "0% कमीशन" : "0% Commission"}</span>
                </span>
              </div>
            </div>

            <div className="blog-toolbar-bottom-row">
              <div
                className="blog-category-tabs"
                role="tablist"
                aria-label={
                  lang === "hi" ? "गाइड श्रेणियाँ" : "Guide Categories"
                }
              >
                {filterTabs.map((tab) => {
                  const isActive = activeCategory === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleCategoryChange(tab.key)}
                      className={`blog-category-pill ${isActive ? "active" : ""}`}
                    >
                      <span>{lang === "hi" ? tab.labelHi : tab.labelEn}</span>
                      <span className="blog-cat-count">{tab.count}</span>
                    </button>
                  );
                })}
              </div>

              {totalFiltered > 0 && (
                <p className="blog-showing-counter">
                  {lang === "hi"
                    ? `कुल ${totalFiltered} गाइड में से ${startIndex + 1}–${endIndex} दिखाए जा रहे हैं`
                    : `Showing ${startIndex + 1}–${endIndex} of ${totalFiltered} guides`}
                </p>
              )}
            </div>
          </div>

          {totalFiltered === 0 ? (
            <div className="blog-empty-state">
              <h3>
                {lang === "hi"
                  ? "कोई टैक्सी गाइड नहीं मिली"
                  : "No Matching Taxi Guide Found"}
              </h3>
              <p>
                {lang === "hi"
                  ? "कृपया किसी अन्य हिमाचल शहर, ज़िले, मंदिर या रूट का नाम लिखें।"
                  : `Try searching another Himachal town, district, route, or temple, or reset filters to view all ${CITY_TAXI_GUIDES.length} guides.`}
              </p>
              <button
                type="button"
                className="blog-reset-btn"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                  setCurrentPage(1);
                }}
              >
                {lang === "hi"
                  ? `सभी ${CITY_TAXI_GUIDES.length} गाइड दिखाएं`
                  : `Show All ${CITY_TAXI_GUIDES.length} Guides`}
              </button>
            </div>
          ) : (
            <>
              <div className="blog-guides-grid">
                {paginatedGuides.map((guide) => {
                  const driversUrl = `/drivers?search=${encodeURIComponent(
                    guide.searchCity
                  )}`;
                  const shortPlaceName = getShortBannerPlaceName(guide, lang);
                  const cardTitle =
                    guide.cardTitle?.[lang] ??
                    (lang === "hi"
                      ? `${guide.city.hi} में टैक्सी सेवा`
                      : `Taxi in ${guide.city.en}`);
                  const driverBtnText =
                    guide.driverBtnLabel?.[lang] ??
                    (lang === "hi"
                      ? `${guide.city.hi} ड्राइवर`
                      : `${guide.city.en} Drivers`);

                  return (
                    <article key={guide.slug} className="blog-guide-card">
                      {/* Animated Multi-Lane NH Mini Highway Banner */}
                      <Link
                        href={`/blog/${guide.slug}`}
                        className="blog-mini-road-banner"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <span className="blog-mini-nh-tag">HP • NH</span>
                        <span className="blog-mini-place-name">
                          {shortPlaceName}
                        </span>

                        {/* Subtle Mountain Ridge Backdrop */}
                        <svg
                          className="blog-mini-mtn-svg"
                          viewBox="0 0 360 44"
                          preserveAspectRatio="none"
                        >
                          <path
                            d="M0,44 L42,18 L86,35 L142,8 L196,33 L254,12 L312,32 L360,16 L360,44 Z"
                            fill="rgba(255, 255, 255, 0.05)"
                          />
                        </svg>

                        {/* 2-Lane Asphalt Highway Strip With 5 Staggered Cars */}
                        <div className="blog-mini-highway">
                          <div className="blog-mini-lane-divider" />

                          {/* Lane 1: Left -> Right (3 staggered cars) */}
                          <div className="blog-mini-car-runner car-ltr-1">
                            <MiniTaxiSvg variant="yellow" />
                          </div>
                          <div className="blog-mini-car-runner car-ltr-2">
                            <MiniTaxiSvg variant="white" />
                          </div>
                          <div className="blog-mini-car-runner car-ltr-3">
                            <MiniTaxiSvg variant="yellow" />
                          </div>

                          {/* Lane 2: Right -> Left (2 staggered cars) */}
                          <div className="blog-mini-car-runner car-rtl-1">
                            <div className="blog-mini-car-flip">
                              <MiniTaxiSvg variant="yellow" />
                            </div>
                          </div>
                          <div className="blog-mini-car-runner car-rtl-2">
                            <div className="blog-mini-car-flip">
                              <MiniTaxiSvg variant="white" />
                            </div>
                          </div>
                        </div>
                      </Link>

                      <div className="blog-card-top-meta">
                        <span className="blog-district-tag">
                          <MapPin size={12} />
                          <span>{guide.district[lang]}</span>
                        </span>
                        <span className="blog-read-time">
                          <Clock size={12} />
                          <span>{guide.readTime[lang]}</span>
                        </span>
                      </div>

                      <h2 className="blog-card-title">
                        <Link href={`/blog/${guide.slug}`}>{cardTitle}</Link>
                      </h2>

                      <p className="blog-card-region">{guide.regionTag[lang]}</p>
                      <p className="blog-card-summary">
                        {guide.cardSummary[lang]}
                      </p>

                      <ul className="blog-card-routes-preview">
                        {guide.popularRoutes[lang].slice(0, 2).map((route) => (
                          <li key={route}>
                            <CheckCircle2 size={14} />
                            <span>{route}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="blog-card-actions">
                        <Link
                          href={`/blog/${guide.slug}`}
                          className="blog-btn-read"
                        >
                          <span>
                            {lang === "hi" ? "पूरी गाइड पढ़ें" : "Read Guide"}
                          </span>
                          <ArrowRight size={14} />
                        </Link>
                        <Link href={driversUrl} className="blog-btn-drivers">
                          <Car size={14} />
                          <span>{driverBtnText}</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <nav
                  className="blog-pagination-wrap"
                  aria-label={
                    lang === "hi" ? "ब्लॉग पेज नेविगेशन" : "Blog Pagination"
                  }
                >
                  <p className="blog-pagination-summary">
                    {lang === "hi"
                      ? `कुल ${totalFiltered} गाइड में से ${startIndex + 1}–${endIndex} दिखाए जा रहे हैं (पेज ${safePage} / ${totalPages})`
                      : `Showing ${startIndex + 1}–${endIndex} of ${totalFiltered} guides (Page ${safePage} of ${totalPages})`}
                  </p>

                  <div className="blog-pagination-controls">
                    <button
                      type="button"
                      className="blog-page-nav-btn"
                      onClick={() => handlePageChange(safePage - 1)}
                      disabled={safePage <= 1}
                    >
                      <ArrowLeft size={15} />
                      <span>{lang === "hi" ? "पिछला" : "Previous"}</span>
                    </button>

                    <div className="blog-page-numbers">
                      {Array.from({ length: totalPages }, (_, idx) => {
                        const pageNum = idx + 1;
                        const isActive = pageNum === safePage;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => handlePageChange(pageNum)}
                            aria-current={isActive ? "page" : undefined}
                            className={`blog-page-num-btn ${
                              isActive ? "active" : ""
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      className="blog-page-nav-btn"
                      onClick={() => handlePageChange(safePage + 1)}
                      disabled={safePage >= totalPages}
                    >
                      <span>{lang === "hi" ? "अगला" : "Next"}</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}

          <div className="blog-daily-cabs-strip">
            <div className="blog-daily-cabs-copy">
              <span className="blog-daily-cabs-badge">
                <Sparkles size={13} />
                <span>
                  {lang === "hi"
                    ? "वापसी खाली सीटें • डेली कैब्स"
                    : "Empty Return Seats • Daily Cabs"}
                </span>
              </span>
              <h3>
                {lang === "hi"
                  ? "दिल्ली, चंडीगढ़, मनाली या शिमला से वापसी की टैक्सी खोज रहे हैं?"
                  : "Looking for a One-Way or Returning Cab Across Himachal?"}
              </h3>
              <p>
                {lang === "hi"
                  ? "जब हिमाचल की कोई टैक्सी सवारी छोड़कर वापस अपने शहर लौट रही होती है, तो ड्राइवर डेली कैब्स में खाली सीटें लिस्ट करते हैं — सीधे कॉल करके आराम से सफ़र करें।"
                  : "Check live Daily Cabs listings posted by verified Himachal drivers returning empty from Delhi, Chandigarh, Manali, Shimla, and Dharamshala."}
              </p>
            </div>

            <Link href="/daily-cabs" className="blog-daily-cabs-cta">
              <Car size={17} />
              <span>
                {lang === "hi" ? "लाइव डेली कैब्स देखें" : "Explore Daily Cabs"}
              </span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
