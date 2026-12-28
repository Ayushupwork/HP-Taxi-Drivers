"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CalendarClock,
  Car,
  Clock,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  PhoneCall,
  RotateCcw,
  Search,
  Send,
  User,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import LocationAutocomplete from "@/components/LocationAutocomplete/LocationAutocomplete";
import RequestCabModal from "@/components/RequestCabModal";
import { TOP_DRIVERS } from "@/data/drivers";
import {
  supabase,
  isSupabaseConfigured,
  fetchUniqueDailyCabLocations,
  getLocalTodayIso,
  formatCabDate,
  formatCabTime,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./DailyCabs.css";

interface DriverCardMeta {
  driverId: string;
  avatarUrl: string | null;
}

interface PartialDriverLookupRow {
  id: string | number;
  user_id?: string | null;
  taxi_number?: string | null;
  profile_photo_url?: string | null;
  profile_photo?: string | null;
}

function normalizeTenDigitPhone(raw?: string | null): string {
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

function normalizePlateKey(raw?: string | null): string {
  return (raw || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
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
      width="28"
      height="14"
      viewBox="0 0 56 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="dc-mini-taxi-svg"
      aria-hidden="true"
    >
      {/* Roof Taxi Lamp */}
      <rect x="21" y="1.5" width="10" height="3.8" rx="1.4" fill="#0F172A" />
      <rect x="23" y="2.5" width="6" height="1.8" rx="0.6" fill="#FACC15" />
      {/* Car Body */}
      <path
        d="M5 17.5L8.5 10.5C10.2 7.2 13.2 5.2 18.2 5.2H34C39.2 5.2 42.6 7.4 45.5 11L51 13.2C53 14 54 15.4 54 17.5V20.2C54 21.1 53.2 21.8 52.2 21.8H5.5C4.5 21.8 3.8 21.1 3.8 20.1V18.8C3.8 18 4.3 17.6 5 17.5Z"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="1.6"
      />
      {/* Windows */}
      <path d="M12.5 11.5L15.8 7.6H25.5V12H11.8L12.5 11.5Z" fill="#0F172A" />
      <path
        d="M28 7.6H34.8C37.8 7.6 40.3 9 42.5 11.5L43 12H28V7.6Z"
        fill="#0F172A"
      />
      {/* Headlight & Taillight */}
      <rect x="50.8" y="15" width="2.8" height="2.4" rx="0.8" fill="#FFFFFF" />
      <rect x="4" y="14.8" width="2" height="2.8" rx="0.7" fill="#EF4444" />
      {/* Wheels */}
      <circle cx="14.5" cy="21.5" r="4.1" fill="#0F172A" />
      <circle cx="14.5" cy="21.5" r="1.8" fill="#F8FAFC" />
      <circle cx="42.5" cy="21.5" r="4.1" fill="#0F172A" />
      <circle cx="42.5" cy="21.5" r="1.8" fill="#F8FAFC" />
    </svg>
  );
}

const DAILY_CABS_INFO_SEEN_KEY = "daily_cabs_info_seen";

export default function DailyCabsPage() {
  const { lang, t } = useLanguage();
  const d = t.dailyCabsPage;
  const isHi = lang === "hi";

  const [cabs, setCabs] = useState<SupabaseDailyCabRow[]>([]);
  const [driverMetaMap, setDriverMetaMap] = useState<
    Record<string, DriverCardMeta>
  >({});
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>(
    {}
  );
  const [allCabLocations, setAllCabLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [explainerOpen, setExplainerOpen] = useState<boolean>(false);
  const [requestCabOpen, setRequestCabOpen] = useState<boolean>(false);

  const handleCloseExplainer = useCallback(() => {
    setExplainerOpen(false);
    try {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(DAILY_CABS_INFO_SEEN_KEY, "1");
      }
    } catch {
      // Ignore storage errors in restricted/private browser contexts
    }
  }, []);

  // Automatically open Hindi explainer popup after 2.5s once per session
  useEffect(() => {
    if (typeof window === "undefined") return;
    let alreadySeen = false;
    try {
      alreadySeen = Boolean(
        window.sessionStorage.getItem(DAILY_CABS_INFO_SEEN_KEY)
      );
    } catch {
      alreadySeen = false;
    }
    if (alreadySeen) return;

    const timerId = window.setTimeout(() => {
      setExplainerOpen(true);
    }, 2500);

    return () => window.clearTimeout(timerId);
  }, []);

  // Close explainer modal on Escape key
  useEffect(() => {
    if (!explainerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseExplainer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [explainerOpen, handleCloseExplainer]);

  // Live filter input state + applied search state
  const [fromInput, setFromInput] = useState<string>("");
  const [toInput, setToInput] = useState<string>("");
  const [dateInput, setDateInput] = useState<string>("");

  const [appliedFilters, setAppliedFilters] = useState({
    from: "",
    to: "",
    date: "",
  });

  const hydrateDriverPhotosAndProfiles = useCallback(
    async (cabRows: SupabaseDailyCabRow[]) => {
      if (cabRows.length === 0) {
        setDriverMetaMap({});
        return;
      }

      const byDriverId = new Map<string, PartialDriverLookupRow>();
      const byUserId = new Map<string, PartialDriverLookupRow>();
      const byPlate = new Map<string, PartialDriverLookupRow>();

      if (isSupabaseConfigured) {
        try {
          const explicitIds = Array.from(
            new Set(
              cabRows
                .map((c) =>
                  c.driver_id !== null && c.driver_id !== undefined
                    ? String(c.driver_id).trim()
                    : ""
                )
                .filter(Boolean)
            )
          );

          let driverRows: PartialDriverLookupRow[] = [];

          if (explicitIds.length > 0) {
            const { data } = await supabase
              .from("drivers")
              .select("*")
              .in("id", explicitIds);
            if (data) {
              driverRows = data as PartialDriverLookupRow[];
            }
          }

          // Fallback lookup by user_id if any cab row lacks a direct driver_id match
          const unmatchedUserIds = Array.from(
            new Set(
              cabRows
                .filter(
                  (c) =>
                    (!c.driver_id ||
                      !driverRows.some(
                        (dr) => String(dr.id) === String(c.driver_id)
                      )) &&
                    Boolean(c.user_id)
                )
                .map((c) => String(c.user_id))
            )
          );

          if (unmatchedUserIds.length > 0) {
            const { data: byUserData } = await supabase
              .from("drivers")
              .select("*")
              .in("user_id", unmatchedUserIds);
            if (byUserData) {
              driverRows = [
                ...driverRows,
                ...(byUserData as PartialDriverLookupRow[]),
              ];
            }
          }

          for (const row of driverRows) {
            const idStr = String(row.id);
            byDriverId.set(idStr, row);
            if (row.user_id) {
              byUserId.set(String(row.user_id), row);
            }
            const plateKey = normalizePlateKey(row.taxi_number);
            if (plateKey) {
              byPlate.set(plateKey, row);
            }
          }
        } catch {
          // Non-fatal: cab cards gracefully fall back to cab.driver_id and initials/icon avatar
        }
      }

      const nextMap: Record<string, DriverCardMeta> = {};

      for (const cab of cabRows) {
        const cabKey = String(cab.id);
        const rawDriverId =
          cab.driver_id !== null && cab.driver_id !== undefined
            ? String(cab.driver_id).trim()
            : "";
        const plateKey = normalizePlateKey(cab.taxi_number);

        const matchedRow =
          (rawDriverId ? byDriverId.get(rawDriverId) : undefined) ||
          (cab.user_id ? byUserId.get(String(cab.user_id)) : undefined) ||
          (plateKey ? byPlate.get(plateKey) : undefined);

        const staticFallback = rawDriverId
          ? TOP_DRIVERS.find((td) => String(td.id) === rawDriverId)
          : undefined;

        const resolvedId = matchedRow
          ? String(matchedRow.id)
          : rawDriverId || (staticFallback ? String(staticFallback.id) : "");

        const avatarUrl =
          (
            matchedRow?.profile_photo_url ||
            matchedRow?.profile_photo ||
            staticFallback?.photo ||
            ""
          ).trim() || null;

        nextMap[cabKey] = {
          driverId: resolvedId,
          avatarUrl,
        };
      }

      setDriverMetaMap(nextMap);
    },
    []
  );

  const loadOpenDailyCabs = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCabs([]);
      setDriverMetaMap({});
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const todayIso = getLocalTodayIso();
      let { data, error } = await supabase
        .from("daily_cabs")
        .select("*")
        .eq("status", "open")
        .gte("travel_date", todayIso)
        .order("travel_date", { ascending: true })
        .order("travel_time", { ascending: true });

      if (error && /travel_date|travel_time/i.test(error.message)) {
        const retry = await supabase
          .from("daily_cabs")
          .select("*")
          .eq("status", "open");
        data = retry.data;
        error = retry.error;
      }

      if (error || !data) {
        setCabs([]);
        setDriverMetaMap({});
        setLoading(false);
        return;
      }

      // Strictly keep only open upcoming cabs with at least 1 available seat
      const openUpcoming = (data as SupabaseDailyCabRow[]).filter((row) => {
        const total = Math.max(1, Number(row.total_seats) || 4);
        const booked = Math.max(0, Number(row.booked_seats) || 0);
        const dateOk = !row.travel_date || row.travel_date >= todayIso;
        return row.status === "open" && total - booked > 0 && dateOk;
      });

      setCabs(openUpcoming);
      await hydrateDriverPhotosAndProfiles(openUpcoming);
    } catch {
      setCabs([]);
      setDriverMetaMap({});
    } finally {
      setLoading(false);
    }
  }, [hydrateDriverPhotosAndProfiles]);

  useEffect(() => {
    void loadOpenDailyCabs();
    void fetchUniqueDailyCabLocations().then(setAllCabLocations);
  }, [loadOpenDailyCabs]);

  const dynamicAutocompleteLocations = useMemo(() => {
    const merged = [...allCabLocations];
    for (const cab of cabs) {
      if (cab.from_location) merged.push(cab.from_location);
      if (cab.to_location) merged.push(cab.to_location);
    }
    return merged;
  }, [allCabLocations, cabs]);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedFilters({
      from: fromInput.trim(),
      to: toInput.trim(),
      date: dateInput.trim(),
    });
  };

  const handleClearFilters = () => {
    setFromInput("");
    setToInput("");
    setDateInput("");
    setAppliedFilters({ from: "", to: "", date: "" });
  };

  // Real-time + Search button filtering (case-insensitive partial match on From / To + optional Date)
  const activeFrom = (fromInput.trim() || appliedFilters.from).toLowerCase();
  const activeTo = (toInput.trim() || appliedFilters.to).toLowerCase();
  const activeDate = dateInput.trim() || appliedFilters.date;
  const hasAnyFilter = Boolean(activeFrom || activeTo || activeDate);

  const filteredCabs = useMemo(() => {
    return cabs.filter((cab) => {
      const cabFrom = (cab.from_location || "").toLowerCase();
      const cabTo = (cab.to_location || "").toLowerCase();

      if (activeFrom && !cabFrom.includes(activeFrom)) {
        return false;
      }
      if (activeTo && !cabTo.includes(activeTo)) {
        return false;
      }
      if (activeDate && cab.travel_date !== activeDate) {
        return false;
      }
      return true;
    });
  }, [cabs, activeFrom, activeTo, activeDate]);

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      <main className="daily-cabs-main">
        <PageBanner
          badge={d.badge}
          badgeIcon={<CalendarClock size={14} />}
          title={d.title}
          subtitle={d.subtitle}
        >
          <div className="dc-explainer-trigger-wrap">
            <button
              type="button"
              onClick={() => setExplainerOpen(true)}
              className="dc-explainer-trigger-pill"
              lang="hi"
            >
              <span aria-hidden="true">❓</span>
              <span>डेली कैब्स क्या है?</span>
            </button>
          </div>
        </PageBanner>

        <section className="daily-cabs-body">
          <div className="container">
            {/* Top Search & Filter Card */}
            <div className="dc-filter-card">
              <form onSubmit={handleSearchSubmit} className="dc-filter-form">
                <div className="dc-filter-field">
                  <label htmlFor="dc-from">
                    <MapPin size={14} />
                    <span>{d.fromLabel}</span>
                  </label>
                  <LocationAutocomplete
                    id="dc-from"
                    value={fromInput}
                    onChange={setFromInput}
                    dynamicLocations={dynamicAutocompleteLocations}
                    placeholder={d.fromPlaceholder}
                  />
                </div>

                <div className="dc-filter-field">
                  <label htmlFor="dc-to">
                    <Navigation size={14} />
                    <span>{d.toLabel}</span>
                  </label>
                  <LocationAutocomplete
                    id="dc-to"
                    value={toInput}
                    onChange={setToInput}
                    dynamicLocations={dynamicAutocompleteLocations}
                    placeholder={d.toPlaceholder}
                  />
                </div>

                <div className="dc-filter-field">
                  <label htmlFor="dc-date">
                    <Calendar size={14} />
                    <span>{d.dateLabel}</span>
                  </label>
                  <input
                    id="dc-date"
                    type="date"
                    min={getLocalTodayIso()}
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                  />
                </div>

                <div className="dc-filter-actions">
                  <button type="submit" className="dc-search-btn">
                    <Search size={16} />
                    <span>{d.searchBtn}</span>
                  </button>

                  {hasAnyFilter && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="dc-clear-btn"
                    >
                      <X size={15} />
                      <span>{d.clearBtn}</span>
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Count & Driver Self-Listing Prompt Toolbar */}
            <div className="dc-toolbar">
              <p className="dc-count-text">
                {d.showingPrefix} <strong>{filteredCabs.length}</strong>{" "}
                {d.showingSuffix}
              </p>

              <Link
                href="/dashboard?tab=daily_cabs"
                className="dc-driver-list-pill"
              >
                <Car size={14} />
                <span>{d.driverListCabBtn}</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Loading / Empty / Live Cabs Grid */}
            {loading ? (
              <div className="dc-state-card">
                <Loader2 size={28} className="dc-spin" />
                <h2>{d.loadingMsg}</h2>
              </div>
            ) : filteredCabs.length === 0 ? (
              <div className="dc-state-card">
                <div className="dc-state-icon">
                  <CalendarClock size={26} />
                </div>
                <h2>{d.emptyTitle}</h2>
                <p>{d.emptyDesc}</p>

                <div className="dc-state-actions">
                  <button
                    type="button"
                    onClick={() => setRequestCabOpen(true)}
                    className="dc-btn-callback"
                  >
                    <Send size={15} />
                    <span>
                      {isHi
                        ? "अपने रूट की गाड़ी नहीं मिल रही? कॉलबैक मंगाएं"
                        : "Can't find a cab on your route? Request a Callback"}
                    </span>
                  </button>
                  {hasAnyFilter && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="dc-btn-outline"
                    >
                      <RotateCcw size={15} />
                      <span>{d.clearBtn}</span>
                    </button>
                  )}
                  <Link href="/drivers" className="dc-btn-navy">
                    <span>{d.browseAllDriversBtn}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div className="dc-driver-cta-inline">
                  <span>{d.driverPromptText}</span>
                  <Link href="/dashboard?tab=daily_cabs">
                    {d.driverListCabBtn} →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="dc-cards-grid">
                {filteredCabs.map((cab) => {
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
                  const driverMeta = driverMetaMap[cabKey];
                  const resolvedDriverId =
                    driverMeta?.driverId ||
                    (cab.driver_id !== null && cab.driver_id !== undefined
                      ? String(cab.driver_id).trim()
                      : "");
                  const profileHref = resolvedDriverId
                    ? `/drivers/${encodeURIComponent(resolvedDriverId)}`
                    : "/drivers";
                  const avatarUrl = driverMeta?.avatarUrl || null;
                  const avatarFailed = Boolean(failedAvatars[cabKey]);
                  const initials = getDriverInitials(driverDisplayName);

                  const vehicleLabel = (cab.vehicle_name || "Taxi").trim();
                  const waText = isHi
                    ? `नमस्ते ${driverDisplayName} जी, मैंने hptaxihub.com पर आपकी ${cab.from_location} से ${cab.to_location} (${formattedDate}, ${formattedTime}) की ${vehicleLabel} डेली कैब देखी। क्या सीट उपलब्ध है?`
                    : `Namaste ${driverDisplayName} ji, I saw your ${vehicleLabel} Daily Cab from ${cab.from_location} to ${cab.to_location} on ${formattedDate} at ${formattedTime} on hptaxihub.com. Are seats available?`;
                  const waHref = `https://wa.me/91${cleanWhatsapp}?text=${encodeURIComponent(
                    waText
                  )}`;

                  return (
                    <article key={cabKey} className="dc-cab-card">
                      <div className="dc-cab-card-accent" />

                      {/* 1. Animated Route Visualizer Header (Origin → Moving Taxi → Destination) */}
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

                      {/* 2. Permanent Fixed Row: Seats Empty Badge */}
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

                      {/* 3. Single-Line Date & Departure Time Strip */}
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

                      {/* 4. Uniform Vehicle & Driver Info Box */}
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
                            <span
                              className="dc-driver-avatar"
                              aria-hidden="true"
                            >
                              {avatarUrl && !avatarFailed ? (
                                <img
                                  src={avatarUrl}
                                  alt={`${driverDisplayName} — ${cab.vehicle_name || "Taxi"} in ${cab.from_location}`}
                                  width={32}
                                  height={32}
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
                                <span className="dc-driver-initials">
                                  {initials}
                                </span>
                              ) : (
                                <User size={14} />
                              )}
                            </span>

                            <span
                              className="dc-driver-name"
                              title={driverDisplayName}
                            >
                              <span className="dc-driver-name-text">
                                {d.driverLabel}:{" "}
                                <strong>{driverDisplayName}</strong>
                              </span>
                            </span>
                          </div>

                          <span className="dc-seats-breakdown">
                            {booked} {d.bookedLabel} / {total} {d.totalLabel}
                          </span>
                        </div>
                      </div>

                      {/* 5. Direct Negotiation Note (No Price Online) */}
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

                        <Link
                          href={profileHref}
                          className="dc-action-profile"
                        >
                          <UserCheck size={15} />
                          <span>{d.driverProfileBtn}</span>
                          <ArrowRight size={14} className="dc-profile-arrow" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Subtle Passenger Callback Lead Strip */}
            {!loading && filteredCabs.length > 0 && (
              <div className="dc-bottom-callback-strip">
                <div className="dc-callback-strip-copy">
                  <strong>
                    {isHi
                      ? "अपने रूट या तारीख की गाड़ी नहीं मिल रही?"
                      : "Can't find a cab on your route?"}
                  </strong>
                  <span>
                    {isHi
                      ? "अपना पिकअप, ड्रॉप और तारीख भेजें — उपलब्ध लोकल टैक्सी ड्राइवर सीधे आपको कॉल करेंगे।"
                      : "Share your pickup, drop & travel date — an available verified local driver will call you directly."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setRequestCabOpen(true)}
                  className="dc-btn-callback"
                >
                  <Send size={15} />
                  <span>
                    {isHi ? "कॉलबैक मंगाएं" : "Request a Callback"}
                  </span>
                </button>
              </div>
            )}

            {/* Bottom Driver Invitation Banner */}
            {filteredCabs.length > 0 && (
              <div className="dc-bottom-driver-strip">
                <p>
                  {isHi
                    ? "क्या आप टैक्सी ड्राइवर हैं और खाली वापसी या शेड्यूल्ड रूट पर जा रहे हैं?"
                    : d.driverPromptText}
                </p>
                <Link
                  href="/dashboard?tab=daily_cabs"
                  className="dc-btn-navy"
                >
                  <Car size={16} />
                  <span>{d.driverListCabBtn}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>

          <SectionRoadTaxi />
        </section>
      </main>

      {/* Hindi-Only Daily Cabs Explainer Popup Modal */}
      {explainerOpen && (
        <div
          className="dc-explainer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dc-explainer-heading"
          lang="hi"
          onClick={handleCloseExplainer}
        >
          <div
            className="dc-explainer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleCloseExplainer}
              className="dc-explainer-close"
              aria-label="पॉपअप बंद करें"
            >
              <span aria-hidden="true">×</span>
            </button>

            <div className="dc-explainer-header">
              <span className="dc-explainer-badge">🚕 आसान जानकारी</span>
              <h2 id="dc-explainer-heading">डेली कैब्स का क्या मतलब है?</h2>
              <p className="dc-explainer-intro">
                जब कोई टैक्सी किसी ट्रिप के बाद खाली वापस लौट रही हो या कहीं जा
                रही हो, तो उस गाड़ी की खाली सीटें यहाँ दिखाई जाती हैं।
              </p>
            </div>

            <div className="dc-explainer-boxes">
              <div className="dc-explainer-box is-driver">
                <h3>🚗 ड्राइवर का फायदा:</h3>
                <p>
                  कुल्लू, मनाली, दिल्ली, चंडीगढ़ या कहीं से भी सवारी छोड़कर वापस
                  अपने शहर जा रहे हों, तो अपनी गाड़ी को &apos;डेली कैब&apos; में
                  लिस्ट करें। इससे आपको रास्ते की सवारी मिलने के अच्छे चांसेस
                  रहते हैं — गाड़ी खाली नहीं जाएगी और वापसी में भी अतिरिक्त
                  कमाई हो सकती है।
                </p>
              </div>

              <div className="dc-explainer-box is-passenger">
                <h3>🧳 पैसेंजर का फायदा:</h3>
                <p>
                  आपको अपने शहर या रास्ते में बस के मुकाबले आरामदायक टैक्सी
                  गाड़ी मिल जाती है, जिससे आप आसानी और सुविधा के साथ अपनी मंज़िल
                  तक पहुँच सकते हैं।
                </p>
              </div>
            </div>

            <div className="dc-explainer-conclusion">
              <strong>
                डेली कैब्स का मतलब — ड्राइवर और पैसेंजर, दोनों का फायदा!
              </strong>
            </div>

            <button
              type="button"
              onClick={handleCloseExplainer}
              className="dc-explainer-cta"
            >
              ठीक है, मैं समझ गया — अब आगे बढ़ो →
            </button>
          </div>
        </div>
      )}

      {/* Passenger Quick Cab Lead Modal */}
      <RequestCabModal
        isOpen={requestCabOpen}
        onClose={() => setRequestCabOpen(false)}
        initialFrom={fromInput.trim() || appliedFilters.from}
        initialTo={toInput.trim() || appliedFilters.to}
        initialDate={dateInput || appliedFilters.date}
      />

      <Footer />
    </div>
  );
}
