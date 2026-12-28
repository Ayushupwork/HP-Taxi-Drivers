"use client";

import { Suspense, useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MapPin,
  PhoneCall,
  MessageCircle,
  ArrowRight,
  Car,
  Users,
  Search,
  ShieldCheck,
  Award,
  UserPlus,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import RequestCabModal from "@/components/RequestCabModal";
import {
  TOP_DRIVERS,
  HIMACHAL_DISTRICTS,
  buildLocationSuggestions,
  filterSearchSuggestions,
  filterDrivers,
  type Driver,
  type SearchSuggestionItem,
} from "@/data/drivers";
import { fetchVerifiedDrivers } from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./Drivers.css";

type QuickCorridorFilter =
  | "all"
  | "sedan_4"
  | "suv_7"
  | "hospital"
  | "airport";

interface DriversClientProps {
  initialDrivers: Driver[];
}

function DriversListContent({ initialDrivers }: DriversClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();
  const isHi = lang === "hi";
  const initialQuery =
    searchParams.get("q") || searchParams.get("search") || "";
  const initialDistrict = searchParams.get("district") || "";
  const initialRegister = searchParams.get("register") === "true";

  const [search, setSearch] = useState(initialQuery);
  const [selectedDistrict, setSelectedDistrict] = useState(initialDistrict);
  const [corridorFilter, setCorridorFilter] =
    useState<QuickCorridorFilter>("all");
  const [requestCabOpen, setRequestCabOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showRegister, setShowRegister] = useState(initialRegister);
  const [submitted, setSubmitted] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const qParam =
      searchParams.get("q") || searchParams.get("search") || "";
    const distParam = searchParams.get("district") || "";
    setSearch(qParam);
    if (distParam) {
      setSelectedDistrict(distParam);
    }
    if (searchParams.get("register") === "true") {
      setShowRegister(true);
    }
  }, [searchParams]);

  const [drivers, setDrivers] = useState<Driver[]>(
    initialDrivers.length > 0 ? initialDrivers : TOP_DRIVERS
  );

  useEffect(() => {
    let active = true;
    fetchVerifiedDrivers().then((liveDrivers) => {
      if (active && liveDrivers.length > 0) {
        setDrivers(liveDrivers);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const locationSuggestions = useMemo(
    () => buildLocationSuggestions(drivers),
    [drivers]
  );

  const matchingSuggestions = useMemo(
    () => filterSearchSuggestions(search, locationSuggestions, drivers),
    [search, locationSuggestions, drivers]
  );

  const filtered = useMemo(() => {
    const base = filterDrivers(drivers, search, selectedDistrict);
    if (corridorFilter === "sedan_4") {
      return base.filter((d) => d.seats <= 5);
    }
    if (corridorFilter === "suv_7") {
      return base.filter((d) => d.seats >= 6);
    }
    return base;
  }, [drivers, search, selectedDistrict, corridorFilter]);

  const hasActiveFilters = Boolean(
    search.trim() || selectedDistrict || corridorFilter !== "all"
  );

  const handleSelectSuggestion = (item: SearchSuggestionItem) => {
    setSearch(item.fillQuery[lang]);
    setSelectedDistrict(item.district);
    setShowSuggestions(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedDistrict("");
    setCorridorFilter("all");
    setShowSuggestions(false);
    if (
      searchParams.get("q") ||
      searchParams.get("search") ||
      searchParams.get("district")
    ) {
      router.replace("/drivers", { scroll: false });
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const activeDistrictLabel = useMemo(() => {
    if (!selectedDistrict) return "";
    return (
      HIMACHAL_DISTRICTS.find((d) => d.value === selectedDistrict)?.label[
        lang
      ] || selectedDistrict
    );
  }, [selectedDistrict, lang]);

  const buildDriverWhatsAppHref = (driver: Driver): string => {
    const cleanPhone = driver.whatsapp || driver.phone;
    const driverName = driver.name[lang].trim();
    const vehicleName = driver.vehicle[lang].trim();
    const searchTerm = search.trim();
    const areaContext = searchTerm
      ? activeDistrictLabel &&
        !searchTerm.toLowerCase().includes(activeDistrictLabel.toLowerCase())
        ? `${searchTerm} (${activeDistrictLabel})`
        : searchTerm
      : activeDistrictLabel ||
        `${driver.location[lang].trim().replace(/,+$/, "")}, ${driver.district[lang]}`;

    let tripIntent = "";
    if (corridorFilter === "hospital") {
      tripIntent = isHi
        ? "PGI / AIIMS / अस्पताल यात्रा के लिए "
        : "for a PGI / AIIMS / Hospital trip ";
    } else if (corridorFilter === "airport") {
      tripIntent = isHi
        ? "एयरपोर्ट / रेलवे स्टेशन पिकअप या ड्रॉप के लिए "
        : "for an Airport / Railway Station pickup or drop ";
    } else if (corridorFilter === "suv_7") {
      tripIntent = isHi
        ? "परिवार यात्रा (6–7 सीटर गाड़ी) के लिए "
        : "for a 6–7 Seater family trip ";
    } else if (corridorFilter === "sedan_4") {
      tripIntent = isHi
        ? "4-सीटर सेडान यात्रा के लिए "
        : "for a 4-Seater Sedan trip ";
    }

    const message = isHi
      ? `नमस्ते ${driverName} जी, मुझे आपका नंबर hptaxihub.com से मिला। मुझे ${areaContext} से ${tripIntent}आपकी ${vehicleName} टैक्सी की जानकारी चाहिए। क्या आप उपलब्ध हैं?`
      : `Namaste ${driverName} ji, I found your contact on hptaxihub.com. I need your ${vehicleName} cab ${tripIntent}around ${areaContext}. Are you available?`;

    return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  const quickFilterChips: {
    key: QuickCorridorFilter;
    labelEn: string;
    labelHi: string;
  }[] = [
    { key: "all", labelEn: "All", labelHi: "सभी" },
    {
      key: "sedan_4",
      labelEn: "4-Seater Sedan",
      labelHi: "4-सीटर सेडान",
    },
    {
      key: "suv_7",
      labelEn: "6–7 Seater SUV/MUV",
      labelHi: "6–7 सीटर बड़ी गाड़ी",
    },
    {
      key: "hospital",
      labelEn: "🏥 PGI / AIIMS / Hospital",
      labelHi: "🏥 PGI / एम्स / अस्पताल",
    },
    {
      key: "airport",
      labelEn: "✈️ Airport / Train",
      labelHi: "✈️ एयरपोर्ट / रेलवे स्टेशन",
    },
  ];

  return (
    <main className="drivers-main">
      <PageBanner align="left">
        <div className="drivers-hero-header">
          <div>
            <span className="drivers-eyebrow">{t.driversPage.badge}</span>
            <h1 className="drivers-title">{t.driversPage.title}</h1>
            <p className="drivers-subtitle">{t.driversPage.subtitle}</p>
          </div>
          <Link href="/signup" className="drivers-register-toggle">
            <UserPlus size={17} />
            <span>{t.driversPage.registerToggleBtn}</span>
          </Link>
        </div>
      </PageBanner>

      <div className="container drivers-body-container">
        {/* Registration Form Card (toggled by CTA) */}
        {showRegister && (
          <section className="drivers-register-card">
            <div className="drivers-register-header">
              <h2>{t.driversPage.registerCardTitle}</h2>
              <p>{t.driversPage.registerCardDesc}</p>
            </div>

            {submitted ? (
              <div className="drivers-register-success">
                <CheckCircle2 size={24} />
                <p>{t.driversPage.submittedMsg}</p>
              </div>
            ) : (
              <form
                onSubmit={handleRegisterSubmit}
                className="drivers-register-form"
              >
                <div className="drivers-form-field">
                  <label>{t.driversPage.nameLabel}</label>
                  <input
                    type="text"
                    required
                    placeholder={t.driversPage.namePlaceholder}
                  />
                </div>
                <div className="drivers-form-field">
                  <label>{t.driversPage.phoneLabel}</label>
                  <input
                    type="tel"
                    required
                    placeholder={t.driversPage.phonePlaceholder}
                  />
                </div>
                <div className="drivers-form-field">
                  <label>{t.driversPage.townLabel}</label>
                  <input
                    type="text"
                    required
                    placeholder={t.driversPage.townPlaceholder}
                  />
                </div>
                <div className="drivers-form-field">
                  <label>{t.driversPage.districtLabel}</label>
                  <select required defaultValue="">
                    <option value="" disabled>
                      {t.driversPage.districtPlaceholder}
                    </option>
                    {HIMACHAL_DISTRICTS.map((dist) => (
                      <option key={dist.value} value={dist.value}>
                        {dist.label[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="drivers-form-field drivers-form-field-wide">
                  <label>{t.driversPage.vehicleLabel}</label>
                  <input
                    type="text"
                    required
                    placeholder={t.driversPage.vehiclePlaceholder}
                  />
                </div>
                <div className="drivers-form-actions">
                  <button type="submit" className="drivers-submit-btn">
                    <UserPlus size={17} />
                    <span>{t.driversPage.submitBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* Two-Filter Bar: Search Input (Left) + All 12 Himachal Districts Dropdown (Right) */}
        <section className="drivers-filter-bar" aria-label="Filter taxi drivers">
          <div className="drivers-filter-controls">
            {/* 1. Left Filter: Search by Name, Village, Town, or Vehicle + Live Location Suggestions */}
            <div className="drivers-search-wrap" ref={searchWrapRef}>
              <div className="drivers-search-control">
                <Search size={18} className="drivers-search-icon" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => {
                    if (search.trim().length > 0) {
                      setShowSuggestions(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" || e.key === "Enter") {
                      setShowSuggestions(false);
                    }
                  }}
                  placeholder={t.driversPage.filterPlaceholder}
                  aria-label={t.driversPage.searchLabel}
                  autoComplete="off"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setShowSuggestions(false);
                    }}
                    className="drivers-input-clear"
                    aria-label="Clear search text"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {showSuggestions &&
                search.trim().length > 0 &&
                matchingSuggestions.length > 0 && (
                  <div
                    className="drivers-suggestions-dropdown"
                    role="listbox"
                    aria-label="Location and driver suggestions"
                  >
                    {matchingSuggestions.slice(0, 7).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => handleSelectSuggestion(item)}
                        className="drivers-suggestion-btn"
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

            {/* 2. Right Filter: Himachal 12 Districts Dropdown */}
            <div className="drivers-district-control">
              <MapPin size={17} className="drivers-district-pin" />
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                aria-label={t.driversPage.districtFilterLabel}
              >
                <option value="">{t.driversPage.allDistrictsOption}</option>
                {HIMACHAL_DISTRICTS.map((dist) => (
                  <option key={dist.value} value={dist.value}>
                    {dist.label[lang]}
                  </option>
                ))}
              </select>
              <ChevronDown size={17} className="drivers-district-chevron" />
            </div>
          </div>

          {/* 1-Tap Quick Corridor & Vehicle Filter Chips */}
          <div
            className="drivers-quick-chips-row"
            role="group"
            aria-label={
              isHi
                ? "त्वरित गाड़ी व यात्रा फ़िल्टर"
                : "Quick cab & corridor filters"
            }
          >
            {quickFilterChips.map((chip) => {
              const isActive = corridorFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setCorridorFilter(chip.key)}
                  className={`drivers-corridor-chip ${
                    isActive ? "is-active" : ""
                  }`}
                >
                  {isHi ? chip.labelHi : chip.labelEn}
                </button>
              );
            })}
          </div>

          {/* Filter Meta Row: Result Count + Subtle Clear Filters Button */}
          <div className="drivers-filter-meta">
            <p className="drivers-result-count">
              {t.driversPage.showingCountPrefix}{" "}
              <strong>{filtered.length}</strong>{" "}
              {t.driversPage.showingCountSuffix}
              {selectedDistrict && (
                <span className="drivers-active-district-tag">
                  {activeDistrictLabel}
                </span>
              )}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="drivers-clear-filters-btn"
              >
                <RotateCcw size={14} />
                <span>{t.driversPage.clearFiltersBtn}</span>
              </button>
            )}
          </div>
        </section>

        {/* Empty State or Uniform Driver Cards Grid */}
        {filtered.length === 0 ? (
          <div className="drivers-empty-state">
            <div className="drivers-empty-icon">
              <MapPin size={26} />
            </div>
            <h2 className="drivers-empty-title">
              {t.driversPage.noResultsTitle}
            </h2>
            <p className="drivers-empty-desc">{t.driversPage.noResults}</p>
            <div className="drivers-empty-actions">
              <button
                type="button"
                onClick={handleResetFilters}
                className="drivers-reset-btn"
              >
                <RotateCcw size={15} />
                <span>{t.driversPage.clearSearch}</span>
              </button>

              <button
                type="button"
                onClick={() => setRequestCabOpen(true)}
                className="drivers-request-callback-btn"
              >
                <Send size={15} />
                <span>
                  {isHi
                    ? "अपने रूट की गाड़ी नहीं मिली? कॉलबैक मंगाएं"
                    : "Can't find a cab on your route? Request a Callback"}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="drivers-grid">
            {filtered.map((driver) => {
              const cleanVillageOrTown = driver.location[lang]
                .trim()
                .replace(/,+$/, "");
              const formattedLocation = `${cleanVillageOrTown}, ${driver.district[lang]}`;

              return (
                <article key={driver.id} className="drivers-booking-card">
                  {/* Card Header: Rounded Inset Photo + Verified & Live Availability Only (No Stars) */}
                  <div className="drivers-photo-frame-wrap">
                    <div className="drivers-photo-aspect">
                      <img
                        src={driver.photo}
                        alt={`${driver.name[lang]} — ${driver.vehicle[lang]} taxi in ${driver.district[lang]}`}
                        width={294}
                        height={170}
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="drivers-photo-scrim" />

                      {driver.verified && (
                        <span className="drivers-floating-verified">
                          <ShieldCheck size={13} />
                          <span>{t.topDrivers.verifiedBadge}</span>
                        </span>
                      )}

                      {driver.isFoundingDriver && (
                        <span className="drivers-floating-founding">
                          <Award size={12} />
                          <span>
                            {isHi ? "संस्थापक ड्राइवर" : "Founding Driver"}
                          </span>
                        </span>
                      )}

                      <span className="drivers-floating-avail">
                        <span className="drivers-avail-pulse" />
                        <span>{driver.availabilityText[lang]}</span>
                      </span>
                    </div>
                  </div>

                  {/* Mobile-Only (<= 640px) Compact Header: 84px Circular Photo + Full-Width Name & Badges */}
                  <div className="drivers-mobile-header">
                    <div className="drivers-mobile-avatar">
                      <img
                        src={driver.photo}
                        alt={`${driver.name[lang]} — ${driver.vehicle[lang]} taxi in ${driver.district[lang]}`}
                        width={84}
                        height={84}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>

                    <div className="drivers-mobile-identity">
                      <h2 className="drivers-mobile-name">
                        {driver.name[lang]}
                      </h2>

                      <div className="drivers-mobile-badges-inline">
                        {driver.verified && (
                          <span className="drivers-mobile-verified">
                            <ShieldCheck size={13} />
                            <span>{t.topDrivers.verifiedBadge}</span>
                          </span>
                        )}

                        {driver.isFoundingDriver && (
                          <span className="drivers-mobile-founding">
                            <Award size={12} />
                            <span>
                              {isHi ? "संस्थापक ड्राइवर" : "Founding Driver"}
                            </span>
                          </span>
                        )}
                      </div>

                      <span className="drivers-mobile-avail">
                        <span className="drivers-avail-pulse" />
                        <span>{driver.availabilityText[lang]}</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Body: Name + Standardized [Village / Town / Tehsil], [District] + 3 Single-Line Rows */}
                  <div className="drivers-booking-body">
                    <div className="drivers-name-block">
                      <h2 className="drivers-card-name">{driver.name[lang]}</h2>
                      <p className="drivers-card-loc" title={formattedLocation}>
                        <MapPin size={14} />
                        <span>{formattedLocation}</span>
                      </p>
                    </div>

                    {/* Mobile-Only (<= 640px) Highlighted Location Bar Directly Above Vehicle Row */}
                    <div
                      className="drivers-mobile-loc-bar"
                      title={formattedLocation}
                    >
                      <MapPin size={15} />
                      <span>{formattedLocation}</span>
                    </div>

                    {/* 3 Sleek Full-Width Single-Line Horizontal Rows */}
                    <div className="drivers-specs-list">
                      <div className="drivers-spec-line">
                        <span className="drivers-spec-key">
                          <Car size={15} />
                          <span>{t.topDrivers.vehicleLabel}</span>
                        </span>
                        <strong
                          className="drivers-spec-value"
                          title={driver.vehicle[lang]}
                        >
                          {driver.vehicle[lang]}
                        </strong>
                      </div>

                      <div className="drivers-spec-line">
                        <span className="drivers-spec-key">
                          <Users size={15} />
                          <span>{t.topDrivers.seatsLabel}</span>
                        </span>
                        <strong className="drivers-spec-value">
                          {driver.seats} {t.topDrivers.seaterSuffix}
                        </strong>
                      </div>

                      <div className="drivers-spec-line">
                        <span className="drivers-spec-key">
                          <Award size={15} />
                          <span>{t.topDrivers.expLabel}</span>
                        </span>
                        <strong className="drivers-spec-value">
                          {driver.experienceYears} {t.topDrivers.yearsFullSuffix}
                        </strong>
                      </div>
                    </div>

                    {/* Card Footer: 3 High-Craft Action Buttons Matching Homepage */}
                    <div className="drivers-card-actions">
                      <div className="drivers-primary-btns">
                        <a
                          href={`tel:${driver.phone}`}
                          className="drivers-btn-call"
                        >
                          <PhoneCall
                            size={15}
                            className="drivers-call-phone-icon"
                          />
                          <span>{t.topDrivers.callBtn}</span>
                        </a>
                        <a
                          href={buildDriverWhatsAppHref(driver)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="drivers-btn-whatsapp"
                        >
                          <MessageCircle size={15} />
                          <span>{t.topDrivers.whatsappBtn}</span>
                        </a>
                      </div>
                      <Link
                        href={`/drivers/${driver.id}`}
                        className="drivers-btn-details"
                      >
                        <span>{t.topDrivers.viewDetailsBtn}</span>
                        <ArrowRight size={15} className="drivers-details-arrow" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Subtle Request-a-Callback Strip Below Driver Results */}
        {filtered.length > 0 && (
          <div className="drivers-bottom-callback-strip">
            <p>
              {isHi
                ? "अपने गाँव, सुबह जल्दी एयरपोर्ट या अस्पताल रूट की गाड़ी नहीं मिल रही?"
                : "Can't find a cab on your exact route or early-morning timing?"}
            </p>
            <button
              type="button"
              onClick={() => setRequestCabOpen(true)}
              className="drivers-request-callback-btn"
            >
              <Send size={15} />
              <span>
                {isHi ? "कॉलबैक के लिए रिक्वेस्ट भेजें" : "Request a Callback"}
              </span>
            </button>
          </div>
        )}

        <RequestCabModal
          isOpen={requestCabOpen}
          onClose={() => setRequestCabOpen(false)}
          initialFrom={search.trim()}
        />
      </div>
    </main>
  );
}

function DriversLoadingFallback() {
  const { t } = useLanguage();
  return (
    <div className="container" style={{ padding: "64px 24px" }}>
      {t.driversPage.loading}
    </div>
  );
}

export default function DriversClient({ initialDrivers }: DriversClientProps) {
  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />
      <Suspense fallback={<DriversLoadingFallback />}>
        <DriversListContent initialDrivers={initialDrivers} />
      </Suspense>
      <Footer />
    </div>
  );
}
