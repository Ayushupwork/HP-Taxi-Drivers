"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Calendar,
  CalendarCheck2,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Images,
  LayoutList,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  XCircle,
  ZoomIn,
} from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  type SupabaseDriverRow,
} from "@/lib/supabase";
import { triggerNotificationEmail } from "@/lib/emailClient";
import "./Admin.css";

type AdminNavSection =
  | "today"
  | "pending"
  | "total"
  | "verified"
  | "rejected";

type AdminDriverRow = SupabaseDriverRow & {
  email?: string | null;
};

const SUPER_ADMIN_EMAIL = "ayushupwork09@gmail.com";

function isSuperAdminEmail(rawEmail?: string | null): boolean {
  return (rawEmail || "").trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

interface DriverPhotoItem {
  key: "profile" | "front" | "back" | "interior";
  label: string;
  shortLabel: string;
  url: string | null;
}

interface LightboxState {
  driverName: string;
  taxiNumber: string;
  photos: { label: string; url: string }[];
  index: number;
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

function normalizeAlnum(raw?: string | null): string {
  return (raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function isRegisteredToday(iso?: string | null): boolean {
  if (!iso) return false;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  return (
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate()
  );
}

function formatRegistrationDate(iso?: string | null): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(iso?: string | null): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function buildPhotoSlots(driver: AdminDriverRow): DriverPhotoItem[] {
  return [
    {
      key: "profile",
      label: "1. Driver Profile Photo",
      shortLabel: "Profile Photo",
      url: driver.profile_photo_url || null,
    },
    {
      key: "front",
      label: "2. Taxi Front (Yellow Plate)",
      shortLabel: "Front Plate",
      url: driver.front_photo_url || null,
    },
    {
      key: "back",
      label: "3. Taxi Back (Yellow Plate)",
      shortLabel: "Back Plate",
      url: driver.back_photo_url || null,
    },
    {
      key: "interior",
      label: "4. Cabin Interior",
      shortLabel: "Interior",
      url: driver.interior_photo_url || null,
    },
  ];
}

function buildOwnerWhatsAppUrl(driver: AdminDriverRow): string {
  const cleanPhone =
    normalizeTenDigitPhone(driver.whatsapp) ||
    normalizeTenDigitPhone(driver.phone);
  const name = (driver.full_name || "Driver").trim();
  const plate = (driver.taxi_number || "Taxi").trim().toUpperCase();
  const isVerified = Boolean(driver.is_verified);
  const isRejected = !isVerified && driver.status === "rejected";

  let message = "";

  if (isRejected) {
    message =
      `नमस्ते ${name} जी, मैं आयुष ठाकुर (Owner, HP Taxi Drivers — hptaxidriver.com) बोल रहा हूँ।\n\n` +
      `आपकी गाड़ी (${plate}) के रजिस्ट्रेशन में पीली कमर्शियल नंबर प्लेट फ़ोटो साफ़ दिखाई नहीं दे रही है। कृपया अपनी टैक्सी की आगे और पीछे की साफ़ पीली नंबर प्लेट फ़ोटो यहाँ भेजें या वेबसाइट पर दोबारा अपलोड करें ताकि हम आपकी प्रोफ़ाइल तुरंत लाइव कर सकें।\n\n` +
      `Hello ${name}, this is the Owner of HP Taxi Drivers (hptaxidriver.com). Please share/re-upload a clear yellow number-plate photo for vehicle ${plate} so we can approve your profile right away.`;
  } else if (!isVerified) {
    message =
      `नमस्ते ${name} जी, मैं आयुष ठाकुर (Owner, HP Taxi Drivers — hptaxidriver.com) बोल रहा हूँ।\n\n` +
      `हमें आपकी टैक्सी (${plate}) का रजिस्ट्रेशन प्राप्त हुआ है। सत्यापन (Verification) पूरा करने के लिए यदि पीली नंबर प्लेट की साफ़ फ़ोटो आवश्यक हो तो कृपया साझा करें।\n\n` +
      `Hello ${name}, this is the Owner of HP Taxi Drivers (hptaxidriver.com) regarding your pending driver registration for ${plate}.`;
  } else {
    message =
      `नमस्ते ${name} जी, मैं आयुष ठाकुर (Owner, HP Taxi Drivers — hptaxidriver.com) बोल रहा हूँ।\n\n` +
      `आपकी टैक्सी प्रोफ़ाइल (${plate}) hptaxidriver.com पर सत्यापित और लाइव है। किसी भी सहायता या अपडेट के लिए आप सीधे यहाँ संदेश भेज सकते हैं।\n\n` +
      `Hello ${name}, this is the Owner of HP Taxi Drivers (hptaxidriver.com) reaching out regarding your verified listing (${plate}).`;
  }

  return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export default function SuperAdminPage() {
  // Auth state
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authSubmitting, setAuthSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard data state
  const [drivers, setDrivers] = useState<AdminDriverRow[]>([]);
  const [loadingDrivers, setLoadingDrivers] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | number | null>(null);

  // Sidebar navigation, mobile drawer, search, detail drawer & lightbox
  const [activeNav, setActiveNav] = useState<AdminNavSection>("pending");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [drawerDriverId, setDrawerDriverId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  // Check current Supabase Auth session & enforce strict Super Admin email check
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthChecking(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const currentSession = data.session ?? null;
        if (
          currentSession &&
          !isSuperAdminEmail(currentSession.user?.email)
        ) {
          void supabase.auth.signOut();
          setSession(null);
          setAuthError("Access denied: Unauthorized admin account.");
        } else {
          setSession(currentSession);
        }
        setAuthChecking(false);
      })
      .catch(() => {
        if (mounted) {
          setAuthChecking(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      if (nextSession && !isSuperAdminEmail(nextSession.user?.email)) {
        void supabase.auth.signOut();
        setSession(null);
        setAuthError("Access denied: Unauthorized admin account.");
      } else {
        setSession(nextSession);
      }
      setAuthChecking(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadAllDrivers = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setLoadingDrivers(true);
    setFetchError(null);

    try {
      let { data, error } = await supabase
        .from("drivers")
        .select("*")
        .order("created_at", { ascending: false });

      if (error && /created_at/i.test(error.message)) {
        const retry = await supabase.from("drivers").select("*");
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        setFetchError(error.message);
        setLoadingDrivers(false);
        return;
      }

      setDrivers((data as AdminDriverRow[]) || []);
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Failed to load drivers."
      );
    } finally {
      setLoadingDrivers(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      void loadAllDrivers();
    } else {
      setDrivers([]);
    }
  }, [session, loadAllDrivers]);

  // Keyboard navigation for photo lightbox & detail drawer
  useEffect(() => {
    if (!lightbox && !drawerDriverId && !sidebarOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightbox) {
        if (e.key === "Escape") {
          setLightbox(null);
        } else if (e.key === "ArrowRight") {
          setLightbox((prev) =>
            prev
              ? { ...prev, index: (prev.index + 1) % prev.photos.length }
              : null
          );
        } else if (e.key === "ArrowLeft") {
          setLightbox((prev) =>
            prev
              ? {
                  ...prev,
                  index:
                    (prev.index - 1 + prev.photos.length) % prev.photos.length,
                }
              : null
          );
        }
        return;
      }

      if (e.key === "Escape") {
        if (drawerDriverId) {
          setDrawerDriverId(null);
        } else if (sidebarOpen) {
          setSidebarOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightbox, drawerDriverId, sidebarOpen]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError(null);

    if (!isSupabaseConfigured) {
      setAuthError(
        "Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setAuthError("Please enter both admin email and password.");
      return;
    }

    if (!isSuperAdminEmail(trimmedEmail)) {
      setAuthError("Access denied: Only the Super Admin email is authorized.");
      return;
    }

    setAuthSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setAuthError(error.message);
      } else {
        setPassword("");
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setActionBanner(null);
    setSidebarOpen(false);
    setDrawerDriverId(null);
    await supabase.auth.signOut();
    setSession(null);
  };

  const handleUpdateDriverStatus = async (
    driver: AdminDriverRow,
    nextVerified: boolean,
    nextStatus: "verified" | "rejected" | "pending_verification"
  ) => {
    if (updatingId !== null) return;
    setUpdatingId(driver.id);
    setActionBanner(null);

    try {
      const { data, error } = await supabase
        .from("drivers")
        .update({
          is_verified: nextVerified,
          status: nextStatus,
        })
        .eq("id", driver.id)
        .select();

      if (error) {
        setActionBanner({
          kind: "error",
          text: `Could not update ${driver.full_name} (${driver.taxi_number}): ${error.message}`,
        });
        setUpdatingId(null);
        return;
      }

      if (!data || data.length === 0) {
        setActionBanner({
          kind: "error",
          text: `Update returned 0 rows for ${driver.taxi_number}. Ensure authenticated admin SELECT/UPDATE RLS policies are enabled on public.drivers.`,
        });
        setUpdatingId(null);
        return;
      }

      const updatedRow = data[0] as AdminDriverRow;
      setDrivers((prev) =>
        prev.map((item) =>
          String(item.id) === String(driver.id) ? updatedRow : item
        )
      );

      // Fire status_update email stub when driver has an email address on record
      const targetEmail = (updatedRow.email || driver.email || "").trim();
      if (targetEmail) {
        void triggerNotificationEmail({
          type: "status_update",
          to: targetEmail,
          driverName: driver.full_name,
          taxiNumber: driver.taxi_number,
          status: nextStatus,
        });
      }

      setActionBanner({
        kind: "success",
        text: nextVerified
          ? `Approved! ${driver.full_name} (${driver.taxi_number}) is now LIVE on hptaxidriver.com.`
          : nextStatus === "rejected"
          ? `Marked ${driver.full_name} (${driver.taxi_number}) as Rejected and unpublished from live directory.`
          : `Moved ${driver.full_name} (${driver.taxi_number}) back to Pending Review.`,
      });
    } catch (err) {
      setActionBanner({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unexpected error while updating driver status.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  // Live badge & KPI counts
  const todayApplicationsCount = useMemo(
    () => drivers.filter((d) => isRegisteredToday(d.created_at)).length,
    [drivers]
  );

  const pendingReviewCount = useMemo(
    () =>
      drivers.filter(
        (d) =>
          d.status === "pending_verification" ||
          (!d.is_verified && d.status !== "rejected")
      ).length,
    [drivers]
  );

  const totalDriversCount = drivers.length;

  const totalVerifiedCount = useMemo(
    () => drivers.filter((d) => Boolean(d.is_verified)).length,
    [drivers]
  );

  const rejectedCount = useMemo(
    () => drivers.filter((d) => !d.is_verified && d.status === "rejected").length,
    [drivers]
  );

  // Selected driver inside Detail Drawer (for Directory view)
  const drawerDriver = useMemo(
    () =>
      drawerDriverId
        ? drivers.find((d) => String(d.id) === drawerDriverId) || null
        : null,
    [drivers, drawerDriverId]
  );

  // Filtered drivers by active sidebar nav + live search query
  const visibleDrivers = useMemo(() => {
    const rawQ = searchQuery.trim().toLowerCase();
    const alnumQ = normalizeAlnum(searchQuery);

    const sectionFiltered = drivers.filter((d) => {
      if (activeNav === "today") {
        return isRegisteredToday(d.created_at);
      }
      if (activeNav === "pending") {
        return (
          d.status === "pending_verification" ||
          (!d.is_verified && d.status !== "rejected")
        );
      }
      if (activeNav === "verified") {
        return Boolean(d.is_verified);
      }
      if (activeNav === "rejected") {
        return !d.is_verified && d.status === "rejected";
      }
      // "total" -> all rows combined (Pending + Verified + Rejected)
      return true;
    });

    if (!rawQ) return sectionFiltered;

    return sectionFiltered.filter((d) => {
      const fullName = (d.full_name || "").toLowerCase();
      const plateRaw = (d.taxi_number || "").toLowerCase();
      const plateAlnum = normalizeAlnum(d.taxi_number);
      const district = (d.district || "").toLowerCase();
      const location = (d.location || "").toLowerCase();
      const vehicle = (d.vehicle_name || "").toLowerCase();
      const phone = (d.phone || "").toLowerCase();
      const whatsapp = (d.whatsapp || "").toLowerCase();
      const driverEmail = (d.email || "").toLowerCase();

      return (
        fullName.includes(rawQ) ||
        plateRaw.includes(rawQ) ||
        (alnumQ.length > 0 && plateAlnum.includes(alnumQ)) ||
        district.includes(rawQ) ||
        location.includes(rawQ) ||
        vehicle.includes(rawQ) ||
        phone.includes(rawQ) ||
        whatsapp.includes(rawQ) ||
        driverEmail.includes(rawQ)
      );
    });
  }, [drivers, activeNav, searchQuery]);

  const openPhotoLightbox = (
    driver: AdminDriverRow,
    allSlots: DriverPhotoItem[],
    clickedKey: DriverPhotoItem["key"]
  ) => {
    const available = allSlots
      .filter((p): p is DriverPhotoItem & { url: string } => Boolean(p.url))
      .map((p) => ({ label: p.label, url: p.url }));

    if (available.length === 0) return;

    const clickedSlot = allSlots.find((p) => p.key === clickedKey);
    const startIdx = clickedSlot?.url
      ? Math.max(
          0,
          available.findIndex((a) => a.url === clickedSlot.url)
        )
      : 0;

    setLightbox({
      driverName: driver.full_name || "HP Taxi Driver",
      taxiNumber: (driver.taxi_number || "").toUpperCase(),
      photos: available,
      index: startIdx,
    });
  };

  const handleSelectNav = (next: AdminNavSection) => {
    setActiveNav(next);
    setSidebarOpen(false);
  };

  const sectionMeta: Record<
    AdminNavSection,
    { title: string; subtitle: string; emptyTitle: string; emptyDesc: string }
  > = {
    today: {
      title: "Today's Applications",
      subtitle:
        "आज कितने ड्राइवरों ने अप्लाई किया — New driver registrations submitted today",
      emptyTitle: "No New Applications Today Yet",
      emptyDesc:
        "Any driver registering today on hptaxidriver.com/register will appear here immediately.",
    },
    pending: {
      title: "Pending Applications",
      subtitle:
        "Review yellow-plate verification photos and approve verified commercial drivers",
      emptyTitle: "All Caught Up — 0 Pending Applications",
      emptyDesc:
        "Every newly registered driver application has been reviewed.",
    },
    total: {
      title: "Total Taxi Drivers",
      subtitle:
        "Complete master directory across Pending, Verified, and Rejected applications",
      emptyTitle: "No Drivers Recorded Yet",
      emptyDesc:
        "Drivers submitted via /register will populate this master directory.",
    },
    verified: {
      title: "All Verified Drivers",
      subtitle:
        "Approved yellow-plate taxi drivers currently live on hptaxidriver.com",
      emptyTitle: "No Verified Drivers Live Yet",
      emptyDesc:
        "Approve pending applications to publish drivers to the public directory.",
    },
    rejected: {
      title: "Rejected Applications",
      subtitle:
        "Unpublished or rejected profiles awaiting clearer yellow-plate verification photos",
      emptyTitle: "No Rejected Applications",
      emptyDesc: "There are currently no rejected driver applications.",
    },
  };

  const isReviewCardsView =
    activeNav === "today" ||
    activeNav === "pending" ||
    activeNav === "rejected";

  const renderStatusBadge = (driver: AdminDriverRow) => {
    const isVerified = Boolean(driver.is_verified);
    const isRejected = !isVerified && driver.status === "rejected";

    if (isVerified) {
      return (
        <span className="admin-status-pill is-verified">
          <CheckCircle2 size={13} />
          <span>Verified • Live</span>
        </span>
      );
    }
    if (isRejected) {
      return (
        <span className="admin-status-pill is-rejected">
          <ShieldAlert size={13} />
          <span>Rejected</span>
        </span>
      );
    }
    return (
      <span className="admin-status-pill is-pending">
        <Clock size={13} />
        <span>Pending Review</span>
      </span>
    );
  };

  const renderFullReviewCard = (driver: AdminDriverRow) => {
    const isVerified = Boolean(driver.is_verified);
    const isRejected = !isVerified && driver.status === "rejected";
    const isRowBusy =
      updatingId !== null && String(updatingId) === String(driver.id);

    const cleanPhone = normalizeTenDigitPhone(driver.phone);
    const cleanWhatsapp =
      normalizeTenDigitPhone(driver.whatsapp) || cleanPhone;
    const plateUpper = (driver.taxi_number || "—").toUpperCase();
    const driverEmail = driver.email?.trim() || "";
    const photoSlots = buildPhotoSlots(driver);

    return (
      <article
        key={String(driver.id)}
        className={`admin-driver-card ${
          isVerified
            ? "is-verified"
            : isRejected
            ? "is-rejected"
            : "is-pending"
        }`}
      >
        {/* Top Row: Identity + Yellow Plate + Status */}
        <div className="admin-card-top">
          <div className="admin-driver-identity">
            <button
              type="button"
              onClick={() => openPhotoLightbox(driver, photoSlots, "profile")}
              className="admin-driver-avatar"
              title="Inspect profile photo"
            >
              {driver.profile_photo_url ? (
                <img src={driver.profile_photo_url} alt={driver.full_name} />
              ) : (
                <span>
                  {(driver.full_name || "D").charAt(0).toUpperCase()}
                </span>
              )}
            </button>

            <div className="admin-driver-title-wrap">
              <div className="admin-name-plate-row">
                <h2 className="admin-driver-name">
                  {driver.full_name || "Unnamed Driver"}
                </h2>

                <span
                  className="admin-yellow-plate"
                  title="Commercial Taxi Registration Number"
                >
                  <span className="admin-plate-ind">IND</span>
                  <strong>{plateUpper}</strong>
                </span>

                {isRegisteredToday(driver.created_at) && (
                  <span className="admin-today-tag">Today</span>
                )}
              </div>

              <p className="admin-driver-subline">
                <MapPin size={13} />
                <span>
                  {driver.location || "—"}, {driver.district || "—"}
                </span>
                <span className="admin-subline-dot">•</span>
                <span>{formatRegistrationDate(driver.created_at)}</span>
              </p>
            </div>
          </div>

          <div className="admin-status-wrap">{renderStatusBadge(driver)}</div>
        </div>

        {/* Full Biodata Grid */}
        <div className="admin-biodata-grid">
          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <Car size={13} />
              <span>Vehicle &amp; Capacity</span>
            </span>
            <strong className="admin-bio-val">
              {driver.vehicle_name || "—"} • {driver.capacity || "—"}
            </strong>
          </div>

          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <Award size={13} />
              <span>Hill Experience</span>
            </span>
            <strong className="admin-bio-val">
              {driver.experience_years ?? 0} Years
            </strong>
          </div>

          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <Users size={13} />
              <span>Taxi Union</span>
            </span>
            <strong className="admin-bio-val">
              {driver.union_name?.trim() || "Independent / None"}
            </strong>
          </div>

          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <MapPin size={13} />
              <span>Location &amp; District</span>
            </span>
            <strong className="admin-bio-val">
              {driver.location || "—"}, {driver.district || "—"}
            </strong>
          </div>

          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <PhoneCall size={13} />
              <span>Phone Number</span>
            </span>
            {cleanPhone ? (
              <a
                href={`tel:+91${cleanPhone}`}
                className="admin-bio-val admin-bio-link"
              >
                +91-{cleanPhone}
              </a>
            ) : (
              <strong className="admin-bio-val">—</strong>
            )}
          </div>

          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <MessageCircle size={13} />
              <span>WhatsApp Number</span>
            </span>
            <strong className="admin-bio-val">
              {cleanWhatsapp ? `+91-${cleanWhatsapp}` : "—"}
            </strong>
          </div>

          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <Mail size={13} />
              <span>Email</span>
            </span>
            {driverEmail ? (
              <a
                href={`mailto:${driverEmail}`}
                className="admin-bio-val admin-bio-link"
              >
                {driverEmail}
              </a>
            ) : (
              <strong className="admin-bio-val is-muted">N/A</strong>
            )}
          </div>

          <div className="admin-bio-item">
            <span className="admin-bio-label">
              <ShieldCheck size={13} />
              <span>Legal Declaration</span>
            </span>
            <strong className="admin-bio-val">
              {driver.declaration_accepted ? "Accepted ✓" : "Not Recorded"}
            </strong>
          </div>
        </div>

        {/* All 4 Clickable Verification Photos Side-by-Side */}
        <div className="admin-photos-section">
          <div className="admin-photos-head">
            <span>
              4 Verification Photos — Click any photo to open full-screen
              yellow-plate inspector
            </span>
          </div>

          <div className="admin-photos-strip">
            {photoSlots.map((slot) =>
              slot.url ? (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() =>
                    openPhotoLightbox(driver, photoSlots, slot.key)
                  }
                  className="admin-photo-tile"
                >
                  <div className="admin-photo-img-box">
                    <img
                      src={slot.url}
                      alt={`${driver.full_name} - ${slot.shortLabel}`}
                      loading="lazy"
                    />
                    <span className="admin-photo-zoom-pill">
                      <ZoomIn size={12} />
                      <span>Inspect</span>
                    </span>
                  </div>
                  <span className="admin-photo-caption">{slot.shortLabel}</span>
                </button>
              ) : (
                <div key={slot.key} className="admin-photo-tile is-missing">
                  <div className="admin-photo-img-box is-missing">
                    <span>No Photo</span>
                  </div>
                  <span className="admin-photo-caption">{slot.shortLabel}</span>
                </div>
              )
            )}
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="admin-card-actions">
          {!isVerified && (
            <button
              type="button"
              disabled={isRowBusy}
              onClick={() =>
                void handleUpdateDriverStatus(driver, true, "verified")
              }
              className="admin-action-btn is-approve"
            >
              {isRowBusy ? (
                <Loader2 size={15} className="admin-spin" />
              ) : (
                <CheckCircle2 size={15} />
              )}
              <span>Approve / Go Live</span>
            </button>
          )}

          {!isRejected ? (
            <button
              type="button"
              disabled={isRowBusy}
              onClick={() =>
                void handleUpdateDriverStatus(driver, false, "rejected")
              }
              className="admin-action-btn is-reject"
            >
              {isRowBusy ? (
                <Loader2 size={15} className="admin-spin" />
              ) : (
                <XCircle size={15} />
              )}
              <span>{isVerified ? "Unpublish / Reject" : "Reject"}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isRowBusy}
              onClick={() =>
                void handleUpdateDriverStatus(
                  driver,
                  false,
                  "pending_verification"
                )
              }
              className="admin-action-btn is-restore-pending"
            >
              {isRowBusy ? (
                <Loader2 size={15} className="admin-spin" />
              ) : (
                <Clock size={15} />
              )}
              <span>Move to Pending</span>
            </button>
          )}

          {cleanPhone && (
            <a
              href={`tel:+91${cleanPhone}`}
              className="admin-action-btn is-call"
            >
              <PhoneCall size={15} />
              <span>Direct Call</span>
            </a>
          )}

          {cleanWhatsapp && (
            <a
              href={buildOwnerWhatsAppUrl(driver)}
              target="_blank"
              rel="noopener noreferrer"
              className="admin-action-btn is-whatsapp"
            >
              <MessageCircle size={15} />
              <span>WhatsApp Owner Message</span>
            </a>
          )}

          {isVerified && (
            <Link
              href={`/drivers/${driver.id}`}
              target="_blank"
              className="admin-action-btn is-view-live"
            >
              <ExternalLink size={14} />
              <span>Live Profile</span>
            </Link>
          )}
        </div>
      </article>
    );
  };

  /* =========================================================
     LOADING SESSION STATE
     ========================================================= */
  if (authChecking) {
    return (
      <div className="admin-shell admin-auth-shell">
        <div className="admin-loading-box">
          <Loader2 size={26} className="admin-spin" />
          <span>Checking Super Admin session...</span>
        </div>
      </div>
    );
  }

  /* =========================================================
     1. SECURE SUPABASE AUTH LOGIN GATE (UNAUTHENTICATED)
     ========================================================= */
  if (!session) {
    return (
      <div className="admin-shell admin-auth-shell">
        <div className="admin-login-card">
          <div className="admin-login-top-accent" />

          <div className="admin-login-brand-row">
            <div className="admin-login-logo">
              <img src="/images/logo.webp" alt="HP Taxi Drivers" />
            </div>
            <div>
              <span className="admin-eyebrow-pill">
                <Lock size={12} />
                <span>Super Admin Portal</span>
              </span>
              <h1 className="admin-login-title">HP Taxi Drivers</h1>
            </div>
          </div>

          <p className="admin-login-sub">
            Sign in with your authorized Super Admin account to inspect
            yellow-plate applications, approve drivers, or message owners on
            WhatsApp.
          </p>

          {!isSupabaseConfigured && (
            <div className="admin-alert admin-alert-error" role="alert">
              <AlertTriangle size={16} />
              <span>
                Supabase environment variables (
                <code>NEXT_PUBLIC_SUPABASE_URL</code> &amp;{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) are not configured.
              </span>
            </div>
          )}

          {authError && (
            <div className="admin-alert admin-alert-error" role="alert">
              <AlertTriangle size={16} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="admin-login-field">
              <label htmlFor="admin-email">Super Admin Email</label>
              <div className="admin-input-wrap">
                <Mail size={16} className="admin-input-icon" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={SUPER_ADMIN_EMAIL}
                />
              </div>
            </div>

            <div className="admin-login-field">
              <label htmlFor="admin-password">Password</label>
              <div className="admin-input-wrap">
                <Lock size={16} className="admin-input-icon" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="admin-pwd-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="admin-login-submit"
            >
              {authSubmitting ? (
                <>
                  <Loader2 size={16} className="admin-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={17} />
                  <span>Sign In to Admin Dashboard</span>
                </>
              )}
            </button>
          </form>

          <div className="admin-login-footer">
            <Link href="/" className="admin-back-site-link">
              <ArrowLeft size={14} />
              <span>Back to hptaxidriver.com</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     2. TWO-COLUMN SAAS SUPER ADMIN LAYOUT (SIDEBAR + WORKSPACE)
     ========================================================= */
  const currentMeta = sectionMeta[activeNav];

  return (
    <div className="admin-saas-layout">
      {/* Mobile Sidebar Backdrop Scrim */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* =====================================================
          FIXED LEFT SIDEBAR (~264px Desktop, Off-Canvas Mobile)
         ===================================================== */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}
        aria-label="Super Admin Navigation"
      >
        <div className="admin-sidebar-top-accent" />

        {/* Sidebar Brand Header */}
        <div className="admin-sidebar-brand">
          <Link href="/" className="admin-sidebar-logo-link" title="Open Live Website">
            <div className="admin-sidebar-logo">
              <img src="/images/logo.webp" alt="HP Taxi Drivers" />
            </div>
            <div className="admin-sidebar-brand-copy">
              <strong>HP Taxi Drivers</strong>
              <span>hptaxidriver.com ↗</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="admin-sidebar-close-btn"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-sidebar-section-lbl">DRIVER MANAGEMENT</div>

        {/* Left Sidebar Navigation Items with Live Badge Counts */}
        <nav className="admin-sidebar-nav">
          <button
            type="button"
            onClick={() => handleSelectNav("today")}
            className={`admin-nav-item ${
              activeNav === "today" ? "is-active" : ""
            }`}
          >
            <span className="admin-nav-icon">
              <CalendarCheck2 size={17} />
            </span>
            <span className="admin-nav-text">
              <strong>Today&apos;s Applications</strong>
              <small>आज के नए आवेदन</small>
            </span>
            <span className="admin-nav-badge is-today">
              {todayApplicationsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav("pending")}
            className={`admin-nav-item ${
              activeNav === "pending" ? "is-active" : ""
            }`}
          >
            <span className="admin-nav-icon">
              <Clock size={17} />
            </span>
            <span className="admin-nav-text">
              <strong>Pending Applications</strong>
              <small>Awaiting verification</small>
            </span>
            <span className="admin-nav-badge is-pending">
              {pendingReviewCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav("total")}
            className={`admin-nav-item ${
              activeNav === "total" ? "is-active" : ""
            }`}
          >
            <span className="admin-nav-icon">
              <LayoutList size={17} />
            </span>
            <span className="admin-nav-text">
              <strong>Total Taxi Drivers</strong>
              <small>All records combined</small>
            </span>
            <span className="admin-nav-badge is-neutral">
              {totalDriversCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav("verified")}
            className={`admin-nav-item ${
              activeNav === "verified" ? "is-active" : ""
            }`}
          >
            <span className="admin-nav-icon">
              <ShieldCheck size={17} />
            </span>
            <span className="admin-nav-text">
              <strong>All Verified Drivers</strong>
              <small>Live on website</small>
            </span>
            <span className="admin-nav-badge is-verified">
              {totalVerifiedCount}
            </span>
          </button>

          {(rejectedCount > 0 || activeNav === "rejected") && (
            <button
              type="button"
              onClick={() => handleSelectNav("rejected")}
              className={`admin-nav-item ${
                activeNav === "rejected" ? "is-active" : ""
              }`}
            >
              <span className="admin-nav-icon">
                <ShieldAlert size={17} />
              </span>
              <span className="admin-nav-text">
                <strong>Rejected Applications</strong>
                <small>Needs plate re-upload</small>
              </span>
              <span className="admin-nav-badge is-rejected">
                {rejectedCount}
              </span>
            </button>
          )}
        </nav>

        {/* Bottom Logged-In Admin Badge & Sign Out */}
        <div className="admin-sidebar-footer">
          <div className="admin-user-card">
            <div className="admin-user-avatar">A</div>
            <div className="admin-user-meta">
              <strong title={session.user.email || SUPER_ADMIN_EMAIL}>
                {session.user.email || SUPER_ADMIN_EMAIL}
              </strong>
              <span>
                <Sparkles size={11} />
                Super Admin
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="admin-sidebar-signout"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* =====================================================
          RIGHT SCROLLABLE WORKSPACE
         ===================================================== */}
      <div className="admin-workspace">
        {/* Top Workspace Header: Title + Live Search + Refresh + Sign Out */}
        <header className="admin-workspace-header">
          <div className="admin-header-left">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="admin-mobile-menu-btn"
              aria-label="Open admin menu"
            >
              <Menu size={20} />
              {pendingReviewCount > 0 && (
                <span className="admin-mobile-menu-dot" />
              )}
            </button>

            <div className="admin-page-heading">
              <h1>{currentMeta.title}</h1>
              <p>{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="admin-header-right">
            <div className="admin-header-search">
              <Search size={16} className="admin-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, plate (HP01...), district, phone..."
                aria-label="Search drivers"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="admin-search-clear"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => void loadAllDrivers()}
              disabled={loadingDrivers}
              className="admin-header-btn is-refresh"
              title="Refresh drivers from Supabase"
            >
              <RefreshCw
                size={15}
                className={loadingDrivers ? "admin-spin" : ""}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="admin-header-btn is-signout"
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="admin-workspace-body">
          {/* Top Compact 4-Card KPI Summary Bar */}
          <section className="admin-kpi-grid" aria-label="KPI summary">
            <button
              type="button"
              onClick={() => setActiveNav("today")}
              className={`admin-kpi-card ${
                activeNav === "today" ? "is-selected is-today" : ""
              }`}
            >
              <div className="admin-kpi-icon is-today">
                <CalendarCheck2 size={18} />
              </div>
              <div className="admin-kpi-copy">
                <span>Applied Today</span>
                <strong>{todayApplicationsCount}</strong>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav("pending")}
              className={`admin-kpi-card ${
                activeNav === "pending" ? "is-selected is-pending" : ""
              }`}
            >
              <div className="admin-kpi-icon is-pending">
                <Clock size={18} />
              </div>
              <div className="admin-kpi-copy">
                <span>Pending Review</span>
                <strong>{pendingReviewCount}</strong>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav("total")}
              className={`admin-kpi-card ${
                activeNav === "total" ? "is-selected is-total" : ""
              }`}
            >
              <div className="admin-kpi-icon is-total">
                <Users size={18} />
              </div>
              <div className="admin-kpi-copy">
                <span>Total Listed Drivers</span>
                <strong>{totalDriversCount}</strong>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveNav("verified")}
              className={`admin-kpi-card ${
                activeNav === "verified" ? "is-selected is-verified" : ""
              }`}
            >
              <div className="admin-kpi-icon is-verified">
                <ShieldCheck size={18} />
              </div>
              <div className="admin-kpi-copy">
                <span>Verified Live</span>
                <strong>{totalVerifiedCount}</strong>
              </div>
            </button>
          </section>

          {/* Status Feedback & Error Banners */}
          {actionBanner && (
            <div
              className={`admin-alert ${
                actionBanner.kind === "success"
                  ? "admin-alert-success"
                  : "admin-alert-error"
              }`}
              role="status"
            >
              {actionBanner.kind === "success" ? (
                <CheckCircle2 size={17} />
              ) : (
                <AlertTriangle size={17} />
              )}
              <span>{actionBanner.text}</span>
              <button
                type="button"
                onClick={() => setActionBanner(null)}
                className="admin-alert-close"
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {fetchError && (
            <div className="admin-alert admin-alert-error" role="alert">
              <AlertTriangle size={17} />
              <span>
                Failed to fetch drivers: <strong>{fetchError}</strong>
              </span>
            </div>
          )}

          {/* Section Count Toolbar */}
          <div className="admin-list-toolbar">
            <p className="admin-list-count">
              Showing <strong>{visibleDrivers.length}</strong>{" "}
              {visibleDrivers.length === 1 ? "driver" : "drivers"} in{" "}
              <span>{currentMeta.title}</span>
              {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ""}
            </p>

            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="admin-clear-filter-link"
              >
                Clear search
              </button>
            )}
          </div>

          {/* Empty / Loading / Active View Content */}
          {loadingDrivers && drivers.length === 0 ? (
            <div className="admin-empty-card">
              <Loader2 size={28} className="admin-spin" />
              <h2>Loading Drivers from Supabase...</h2>
              <p>Syncing latest applications and verified taxi profiles.</p>
            </div>
          ) : visibleDrivers.length === 0 ? (
            <div className="admin-empty-card">
              <div className="admin-empty-icon">
                {activeNav === "pending" || activeNav === "today" ? (
                  <CheckCircle2 size={26} />
                ) : (
                  <Car size={26} />
                )}
              </div>
              <h2>
                {searchQuery.trim()
                  ? "No Drivers Match Your Search"
                  : currentMeta.emptyTitle}
              </h2>
              <p>
                {searchQuery.trim()
                  ? "Try clearing the search bar or selecting another section in the left sidebar."
                  : currentMeta.emptyDesc}
              </p>
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="admin-empty-reset-btn"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : isReviewCardsView ? (
            /* ===================================================
               VIEW MODE A: FULL STACKED REVIEW CARDS
               (Today's Applications / Pending / Rejected)
               =================================================== */
            <div className="admin-cards-stack">
              {visibleDrivers.map((driver) => renderFullReviewCard(driver))}
            </div>
          ) : (
            /* ===================================================
               VIEW MODE B: SCANNABLE DIRECTORY TABLE + MOBILE LIST
               (Total Taxi Drivers / All Verified Drivers)
               =================================================== */
            <div className="admin-directory-card">
              <div className="admin-table-wrap">
                <table className="admin-directory-table">
                  <thead>
                    <tr>
                      <th>Driver</th>
                      <th>Yellow Plate</th>
                      <th>District &amp; Vehicle</th>
                      <th>Contact (Phone / WA / Email)</th>
                      <th>Status</th>
                      <th className="is-right">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleDrivers.map((driver) => {
                      const cleanPhone = normalizeTenDigitPhone(driver.phone);
                      const cleanWhatsapp =
                        normalizeTenDigitPhone(driver.whatsapp) || cleanPhone;
                      const plateUpper = (
                        driver.taxi_number || "—"
                      ).toUpperCase();
                      const photoSlots = buildPhotoSlots(driver);
                      const driverEmail = driver.email?.trim() || "";

                      return (
                        <tr key={String(driver.id)}>
                          {/* 1. Driver Photo & Name */}
                          <td>
                            <div className="admin-dir-driver-cell">
                              <button
                                type="button"
                                onClick={() =>
                                  openPhotoLightbox(
                                    driver,
                                    photoSlots,
                                    "profile"
                                  )
                                }
                                className="admin-dir-avatar"
                                title="Zoom profile photo"
                              >
                                {driver.profile_photo_url ? (
                                  <img
                                    src={driver.profile_photo_url}
                                    alt={driver.full_name}
                                  />
                                ) : (
                                  <span>
                                    {(driver.full_name || "D")
                                      .charAt(0)
                                      .toUpperCase()}
                                  </span>
                                )}
                              </button>
                              <div className="admin-dir-name-meta">
                                <strong>
                                  {driver.full_name || "Unnamed Driver"}
                                </strong>
                                <span>
                                  Joined {formatShortDate(driver.created_at)}
                                  {driverEmail ? ` • ${driverEmail}` : ""}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 2. Yellow Plate */}
                          <td>
                            <span className="admin-yellow-plate is-compact">
                              <span className="admin-plate-ind">IND</span>
                              <strong>{plateUpper}</strong>
                            </span>
                          </td>

                          {/* 3. District & Vehicle */}
                          <td>
                            <div className="admin-dir-stack-cell">
                              <strong>
                                {driver.location || "—"},{" "}
                                {driver.district || "—"}
                              </strong>
                              <span>
                                {driver.vehicle_name || "—"} •{" "}
                                {driver.capacity || "—"} •{" "}
                                {driver.experience_years ?? 0} yrs
                              </span>
                            </div>
                          </td>

                          {/* 4. Phone, WhatsApp & Email */}
                          <td>
                            <div className="admin-dir-stack-cell">
                              {cleanPhone ? (
                                <a
                                  href={`tel:+91${cleanPhone}`}
                                  className="admin-bio-link"
                                >
                                  <strong>+91-{cleanPhone}</strong>
                                </a>
                              ) : (
                                <strong>—</strong>
                              )}
                              <span>
                                WA:{" "}
                                {cleanWhatsapp ? `+91-${cleanWhatsapp}` : "—"}
                              </span>
                              <span>
                                Email: {driverEmail || "N/A"}
                              </span>
                            </div>
                          </td>

                          {/* 5. Status Badge */}
                          <td>{renderStatusBadge(driver)}</td>

                          {/* 6. Quick Actions */}
                          <td className="is-right">
                            <div className="admin-dir-actions">
                              {cleanPhone && (
                                <a
                                  href={`tel:+91${cleanPhone}`}
                                  className="admin-quick-btn is-call"
                                  title={`Call +91-${cleanPhone}`}
                                >
                                  <PhoneCall size={14} />
                                  <span>Call</span>
                                </a>
                              )}

                              {cleanWhatsapp && (
                                <a
                                  href={buildOwnerWhatsAppUrl(driver)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-quick-btn is-whatsapp"
                                  title="Send Owner WhatsApp Message"
                                >
                                  <MessageCircle size={14} />
                                  <span>WhatsApp</span>
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  setDrawerDriverId(String(driver.id))
                                }
                                className="admin-quick-btn is-details"
                              >
                                <Images size={14} />
                                <span>Details / Photos</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Responsive Directory Cards (<= 920px) */}
              <div className="admin-mobile-dir-list">
                {visibleDrivers.map((driver) => {
                  const cleanPhone = normalizeTenDigitPhone(driver.phone);
                  const cleanWhatsapp =
                    normalizeTenDigitPhone(driver.whatsapp) || cleanPhone;
                  const plateUpper = (driver.taxi_number || "—").toUpperCase();
                  const photoSlots = buildPhotoSlots(driver);

                  return (
                    <article
                      key={String(driver.id)}
                      className="admin-mobile-dir-card"
                    >
                      <div className="admin-mobile-dir-top">
                        <div className="admin-dir-driver-cell">
                          <button
                            type="button"
                            onClick={() =>
                              openPhotoLightbox(driver, photoSlots, "profile")
                            }
                            className="admin-dir-avatar"
                          >
                            {driver.profile_photo_url ? (
                              <img
                                src={driver.profile_photo_url}
                                alt={driver.full_name}
                              />
                            ) : (
                              <span>
                                {(driver.full_name || "D")
                                  .charAt(0)
                                  .toUpperCase()}
                              </span>
                            )}
                          </button>
                          <div className="admin-dir-name-meta">
                            <strong>
                              {driver.full_name || "Unnamed Driver"}
                            </strong>
                            <span>
                              {driver.location || "—"}, {driver.district || "—"}
                            </span>
                          </div>
                        </div>

                        {renderStatusBadge(driver)}
                      </div>

                      <div className="admin-mobile-dir-mid">
                        <span className="admin-yellow-plate is-compact">
                          <span className="admin-plate-ind">IND</span>
                          <strong>{plateUpper}</strong>
                        </span>
                        <span className="admin-mobile-dir-veh">
                          {driver.vehicle_name || "—"} •{" "}
                          {driver.capacity || "—"}
                        </span>
                      </div>

                      <div className="admin-mobile-dir-phones">
                        <span>
                          Phone: <strong>+91-{cleanPhone || "—"}</strong>
                        </span>
                        <span>
                          WA: <strong>+91-{cleanWhatsapp || "—"}</strong>
                        </span>
                        <span>
                          Email: <strong>{driver.email?.trim() || "N/A"}</strong>
                        </span>
                      </div>

                      <div className="admin-mobile-dir-actions">
                        {cleanPhone && (
                          <a
                            href={`tel:+91${cleanPhone}`}
                            className="admin-quick-btn is-call"
                          >
                            <PhoneCall size={13} />
                            <span>Call</span>
                          </a>
                        )}

                        {cleanWhatsapp && (
                          <a
                            href={buildOwnerWhatsAppUrl(driver)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-quick-btn is-whatsapp"
                          >
                            <MessageCircle size={13} />
                            <span>WhatsApp</span>
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => setDrawerDriverId(String(driver.id))}
                          className="admin-quick-btn is-details"
                        >
                          <Images size={13} />
                          <span>Details / Photos</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* =========================================================
          SLIDE-OVER DRIVER DETAIL & 4-PHOTO DRAWER (DIRECTORY VIEW)
         ========================================================= */}
      {drawerDriver && (
        <div
          className="admin-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Driver full details and verification photos"
          onClick={() => setDrawerDriverId(null)}
        >
          <div
            className="admin-drawer-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-drawer-header">
              <div>
                <span className="admin-drawer-eyebrow">
                  Driver Profile &amp; Photo Inspector
                </span>
                <h2>{drawerDriver.full_name || "HP Taxi Driver"}</h2>
              </div>

              <button
                type="button"
                onClick={() => setDrawerDriverId(null)}
                className="admin-drawer-close"
                aria-label="Close details drawer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-drawer-body">
              {renderFullReviewCard(drawerDriver)}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          FULL-SCREEN PHOTO LIGHTBOX MODAL FOR YELLOW-PLATE INSPECTION
         ========================================================= */}
      {lightbox && (
        <div
          className="admin-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Photo inspection modal"
          onClick={() => setLightbox(null)}
        >
          <div
            className="admin-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-lightbox-header">
              <div className="admin-lightbox-meta">
                <strong>{lightbox.driverName}</strong>
                {lightbox.taxiNumber && (
                  <span className="admin-yellow-plate is-compact">
                    <span className="admin-plate-ind">IND</span>
                    <strong>{lightbox.taxiNumber}</strong>
                  </span>
                )}
                <span className="admin-lightbox-step">
                  {lightbox.photos[lightbox.index]?.label} ({lightbox.index + 1}
                  /{lightbox.photos.length})
                </span>
              </div>

              <div className="admin-lightbox-top-btns">
                <a
                  href={lightbox.photos[lightbox.index]?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admin-lightbox-open-raw"
                >
                  <ExternalLink size={14} />
                  <span>Full HD</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="admin-lightbox-close"
                  aria-label="Close photo viewer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="admin-lightbox-stage">
              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev
                        ? {
                            ...prev,
                            index:
                              (prev.index - 1 + prev.photos.length) %
                              prev.photos.length,
                          }
                        : null
                    )
                  }
                  className="admin-lightbox-nav is-prev"
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={22} />
                </button>
              )}

              <img
                src={lightbox.photos[lightbox.index]?.url}
                alt={lightbox.photos[lightbox.index]?.label}
                className="admin-lightbox-img"
              />

              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: (prev.index + 1) % prev.photos.length,
                          }
                        : null
                    )
                  }
                  className="admin-lightbox-nav is-next"
                  aria-label="Next photo"
                >
                  <ChevronRight size={22} />
                </button>
              )}
            </div>

            {lightbox.photos.length > 1 && (
              <div className="admin-lightbox-thumbs">
                {lightbox.photos.map((item, idx) => (
                  <button
                    key={item.url + idx}
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev ? { ...prev, index: idx } : null
                      )
                    }
                    className={`admin-lightbox-thumb ${
                      idx === lightbox.index ? "is-active" : ""
                    }`}
                  >
                    <img src={item.url} alt={item.label} />
                    <span>{item.label.replace(/^\d+\.\s*/, "")}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
