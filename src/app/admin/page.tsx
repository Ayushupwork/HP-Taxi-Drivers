"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarCheck2,
  CalendarClock,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Images,
  Inbox,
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
  RotateCcw,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
  XCircle,
  ZoomIn,
} from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  getLocalTodayIso,
  formatCabDate,
  formatCabTime,
  type SupabaseDriverRow,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { triggerNotificationEmail } from "@/lib/emailClient";
import "./Admin.css";

type AdminNavSection =
  | "today"
  | "pending"
  | "total"
  | "verified"
  | "rejected"
  | "daily_cabs"
  | "contact";

type DailyCabKpiFilter = "all" | "today" | "open" | "all_booked";

function buildDailyCabAdminWhatsAppUrl(cab: SupabaseDailyCabRow): string {
  const cleanPhone =
    normalizeTenDigitPhone(cab.whatsapp) || normalizeTenDigitPhone(cab.phone);
  const name = (cab.driver_name || "Driver").trim();
  const route = `${cab.from_location || "—"} → ${cab.to_location || "—"}`;
  const dateStr = formatCabDate(cab.travel_date);
  const timeStr = formatCabTime(cab.travel_time);
  const msg =
    `नमस्ते ${name} जी, मैं आयुष ठाकुर (Owner, HP Taxi Drivers — hptaxidriver.com) से आपकी Daily Cab (${route}, ${dateStr} • ${timeStr}) के संबंध में संपर्क कर रहा हूँ।\n\n` +
    `Hello ${name}, reaching out from HP Taxi Drivers (hptaxidriver.com) regarding your Daily Cab listing (${route} on ${dateStr} at ${timeStr}).`;
  return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`;
}

type ContactInquiryStatus = "new" | "read" | "resolved";

interface AdminContactMessageRow {
  id: string | number;
  first_name: string;
  last_name: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  message: string;
  status?: string | null;
  created_at?: string | null;
}

function resolveContactStatus(
  row: AdminContactMessageRow
): ContactInquiryStatus {
  const raw = (row.status || "").trim().toLowerCase();
  if (raw === "resolved") return "resolved";
  if (raw === "read") return "read";
  return "new";
}

function buildContactWhatsAppUrl(row: AdminContactMessageRow): string {
  const cleanPhone =
    normalizeTenDigitPhone(row.whatsapp) || normalizeTenDigitPhone(row.phone);
  const fullName =
    `${row.first_name || ""} ${row.last_name || ""}`.trim() || "there";
  const replyText =
    `नमस्ते ${fullName} जी, मैं आयुष ठाकुर (HP Taxi Drivers — hptaxidriver.com) से आपके वेबसाइट संदेश के संबंध में संपर्क कर रहा हूँ।\n\n` +
    `Hello ${fullName}, reaching out from HP Taxi Drivers (hptaxidriver.com) regarding your Contact Us message.`;
  return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(replyText)}`;
}

type AdminDriverRow = SupabaseDriverRow & {
  email?: string | null;
  plate_number?: string | null;
  vehicle_model?: string | null;
};

const SUPER_ADMIN_EMAIL = "ayushupwork09@gmail.com";

function isSuperAdminEmail(rawEmail?: string | null): boolean {
  return (rawEmail || "").trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

interface DriverPhotoItem {
  key: "profile" | "front";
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
      url: driver.profile_photo_url || driver.profile_photo || null,
    },
    {
      key: "front",
      label: "2. Car Front Photo (Yellow Plate)",
      shortLabel: "Car Front Photo",
      url: driver.front_photo_url || driver.front_photo || null,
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
      `आपकी गाड़ी (${plate}) के रजिस्ट्रेशन में पीली कमर्शियल नंबर प्लेट फ़ोटो साफ़ दिखाई नहीं दे रही है। कृपया अपनी टैक्सी के सामने की साफ़ पीली नंबर प्लेट फ़ोटो यहाँ भेजें या वेबसाइट पर दोबारा अपलोड करें ताकि हम आपकी प्रोफ़ाइल तुरंत लाइव कर सकें।\n\n` +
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

function buildForwardCabLeadWhatsAppUrl(
  rawMessage: string,
  passengerName: string,
  passengerPhone: string
): string {
  const cleanDetails = rawMessage.replace(/^\[CAB REQUEST\]\s*/i, "").trim();
  const formattedDetails = cleanDetails
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `• ${part}`)
    .join("\n");

  const safeName =
    passengerName && passengerName !== "Passenger Cab Lead"
      ? passengerName
      : "Direct Passenger";

  const text =
    `🚕 *नई सवारी बुकिंग लीड — HP Taxi Drivers (hptaxidriver.com)*\n\n` +
    `👤 *सवारी (Passenger):* ${safeName}\n` +
    (passengerPhone ? `📞 *फ़ोन / कॉल:* +91-${passengerPhone}\n` : "") +
    `${formattedDetails}\n\n` +
    `जो सत्यापित ड्राइवर भाई इस रूट पर उपलब्ध हों, कृपया सीधे सवारी को कॉल या WhatsApp करें (0% कमीशन)।\n` +
    `🔗 https://hptaxidriver.com`;

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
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
  const [confirmDeleteDriver, setConfirmDeleteDriver] =
    useState<AdminDriverRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  // Contact Us messages state
  const [contactMessages, setContactMessages] = useState<
    AdminContactMessageRow[]
  >([]);
  const [loadingContacts, setLoadingContacts] = useState<boolean>(false);
  const [contactFetchError, setContactFetchError] = useState<string | null>(
    null
  );
  const [updatingContactId, setUpdatingContactId] = useState<
    string | number | null
  >(null);
  const [confirmDeleteContact, setConfirmDeleteContact] =
    useState<AdminContactMessageRow | null>(null);
  const [deletingContactId, setDeletingContactId] = useState<
    string | number | null
  >(null);
  const [expandedContactIds, setExpandedContactIds] = useState<
    Record<string, boolean>
  >({});

  // Daily Cabs management state
  const [dailyCabs, setDailyCabs] = useState<SupabaseDailyCabRow[]>([]);
  const [loadingDailyCabs, setLoadingDailyCabs] = useState<boolean>(false);
  const [dailyCabsFetchError, setDailyCabsFetchError] = useState<string | null>(
    null
  );
  const [dailyCabKpiFilter, setDailyCabKpiFilter] =
    useState<DailyCabKpiFilter>("all");
  const [updatingDailyCabId, setUpdatingDailyCabId] = useState<
    string | number | null
  >(null);
  const [confirmDeleteDailyCab, setConfirmDeleteDailyCab] =
    useState<SupabaseDailyCabRow | null>(null);
  const [deletingDailyCabId, setDeletingDailyCabId] = useState<
    string | number | null
  >(null);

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

  const loadContactMessages = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setLoadingContacts(true);
    setContactFetchError(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token || "";

      if (accessToken) {
        const res = await fetch("/api/admin/contact-messages", {
          method: "GET",
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          messages?: AdminContactMessageRow[];
          error?: string;
        };

        if (res.ok && payload.ok && Array.isArray(payload.messages)) {
          setContactMessages(payload.messages);
          setLoadingContacts(false);
          return;
        }
      }

      // Direct Supabase fallback
      let { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error && /created_at/i.test(error.message)) {
        const retry = await supabase.from("contact_messages").select("*");
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        setContactFetchError(error.message);
        setLoadingContacts(false);
        return;
      }

      setContactMessages((data as AdminContactMessageRow[]) || []);
    } catch (err) {
      setContactFetchError(
        err instanceof Error
          ? err.message
          : "Failed to load contact form submissions."
      );
    } finally {
      setLoadingContacts(false);
    }
  }, []);

  const loadDailyCabs = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setLoadingDailyCabs(true);
    setDailyCabsFetchError(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token || "";

      if (accessToken) {
        const res = await fetch("/api/admin/daily-cabs", {
          method: "GET",
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          cabs?: SupabaseDailyCabRow[];
          error?: string;
        };

        if (res.ok && payload.ok && Array.isArray(payload.cabs)) {
          setDailyCabs(payload.cabs);
          setLoadingDailyCabs(false);
          return;
        }
      }

      let { data, error } = await supabase
        .from("daily_cabs")
        .select("*")
        .order("travel_date", { ascending: false })
        .order("travel_time", { ascending: true });

      if (error && /travel_date|travel_time/i.test(error.message)) {
        const retry = await supabase.from("daily_cabs").select("*");
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        setDailyCabsFetchError(error.message);
        setLoadingDailyCabs(false);
        return;
      }

      setDailyCabs((data as SupabaseDailyCabRow[]) || []);
    } catch (err) {
      setDailyCabsFetchError(
        err instanceof Error ? err.message : "Failed to load daily cabs."
      );
    } finally {
      setLoadingDailyCabs(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      void loadAllDrivers();
      void loadContactMessages();
      void loadDailyCabs();
    } else {
      setDrivers([]);
      setContactMessages([]);
      setDailyCabs([]);
    }
  }, [session, loadAllDrivers, loadContactMessages, loadDailyCabs]);

  // Keyboard navigation for photo lightbox, delete dialogs & detail drawer
  useEffect(() => {
    if (
      !lightbox &&
      !confirmDeleteDriver &&
      !confirmDeleteContact &&
      !confirmDeleteDailyCab &&
      !drawerDriverId &&
      !sidebarOpen
    ) {
      return;
    }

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
        if (confirmDeleteDriver && deletingId === null) {
          setConfirmDeleteDriver(null);
        } else if (confirmDeleteContact && deletingContactId === null) {
          setConfirmDeleteContact(null);
        } else if (confirmDeleteDailyCab && deletingDailyCabId === null) {
          setConfirmDeleteDailyCab(null);
        } else if (drawerDriverId) {
          setDrawerDriverId(null);
        } else if (sidebarOpen) {
          setSidebarOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    lightbox,
    confirmDeleteDriver,
    deletingId,
    confirmDeleteContact,
    deletingContactId,
    confirmDeleteDailyCab,
    deletingDailyCabId,
    drawerDriverId,
    sidebarOpen,
  ]);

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

  const handleConfirmPermanentDelete = async () => {
    if (!confirmDeleteDriver || deletingId !== null) return;

    const targetDriver = confirmDeleteDriver;
    const driverName = (targetDriver.full_name || "Unnamed Driver").trim();
    const driverPlate = (
      targetDriver.taxi_number ||
      targetDriver.plate_number ||
      "—"
    )
      .trim()
      .toUpperCase();

    setDeletingId(targetDriver.id);
    setActionBanner(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken =
        sessionData.session?.access_token || session?.access_token || "";

      if (!accessToken) {
        setActionBanner({
          kind: "error",
          text: "Your Super Admin session expired. Please sign in again.",
        });
        setDeletingId(null);
        setConfirmDeleteDriver(null);
        return;
      }

      const response = await fetch("/api/admin/delete-driver", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ driverId: targetDriver.id }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        deletedPhotosCount?: number;
        authUserDeleted?: boolean;
      };

      if (!response.ok || !result.ok) {
        setActionBanner({
          kind: "error",
          text:
            result.error ||
            `Failed to permanently delete ${driverName} (${driverPlate}).`,
        });
        setDeletingId(null);
        setConfirmDeleteDriver(null);
        return;
      }

      // Immediately remove deleted driver from UI state & close open drawer if matching
      setDrivers((prev) =>
        prev.filter((item) => String(item.id) !== String(targetDriver.id))
      );

      if (drawerDriverId === String(targetDriver.id)) {
        setDrawerDriverId(null);
      }

      setConfirmDeleteDriver(null);
      setActionBanner({
        kind: "success",
        text: `Permanently deleted ${driverName} (${driverPlate}) — profile, ${
          result.deletedPhotosCount ?? 0
        } storage photo(s)${
          result.authUserDeleted ? ", and Supabase login account" : ""
        } removed forever.`,
      });
    } catch (err) {
      setActionBanner({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unexpected network error while deleting driver.",
      });
      setConfirmDeleteDriver(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpdateContactStatus = async (
    msg: AdminContactMessageRow,
    nextStatus: ContactInquiryStatus
  ) => {
    if (updatingContactId !== null) return;
    setUpdatingContactId(msg.id);
    setActionBanner(null);

    const fullName =
      `${msg.first_name || ""} ${msg.last_name || ""}`.trim() || "Sender";

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken =
        sessionData.session?.access_token || session?.access_token || "";

      let updatedOk = false;
      let errText = "";

      if (accessToken) {
        const res = await fetch("/api/admin/contact-messages", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ id: msg.id, status: nextStatus }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (res.ok && payload.ok) {
          updatedOk = true;
        } else {
          errText = payload.error || "";
        }
      }

      if (!updatedOk) {
        const { error } = await supabase
          .from("contact_messages")
          .update({ status: nextStatus })
          .eq("id", msg.id);
        if (!error) {
          updatedOk = true;
        } else {
          errText = error.message;
        }
      }

      // Always reflect status in UI; surface error only if it wasn't a missing optional status column
      setContactMessages((prev) =>
        prev.map((item) =>
          String(item.id) === String(msg.id)
            ? { ...item, status: nextStatus }
            : item
        )
      );

      if (!updatedOk && !/column .*status/i.test(errText)) {
        setActionBanner({
          kind: "error",
          text: `Could not persist status for ${fullName}: ${errText}`,
        });
      } else {
        setActionBanner({
          kind: "success",
          text: `Marked inquiry from ${fullName} as ${nextStatus.toUpperCase()}.`,
        });
      }
    } catch (err) {
      setActionBanner({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unexpected error updating inquiry status.",
      });
    } finally {
      setUpdatingContactId(null);
    }
  };

  const handleConfirmDeleteContactMessage = async () => {
    if (!confirmDeleteContact || deletingContactId !== null) return;

    const target = confirmDeleteContact;
    const fullName =
      `${target.first_name || ""} ${target.last_name || ""}`.trim() ||
      "Contact Inquiry";

    setDeletingContactId(target.id);
    setActionBanner(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken =
        sessionData.session?.access_token || session?.access_token || "";

      let deletedOk = false;
      let errText = "";

      if (accessToken) {
        const res = await fetch("/api/admin/contact-messages", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ id: target.id }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (res.ok && payload.ok) {
          deletedOk = true;
        } else {
          errText = payload.error || "";
        }
      }

      if (!deletedOk) {
        const { error } = await supabase
          .from("contact_messages")
          .delete()
          .eq("id", target.id);
        if (!error) {
          deletedOk = true;
        } else {
          errText = error.message;
        }
      }

      if (!deletedOk) {
        setActionBanner({
          kind: "error",
          text: `Could not delete inquiry from ${fullName}: ${errText}`,
        });
        setDeletingContactId(null);
        setConfirmDeleteContact(null);
        return;
      }

      setContactMessages((prev) =>
        prev.filter((item) => String(item.id) !== String(target.id))
      );
      setConfirmDeleteContact(null);
      setActionBanner({
        kind: "success",
        text: `Deleted Contact Us inquiry from ${fullName}.`,
      });
    } catch (err) {
      setActionBanner({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unexpected error deleting contact inquiry.",
      });
      setConfirmDeleteContact(null);
    } finally {
      setDeletingContactId(null);
    }
  };

  const handleUpdateDailyCabStatus = async (
    cab: SupabaseDailyCabRow,
    nextStatus: "open" | "all_booked" | "cancelled"
  ) => {
    if (updatingDailyCabId !== null) return;
    setUpdatingDailyCabId(cab.id);
    setActionBanner(null);

    const total = Math.max(1, Number(cab.total_seats) || 4);
    const currentBooked = Math.max(0, Number(cab.booked_seats) || 0);
    const nextBooked =
      nextStatus === "all_booked"
        ? total
        : nextStatus === "open" && currentBooked >= total
        ? 0
        : currentBooked;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken =
        sessionData.session?.access_token || session?.access_token || "";

      let updatedOk = false;
      let errText = "";

      if (accessToken) {
        const res = await fetch("/api/admin/daily-cabs", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            id: cab.id,
            status: nextStatus,
            booked_seats: nextBooked,
          }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (res.ok && payload.ok) {
          updatedOk = true;
        } else {
          errText = payload.error || "";
        }
      }

      if (!updatedOk) {
        const { error } = await supabase
          .from("daily_cabs")
          .update({ status: nextStatus, booked_seats: nextBooked })
          .eq("id", cab.id);
        if (!error) {
          updatedOk = true;
        } else {
          errText = error.message;
        }
      }

      if (!updatedOk) {
        setActionBanner({
          kind: "error",
          text: `Could not update Daily Cab (${cab.from_location} → ${cab.to_location}): ${errText}`,
        });
        setUpdatingDailyCabId(null);
        return;
      }

      setDailyCabs((prev) =>
        prev.map((item) =>
          String(item.id) === String(cab.id)
            ? { ...item, status: nextStatus, booked_seats: nextBooked }
            : item
        )
      );

      setActionBanner({
        kind: "success",
        text:
          nextStatus === "all_booked"
            ? `Closed booking for ${cab.from_location} → ${cab.to_location} (${cab.taxi_number}). Removed from public /daily-cabs.`
            : `Re-opened Daily Cab ${cab.from_location} → ${cab.to_location} (${cab.taxi_number}).`,
      });
    } catch (err) {
      setActionBanner({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unexpected error updating daily cab.",
      });
    } finally {
      setUpdatingDailyCabId(null);
    }
  };

  const handleConfirmDeleteDailyCabRow = async () => {
    if (!confirmDeleteDailyCab || deletingDailyCabId !== null) return;
    const target = confirmDeleteDailyCab;
    setDeletingDailyCabId(target.id);
    setActionBanner(null);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken =
        sessionData.session?.access_token || session?.access_token || "";

      let deletedOk = false;
      let errText = "";

      if (accessToken) {
        const res = await fetch("/api/admin/daily-cabs", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ id: target.id }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (res.ok && payload.ok) {
          deletedOk = true;
        } else {
          errText = payload.error || "";
        }
      }

      if (!deletedOk) {
        const { error } = await supabase
          .from("daily_cabs")
          .delete()
          .eq("id", target.id);
        if (!error) {
          deletedOk = true;
        } else {
          errText = error.message;
        }
      }

      if (!deletedOk) {
        setActionBanner({
          kind: "error",
          text: `Could not delete Daily Cab: ${errText}`,
        });
        setDeletingDailyCabId(null);
        setConfirmDeleteDailyCab(null);
        return;
      }

      setDailyCabs((prev) =>
        prev.filter((item) => String(item.id) !== String(target.id))
      );
      setConfirmDeleteDailyCab(null);
      setActionBanner({
        kind: "success",
        text: `Deleted Daily Cab (${target.from_location} → ${target.to_location}, ${target.taxi_number}).`,
      });
    } catch (err) {
      setActionBanner({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Unexpected error deleting daily cab.",
      });
      setConfirmDeleteDailyCab(null);
    } finally {
      setDeletingDailyCabId(null);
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

  const newContactMessagesCount = useMemo(
    () =>
      contactMessages.filter((m) => resolveContactStatus(m) === "new").length,
    [contactMessages]
  );

  // Daily Cabs summary counts & live search filtering
  const todayIsoForAdmin = getLocalTodayIso();

  const todaysDailyCabsCount = useMemo(
    () => dailyCabs.filter((c) => c.travel_date === todayIsoForAdmin).length,
    [dailyCabs, todayIsoForAdmin]
  );

  const openDailyCabsCount = useMemo(
    () =>
      dailyCabs.filter((c) => {
        const total = Math.max(1, Number(c.total_seats) || 4);
        const booked = Math.max(0, Number(c.booked_seats) || 0);
        return c.status === "open" && total - booked > 0;
      }).length,
    [dailyCabs]
  );

  const allBookedDailyCabsCount = useMemo(
    () =>
      dailyCabs.filter((c) => {
        const total = Math.max(1, Number(c.total_seats) || 4);
        const booked = Math.max(0, Number(c.booked_seats) || 0);
        return (
          c.status === "all_booked" ||
          (c.status === "open" && total - booked <= 0)
        );
      }).length,
    [dailyCabs]
  );

  const visibleDailyCabs = useMemo(() => {
    const rawQ = searchQuery.trim().toLowerCase();
    const compactQ = rawQ.replace(/\s+/g, " ");
    const alnumQ = normalizeAlnum(searchQuery);
    const rawDigitsQ = searchQuery.replace(/\D/g, "");
    const tenDigitQ =
      rawDigitsQ.length === 12 && rawDigitsQ.startsWith("91")
        ? rawDigitsQ.slice(2)
        : rawDigitsQ;

    const kpiFiltered = dailyCabs.filter((c) => {
      const total = Math.max(1, Number(c.total_seats) || 4);
      const booked = Math.max(0, Number(c.booked_seats) || 0);
      if (dailyCabKpiFilter === "today") {
        return c.travel_date === todayIsoForAdmin;
      }
      if (dailyCabKpiFilter === "open") {
        return c.status === "open" && total - booked > 0;
      }
      if (dailyCabKpiFilter === "all_booked") {
        return (
          c.status === "all_booked" ||
          (c.status === "open" && total - booked <= 0)
        );
      }
      return true;
    });

    if (!compactQ) return kpiFiltered;

    return kpiFiltered.filter((c) => {
      const driverName = (c.driver_name || "")
        .toLowerCase()
        .replace(/\s+/g, " ");
      const driverAlnum = normalizeAlnum(c.driver_name);
      const plateRaw = (c.taxi_number || "").toLowerCase();
      const plateAlnum = normalizeAlnum(c.taxi_number);
      const fromLoc = (c.from_location || "")
        .toLowerCase()
        .replace(/\s+/g, " ");
      const toLoc = (c.to_location || "").toLowerCase().replace(/\s+/g, " ");
      const routeCombined = `${fromLoc} ${toLoc}`;
      const routeAlnum = normalizeAlnum(routeCombined);
      const vehicleLower = (c.vehicle_name || "")
        .toLowerCase()
        .replace(/\s+/g, " ");
      const phoneRaw = (c.phone || "").toLowerCase();
      const whatsappRaw = (c.whatsapp || "").toLowerCase();
      const phoneDigits = (c.phone || "").replace(/\D/g, "");
      const whatsappDigits = (c.whatsapp || "").replace(/\D/g, "");

      if (
        driverName.includes(compactQ) ||
        plateRaw.includes(compactQ) ||
        fromLoc.includes(compactQ) ||
        toLoc.includes(compactQ) ||
        routeCombined.includes(compactQ) ||
        vehicleLower.includes(compactQ) ||
        phoneRaw.includes(compactQ) ||
        whatsappRaw.includes(compactQ)
      ) {
        return true;
      }

      if (
        alnumQ.length > 0 &&
        (plateAlnum.includes(alnumQ) ||
          driverAlnum.includes(alnumQ) ||
          routeAlnum.includes(alnumQ))
      ) {
        return true;
      }

      if (
        tenDigitQ.length >= 3 &&
        (phoneDigits.includes(tenDigitQ) ||
          whatsappDigits.includes(tenDigitQ) ||
          (rawDigitsQ.length >= 3 &&
            (phoneDigits.includes(rawDigitsQ) ||
              whatsappDigits.includes(rawDigitsQ))))
      ) {
        return true;
      }

      return false;
    });
  }, [dailyCabs, dailyCabKpiFilter, searchQuery, todayIsoForAdmin]);

  // Filtered Contact Us submissions by top search bar
  const visibleContactMessages = useMemo(() => {
    const rawQ = searchQuery.trim().toLowerCase();
    const compactQ = rawQ.replace(/\s+/g, " ");
    const alnumQ = normalizeAlnum(searchQuery);
    const rawDigitsQ = searchQuery.replace(/\D/g, "");
    const tenDigitQ =
      rawDigitsQ.length === 12 && rawDigitsQ.startsWith("91")
        ? rawDigitsQ.slice(2)
        : rawDigitsQ;

    if (!compactQ) return contactMessages;

    return contactMessages.filter((m) => {
      const fullName = `${m.first_name || ""} ${m.last_name || ""}`
        .toLowerCase()
        .replace(/\s+/g, " ");
      const fullNameAlnum = normalizeAlnum(fullName);
      const phoneRaw = (m.phone || "").toLowerCase();
      const whatsappRaw = (m.whatsapp || "").toLowerCase();
      const phoneDigits = (m.phone || "").replace(/\D/g, "");
      const whatsappDigits = (m.whatsapp || "").replace(/\D/g, "");
      const emailLower = (m.email || "").toLowerCase();
      const msgLower = (m.message || "").toLowerCase().replace(/\s+/g, " ");

      if (
        fullName.includes(compactQ) ||
        phoneRaw.includes(compactQ) ||
        whatsappRaw.includes(compactQ) ||
        emailLower.includes(compactQ) ||
        msgLower.includes(compactQ)
      ) {
        return true;
      }

      if (alnumQ.length > 0 && fullNameAlnum.includes(alnumQ)) {
        return true;
      }

      if (
        tenDigitQ.length >= 3 &&
        (phoneDigits.includes(tenDigitQ) ||
          whatsappDigits.includes(tenDigitQ) ||
          (rawDigitsQ.length >= 3 &&
            (phoneDigits.includes(rawDigitsQ) ||
              whatsappDigits.includes(rawDigitsQ))))
      ) {
        return true;
      }

      return false;
    });
  }, [contactMessages, searchQuery]);

  // Selected driver inside Detail Drawer (for Directory view)
  const drawerDriver = useMemo(
    () =>
      drawerDriverId
        ? drivers.find((d) => String(d.id) === drawerDriverId) || null
        : null,
    [drivers, drawerDriverId]
  );

  // Filtered drivers by active sidebar nav + multi-field live search query
  const visibleDrivers = useMemo(() => {
    const rawQ = searchQuery.trim().toLowerCase();
    const compactQ = rawQ.replace(/\s+/g, " ");
    const alnumQ = normalizeAlnum(searchQuery);
    const rawDigitsQ = searchQuery.replace(/\D/g, "");
    const tenDigitQ =
      rawDigitsQ.length === 12 && rawDigitsQ.startsWith("91")
        ? rawDigitsQ.slice(2)
        : rawDigitsQ;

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

    if (!compactQ) return sectionFiltered;

    return sectionFiltered.filter((d) => {
      const fullName = (d.full_name || "").toLowerCase().replace(/\s+/g, " ");
      const fullNameAlnum = normalizeAlnum(d.full_name);

      const plateCombined = `${d.taxi_number || ""} ${
        d.plate_number || ""
      }`.toLowerCase();
      const plateAlnum = normalizeAlnum(
        `${d.taxi_number || ""}${d.plate_number || ""}`
      );

      const district = (d.district || "").toLowerCase().replace(/\s+/g, " ");
      const location = (d.location || "").toLowerCase().replace(/\s+/g, " ");
      const locationDistrictCombined = `${location} ${district}`;
      const locationDistrictAlnum = normalizeAlnum(locationDistrictCombined);

      const vehicleCombined = `${d.vehicle_name || ""} ${
        d.vehicle_model || ""
      }`
        .toLowerCase()
        .replace(/\s+/g, " ");
      const vehicleAlnum = normalizeAlnum(vehicleCombined);

      const phoneRaw = (d.phone || "").toLowerCase();
      const whatsappRaw = (d.whatsapp || "").toLowerCase();
      const phoneDigits = (d.phone || "").replace(/\D/g, "");
      const whatsappDigits = (d.whatsapp || "").replace(/\D/g, "");

      const driverEmail = (d.email || "").toLowerCase();

      const matchesText =
        fullName.includes(compactQ) ||
        plateCombined.includes(compactQ) ||
        district.includes(compactQ) ||
        location.includes(compactQ) ||
        locationDistrictCombined.includes(compactQ) ||
        vehicleCombined.includes(compactQ) ||
        phoneRaw.includes(compactQ) ||
        whatsappRaw.includes(compactQ) ||
        driverEmail.includes(compactQ);

      if (matchesText) return true;

      // Normalized space/dash-insensitive match for plate numbers, vehicle models, names & locations
      if (
        alnumQ.length > 0 &&
        (plateAlnum.includes(alnumQ) ||
          vehicleAlnum.includes(alnumQ) ||
          fullNameAlnum.includes(alnumQ) ||
          locationDistrictAlnum.includes(alnumQ))
      ) {
        return true;
      }

      // Space/dash/+91-insensitive phone & WhatsApp number match
      if (
        tenDigitQ.length >= 3 &&
        (phoneDigits.includes(tenDigitQ) ||
          whatsappDigits.includes(tenDigitQ) ||
          (rawDigitsQ.length >= 3 &&
            (phoneDigits.includes(rawDigitsQ) ||
              whatsappDigits.includes(rawDigitsQ))))
      ) {
        return true;
      }

      return false;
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
    daily_cabs: {
      title: "Daily Cabs",
      subtitle:
        "Scheduled intercity & empty-return cab listings published by Himachal drivers",
      emptyTitle: "No Daily Cabs Listed Yet",
      emptyDesc:
        "When drivers publish trips via 'Move to Cab' in their dashboard, they appear here automatically.",
    },
    contact: {
      title: "Contact Us Form",
      subtitle:
        "Direct passenger & driver inquiries submitted via hptaxidriver.com/contact",
      emptyTitle: "No Contact Messages Yet",
      emptyDesc:
        "Messages submitted on the Contact Us page will appear here immediately.",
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
    const isUpdatingThis =
      updatingId !== null && String(updatingId) === String(driver.id);
    const isDeletingThis =
      deletingId !== null && String(deletingId) === String(driver.id);
    const isRowBusy = isUpdatingThis || isDeletingThis;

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

        {/* Profile Photo + Car Front Photo Side-by-Side */}
        <div className="admin-photos-section">
          <div className="admin-photos-head">
            <span>
              Verification Photos (Profile + Car Front) — Click any photo to
              open full-screen yellow-plate inspector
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

          <button
            type="button"
            disabled={isRowBusy}
            onClick={() => setConfirmDeleteDriver(driver)}
            className="admin-action-btn is-delete"
          >
            {isDeletingThis ? (
              <Loader2 size={15} className="admin-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            <span>Delete Taxi Driver</span>
          </button>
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

          <div className="admin-sidebar-sub-lbl">DAILY TRIPS &amp; INQUIRIES</div>

          <button
            type="button"
            onClick={() => {
              setDailyCabKpiFilter("all");
              handleSelectNav("daily_cabs");
            }}
            className={`admin-nav-item ${
              activeNav === "daily_cabs" ? "is-active" : ""
            }`}
          >
            <span className="admin-nav-icon">
              <CalendarClock size={17} />
            </span>
            <span className="admin-nav-text">
              <strong>Daily Cabs</strong>
              <small>
                {openDailyCabsCount} open • {dailyCabs.length} total
              </small>
            </span>
            <span
              className={`admin-nav-badge ${
                openDailyCabsCount > 0 ? "is-verified" : "is-neutral"
              }`}
            >
              {openDailyCabsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav("contact")}
            className={`admin-nav-item ${
              activeNav === "contact" ? "is-active" : ""
            }`}
          >
            <span className="admin-nav-icon">
              <Inbox size={17} />
            </span>
            <span className="admin-nav-text">
              <strong>Contact Us Form</strong>
              <small>
                {newContactMessagesCount > 0
                  ? `${newContactMessagesCount} unread • ${contactMessages.length} total`
                  : `${contactMessages.length} total inquiries`}
              </small>
            </span>
            <span
              className={`admin-nav-badge ${
                newContactMessagesCount > 0 ? "is-pending" : "is-neutral"
              }`}
            >
              {newContactMessagesCount > 0
                ? newContactMessagesCount
                : contactMessages.length}
            </span>
          </button>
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
              {pendingReviewCount + newContactMessagesCount > 0 && (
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
                placeholder={
                  activeNav === "contact"
                    ? "Search contact name, phone, email, or message..."
                    : activeNav === "daily_cabs"
                    ? "Search cab route (From/To), driver, plate (HP01...), phone..."
                    : "Search name, plate (HP01...), district, vehicle, phone, email..."
                }
                aria-label={
                  activeNav === "contact"
                    ? "Search contact messages"
                    : activeNav === "daily_cabs"
                    ? "Search daily cabs"
                    : "Search drivers across all fields"
                }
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
              onClick={() => {
                void loadAllDrivers();
                void loadContactMessages();
                void loadDailyCabs();
              }}
              disabled={loadingDrivers || loadingContacts || loadingDailyCabs}
              className="admin-header-btn is-refresh"
              title="Refresh data from Supabase"
            >
              <RefreshCw
                size={15}
                className={
                  loadingDrivers || loadingContacts || loadingDailyCabs
                    ? "admin-spin"
                    : ""
                }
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
          {/* Top Summary KPI Bar (3 Daily Cabs KPIs when Daily Cabs tab active, otherwise 4 Driver KPIs) */}
          {activeNav === "daily_cabs" ? (
            <section
              className="admin-kpi-grid is-three-col"
              aria-label="Daily Cabs summary"
            >
              <button
                type="button"
                onClick={() =>
                  setDailyCabKpiFilter((prev) =>
                    prev === "today" ? "all" : "today"
                  )
                }
                className={`admin-kpi-card ${
                  dailyCabKpiFilter === "today" ? "is-selected is-today" : ""
                }`}
              >
                <div className="admin-kpi-icon is-today">
                  <CalendarCheck2 size={18} />
                </div>
                <div className="admin-kpi-copy">
                  <span>Today&apos;s Cabs</span>
                  <strong>{todaysDailyCabsCount}</strong>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setDailyCabKpiFilter((prev) =>
                    prev === "open" ? "all" : "open"
                  )
                }
                className={`admin-kpi-card ${
                  dailyCabKpiFilter === "open" ? "is-selected is-verified" : ""
                }`}
              >
                <div className="admin-kpi-icon is-verified">
                  <Car size={18} />
                </div>
                <div className="admin-kpi-copy">
                  <span>Open / Live Cabs</span>
                  <strong>{openDailyCabsCount}</strong>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setDailyCabKpiFilter((prev) =>
                    prev === "all_booked" ? "all" : "all_booked"
                  )
                }
                className={`admin-kpi-card ${
                  dailyCabKpiFilter === "all_booked"
                    ? "is-selected is-pending"
                    : ""
                }`}
              >
                <div className="admin-kpi-icon is-pending">
                  <Lock size={18} />
                </div>
                <div className="admin-kpi-copy">
                  <span>All Booked (Closed)</span>
                  <strong>{allBookedDailyCabsCount}</strong>
                </div>
              </button>
            </section>
          ) : (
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
          )}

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

          {activeNav === "daily_cabs" && dailyCabsFetchError && (
            <div className="admin-alert admin-alert-error" role="alert">
              <AlertTriangle size={17} />
              <span>
                Failed to fetch daily cabs:{" "}
                <strong>{dailyCabsFetchError}</strong>
              </span>
            </div>
          )}

          {activeNav === "contact" && contactFetchError && (
            <div className="admin-alert admin-alert-error" role="alert">
              <AlertTriangle size={17} />
              <span>
                Failed to fetch contact messages:{" "}
                <strong>{contactFetchError}</strong>
              </span>
            </div>
          )}

          {activeNav !== "contact" &&
            activeNav !== "daily_cabs" &&
            fetchError && (
              <div className="admin-alert admin-alert-error" role="alert">
                <AlertTriangle size={17} />
                <span>
                  Failed to fetch drivers: <strong>{fetchError}</strong>
                </span>
              </div>
            )}

          {/* Section Count Toolbar */}
          <div className="admin-list-toolbar">
            {activeNav === "daily_cabs" ? (
              <p className="admin-list-count">
                Showing <strong>{visibleDailyCabs.length}</strong>{" "}
                {visibleDailyCabs.length === 1 ? "daily cab" : "daily cabs"} in{" "}
                <span>Daily Cabs</span> (
                <strong>{openDailyCabsCount}</strong> open/live)
                {dailyCabKpiFilter !== "all"
                  ? ` • filtered by ${dailyCabKpiFilter.replace("_", " ")}`
                  : ""}
                {searchQuery.trim()
                  ? ` matching "${searchQuery.trim()}"`
                  : ""}
              </p>
            ) : activeNav === "contact" ? (
              <p className="admin-list-count">
                Showing <strong>{visibleContactMessages.length}</strong>{" "}
                {visibleContactMessages.length === 1 ? "message" : "messages"}{" "}
                in <span>Contact Us Form</span> (
                <strong>{newContactMessagesCount}</strong> new/unread)
                {searchQuery.trim()
                  ? ` matching "${searchQuery.trim()}"`
                  : ""}
              </p>
            ) : (
              <p className="admin-list-count">
                Showing <strong>{visibleDrivers.length}</strong>{" "}
                {visibleDrivers.length === 1 ? "driver" : "drivers"} in{" "}
                <span>{currentMeta.title}</span>
                {searchQuery.trim()
                  ? ` matching "${searchQuery.trim()}"`
                  : ""}
              </p>
            )}

            {(searchQuery.trim() ||
              (activeNav === "daily_cabs" && dailyCabKpiFilter !== "all")) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  if (activeNav === "daily_cabs") {
                    setDailyCabKpiFilter("all");
                  }
                }}
                className="admin-clear-filter-link"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Empty / Loading / Active View Content */}
          {activeNav === "daily_cabs" ? (
            loadingDailyCabs && dailyCabs.length === 0 ? (
              <div className="admin-empty-card">
                <Loader2 size={28} className="admin-spin" />
                <h2>Loading Daily Cabs...</h2>
                <p>Syncing scheduled trips from public.daily_cabs.</p>
              </div>
            ) : visibleDailyCabs.length === 0 ? (
              <div className="admin-empty-card">
                <div className="admin-empty-icon">
                  <CalendarClock size={26} />
                </div>
                <h2>
                  {searchQuery.trim() || dailyCabKpiFilter !== "all"
                    ? "No Daily Cabs Match Your Filter"
                    : currentMeta.emptyTitle}
                </h2>
                <p>
                  {searchQuery.trim() || dailyCabKpiFilter !== "all"
                    ? "Try clearing the search bar or KPI filter to view all scheduled cabs."
                    : currentMeta.emptyDesc}
                </p>
                {(searchQuery.trim() || dailyCabKpiFilter !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDailyCabKpiFilter("all");
                    }}
                    className="admin-empty-reset-btn"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              /* ===================================================
                 VIEW MODE D: DAILY CABS BORDERED SCROLLABLE TABLE
                 =================================================== */
              <div className="admin-table-scroll-container">
                <table className="admin-directory-table">
                  <thead>
                    <tr>
                      <th>Route (From → To)</th>
                      <th>Date &amp; Time</th>
                      <th>Driver Name</th>
                      <th>Yellow Plate &amp; Vehicle</th>
                      <th>Seats</th>
                      <th>Contact</th>
                      <th>Status</th>
                      <th className="is-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleDailyCabs.map((cab) => {
                      const rowId = String(cab.id);
                      const total = Math.max(1, Number(cab.total_seats) || 4);
                      const booked = Math.max(
                        0,
                        Math.min(total, Number(cab.booked_seats) || 0)
                      );
                      const available = Math.max(0, total - booked);
                      const isOpen = cab.status === "open" && available > 0;
                      const isCancelled = cab.status === "cancelled";
                      const cleanPhone = normalizeTenDigitPhone(cab.phone);
                      const cleanWhatsapp =
                        normalizeTenDigitPhone(cab.whatsapp) || cleanPhone;
                      const plateUpper = (
                        cab.taxi_number || "—"
                      ).toUpperCase();
                      const isUpdatingThis =
                        updatingDailyCabId !== null &&
                        String(updatingDailyCabId) === rowId;
                      const isDeletingThis =
                        deletingDailyCabId !== null &&
                        String(deletingDailyCabId) === rowId;

                      return (
                        <tr key={rowId}>
                          {/* 1. Route */}
                          <td>
                            <div className="admin-cab-route-inline">
                              <strong>{cab.from_location || "—"}</strong>
                              <ArrowRight size={14} />
                              <strong>{cab.to_location || "—"}</strong>
                            </div>
                          </td>

                          {/* 2. Date & Time */}
                          <td>
                            <span className="admin-dir-cell-primary">
                              {formatCabDate(cab.travel_date)}
                            </span>
                            <span className="admin-dir-cell-sep">•</span>
                            <span className="admin-dir-cell-muted">
                              {formatCabTime(cab.travel_time)}
                            </span>
                          </td>

                          {/* 3. Driver Name */}
                          <td>
                            <strong className="admin-dir-driver-name">
                              {cab.driver_name || "HP Taxi Driver"}
                            </strong>
                          </td>

                          {/* 4. Yellow Plate & Vehicle */}
                          <td>
                            <div className="admin-cab-plate-veh">
                              <span className="admin-yellow-plate is-compact">
                                <span className="admin-plate-ind">IND</span>
                                <strong>{plateUpper}</strong>
                              </span>
                              <span className="admin-dir-cell-primary">
                                {cab.vehicle_name || "—"}
                              </span>
                            </div>
                          </td>

                          {/* 5. Seats: Booked / Total (Available) */}
                          <td>
                            <span className="admin-dir-cell-primary">
                              {booked} / {total}
                            </span>{" "}
                            <span
                              className={`admin-cab-avail-tag ${
                                available > 0 ? "is-open" : "is-full"
                              }`}
                            >
                              ({available} Empty)
                            </span>
                          </td>

                          {/* 6. Contact */}
                          <td>
                            <div className="admin-contact-phones-inline">
                              {cleanPhone ? (
                                <a
                                  href={`tel:+91${cleanPhone}`}
                                  className="admin-bio-link admin-dir-phone-link"
                                >
                                  +91-{cleanPhone}
                                </a>
                              ) : (
                                <span className="admin-dir-cell-muted">—</span>
                              )}
                              {cleanWhatsapp && (
                                <a
                                  href={buildDailyCabAdminWhatsAppUrl(cab)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-dir-wa-tag admin-wa-clickable"
                                >
                                  WA
                                </a>
                              )}
                            </div>
                          </td>

                          {/* 7. Status */}
                          <td>
                            {isOpen ? (
                              <span className="admin-status-pill is-verified">
                                <CheckCircle2 size={12} />
                                <span>Open</span>
                              </span>
                            ) : isCancelled ? (
                              <span className="admin-status-pill is-rejected">
                                <XCircle size={12} />
                                <span>Cancelled</span>
                              </span>
                            ) : (
                              <span className="admin-status-pill is-pending">
                                <Lock size={12} />
                                <span>All Booked</span>
                              </span>
                            )}
                          </td>

                          {/* 8. Actions */}
                          <td className="is-right">
                            <div className="admin-dir-actions">
                              {cleanPhone && (
                                <a
                                  href={`tel:+91${cleanPhone}`}
                                  className="admin-quick-btn is-call"
                                  title={`Call +91-${cleanPhone}`}
                                >
                                  <PhoneCall size={13} />
                                  <span>Call</span>
                                </a>
                              )}

                              {cleanWhatsapp && (
                                <a
                                  href={buildDailyCabAdminWhatsAppUrl(cab)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-quick-btn is-whatsapp"
                                  title="Message Driver on WhatsApp"
                                >
                                  <MessageCircle size={13} />
                                  <span>WhatsApp</span>
                                </a>
                              )}

                              {isOpen ? (
                                <button
                                  type="button"
                                  disabled={isUpdatingThis}
                                  onClick={() =>
                                    void handleUpdateDailyCabStatus(
                                      cab,
                                      "all_booked"
                                    )
                                  }
                                  className="admin-quick-btn is-close-cab"
                                  title="Mark All Booked & hide from public /daily-cabs"
                                >
                                  {isUpdatingThis ? (
                                    <Loader2 size={13} className="admin-spin" />
                                  ) : (
                                    <Lock size={13} />
                                  )}
                                  <span>Close Booking</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isUpdatingThis}
                                  onClick={() =>
                                    void handleUpdateDailyCabStatus(cab, "open")
                                  }
                                  className="admin-quick-btn is-reopen-cab"
                                  title="Re-open Daily Cab listing"
                                >
                                  {isUpdatingThis ? (
                                    <Loader2 size={13} className="admin-spin" />
                                  ) : (
                                    <RotateCcw size={13} />
                                  )}
                                  <span>Re-open</span>
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={isDeletingThis}
                                onClick={() => setConfirmDeleteDailyCab(cab)}
                                className="admin-quick-btn is-delete"
                                title="Delete Daily Cab listing"
                              >
                                {isDeletingThis ? (
                                  <Loader2 size={13} className="admin-spin" />
                                ) : (
                                  <Trash2 size={13} />
                                )}
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : activeNav === "contact" ? (
            loadingContacts && contactMessages.length === 0 ? (
              <div className="admin-empty-card">
                <Loader2 size={28} className="admin-spin" />
                <h2>Loading Contact Us Submissions...</h2>
                <p>Syncing inquiries from public.contact_messages.</p>
              </div>
            ) : visibleContactMessages.length === 0 ? (
              <div className="admin-empty-card">
                <div className="admin-empty-icon">
                  <Inbox size={26} />
                </div>
                <h2>
                  {searchQuery.trim()
                    ? "No Contact Messages Match Your Search"
                    : currentMeta.emptyTitle}
                </h2>
                <p>
                  {searchQuery.trim()
                    ? "Try clearing the search bar to see all Contact Us submissions."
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
            ) : (
              /* ===================================================
                 VIEW MODE C: CONTACT US FORM SUBMISSIONS TABLE
                 =================================================== */
              <div className="admin-table-scroll-container">
                <table className="admin-directory-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone &amp; WhatsApp</th>
                      <th>Email</th>
                      <th>Message</th>
                      <th>Date &amp; Time</th>
                      <th>Status</th>
                      <th className="is-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleContactMessages.map((msg) => {
                      const rowId = String(msg.id);
                      const fullName =
                        `${msg.first_name || ""} ${msg.last_name || ""}`.trim() ||
                        "Visitor";
                      const cleanPhone = normalizeTenDigitPhone(msg.phone);
                      const cleanWhatsapp =
                        normalizeTenDigitPhone(msg.whatsapp) || cleanPhone;
                      const rawWhatsappEntered = normalizeTenDigitPhone(
                        msg.whatsapp
                      );
                      const msgEmail = msg.email?.trim() || "";
                      const status = resolveContactStatus(msg);
                      const rawMessage = (msg.message || "").trim();
                      const isCabRequest =
                        /^\[CAB REQUEST\]/i.test(rawMessage);
                      const cleanBodyMessage = isCabRequest
                        ? rawMessage.replace(/^\[CAB REQUEST\]\s*/i, "").trim()
                        : rawMessage;
                      const isLongMsg = cleanBodyMessage.length > 130;
                      const isExpanded = Boolean(expandedContactIds[rowId]);
                      const displayMsg =
                        isLongMsg && !isExpanded
                          ? `${cleanBodyMessage.slice(0, 130)}…`
                          : cleanBodyMessage;
                      const isUpdatingThis =
                        updatingContactId !== null &&
                        String(updatingContactId) === rowId;
                      const isDeletingThis =
                        deletingContactId !== null &&
                        String(deletingContactId) === rowId;

                      return (
                        <tr
                          key={rowId}
                          className={`${
                            status === "new" ? "is-unread-contact-row" : ""
                          } ${isCabRequest ? "is-cab-request-row" : ""}`.trim()}
                        >
                          {/* 1. Name */}
                          <td>
                            <div className="admin-dir-driver-cell">
                              <span className="admin-contact-initial">
                                {fullName.charAt(0).toUpperCase()}
                              </span>
                              <strong className="admin-dir-driver-name">
                                {fullName}
                              </strong>
                            </div>
                          </td>

                          {/* 2. Phone & WhatsApp */}
                          <td>
                            <div className="admin-contact-phones-inline">
                              {cleanPhone ? (
                                <a
                                  href={`tel:+91${cleanPhone}`}
                                  className="admin-bio-link admin-dir-phone-link"
                                >
                                  +91-{cleanPhone}
                                </a>
                              ) : (
                                <span className="admin-dir-cell-muted">—</span>
                              )}

                              {rawWhatsappEntered ? (
                                <a
                                  href={`https://wa.me/91${rawWhatsappEntered}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-dir-wa-tag admin-wa-clickable"
                                  title="Open WhatsApp chat"
                                >
                                  WA: +91-{rawWhatsappEntered}
                                </a>
                              ) : cleanPhone ? (
                                <a
                                  href={`https://wa.me/91${cleanPhone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-dir-wa-tag admin-wa-clickable"
                                  title="Open WhatsApp chat"
                                >
                                  WA
                                </a>
                              ) : null}
                            </div>
                          </td>

                          {/* 3. Email */}
                          <td>
                            {msgEmail ? (
                              <a
                                href={`mailto:${msgEmail}`}
                                className="admin-bio-link admin-dir-email-link"
                              >
                                {msgEmail}
                              </a>
                            ) : (
                              <span className="admin-dir-cell-muted">N/A</span>
                            )}
                          </td>

                          {/* 4. Message */}
                          <td className="admin-contact-message-cell">
                            {isCabRequest && (
                              <span className="admin-cab-lead-badge">
                                <Car size={12} />
                                <span>CAB REQUEST LEAD</span>
                              </span>
                            )}
                            <p className="admin-contact-message-text">
                              {displayMsg || "—"}
                            </p>
                            {isLongMsg && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedContactIds((prev) => ({
                                    ...prev,
                                    [rowId]: !isExpanded,
                                  }))
                                }
                                className="admin-contact-expand-btn"
                              >
                                {isExpanded ? "Show less" : "Read full message"}
                              </button>
                            )}
                          </td>

                          {/* 5. Date & Time */}
                          <td>
                            <span className="admin-dir-cell-muted">
                              {formatRegistrationDate(msg.created_at)}
                            </span>
                          </td>

                          {/* 6. Status Pill + Quick Toggle */}
                          <td>
                            <div className="admin-contact-status-cell">
                              {status === "resolved" ? (
                                <span className="admin-status-pill is-verified">
                                  <CheckCircle2 size={12} />
                                  <span>Resolved</span>
                                </span>
                              ) : status === "read" ? (
                                <span className="admin-status-pill is-read">
                                  <Eye size={12} />
                                  <span>Read</span>
                                </span>
                              ) : (
                                <span className="admin-status-pill is-pending">
                                  <Clock size={12} />
                                  <span>New</span>
                                </span>
                              )}

                              {status === "new" && (
                                <button
                                  type="button"
                                  disabled={isUpdatingThis}
                                  onClick={() =>
                                    void handleUpdateContactStatus(msg, "read")
                                  }
                                  className="admin-status-toggle-btn"
                                >
                                  Mark Read
                                </button>
                              )}

                              {status !== "resolved" ? (
                                <button
                                  type="button"
                                  disabled={isUpdatingThis}
                                  onClick={() =>
                                    void handleUpdateContactStatus(
                                      msg,
                                      "resolved"
                                    )
                                  }
                                  className="admin-status-toggle-btn is-resolve"
                                >
                                  Resolved
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isUpdatingThis}
                                  onClick={() =>
                                    void handleUpdateContactStatus(msg, "read")
                                  }
                                  className="admin-status-toggle-btn"
                                >
                                  Reopen
                                </button>
                              )}
                            </div>
                          </td>

                          {/* 7. Actions */}
                          <td className="is-right">
                            <div className="admin-dir-actions">
                              {isCabRequest && (
                                <a
                                  href={buildForwardCabLeadWhatsAppUrl(
                                    rawMessage,
                                    fullName,
                                    cleanPhone
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-quick-btn is-forward-lead"
                                  title="Forward passenger cab lead to a driver or taxi union group on WhatsApp"
                                >
                                  <Share2 size={13} />
                                  <span>Forward Lead on WhatsApp</span>
                                </a>
                              )}

                              {cleanPhone && (
                                <a
                                  href={`tel:+91${cleanPhone}`}
                                  className="admin-quick-btn is-call"
                                  title={`Call +91-${cleanPhone}`}
                                >
                                  <PhoneCall size={13} />
                                  <span>Call</span>
                                </a>
                              )}

                              {cleanWhatsapp && (
                                <a
                                  href={buildContactWhatsAppUrl(msg)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="admin-quick-btn is-whatsapp"
                                  title="Reply on WhatsApp"
                                >
                                  <MessageCircle size={13} />
                                  <span>WhatsApp</span>
                                </a>
                              )}

                              <button
                                type="button"
                                disabled={isDeletingThis}
                                onClick={() => setConfirmDeleteContact(msg)}
                                className="admin-quick-btn is-delete"
                                title={`Delete inquiry from ${fullName}`}
                              >
                                {isDeletingThis ? (
                                  <Loader2 size={13} className="admin-spin" />
                                ) : (
                                  <Trash2 size={13} />
                                )}
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : loadingDrivers && drivers.length === 0 ? (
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
               VIEW MODE B: BORDERED GRID TABLE WITH HORIZONTAL SCROLL
               (Total Taxi Drivers / All Verified Drivers)
               =================================================== */
            <div className="admin-table-scroll-container">
              <table className="admin-directory-table">
                <thead>
                  <tr>
                    <th>Driver</th>
                    <th>Yellow Plate</th>
                    <th>Location &amp; District</th>
                    <th>Vehicle &amp; Experience</th>
                    <th>Phone &amp; WhatsApp</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th className="is-right">Quick Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDrivers.map((driver) => {
                    const cleanPhone = normalizeTenDigitPhone(driver.phone);
                    const cleanWhatsapp =
                      normalizeTenDigitPhone(driver.whatsapp) || cleanPhone;
                    const plateUpper = (
                      driver.taxi_number ||
                      driver.plate_number ||
                      "—"
                    ).toUpperCase();
                    const photoSlots = buildPhotoSlots(driver);
                    const driverEmail = driver.email?.trim() || "";
                    const isDeletingThisRow =
                      deletingId !== null &&
                      String(deletingId) === String(driver.id);

                    return (
                      <tr key={String(driver.id)}>
                        {/* 1. Driver Photo & Name */}
                        <td>
                          <div className="admin-dir-driver-cell">
                            <button
                              type="button"
                              onClick={() =>
                                openPhotoLightbox(driver, photoSlots, "profile")
                              }
                              className="admin-dir-avatar"
                              title="Inspect profile photo"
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
                            <strong className="admin-dir-driver-name">
                              {driver.full_name || "Unnamed Driver"}
                            </strong>
                          </div>
                        </td>

                        {/* 2. Yellow Plate */}
                        <td>
                          <span className="admin-yellow-plate is-compact">
                            <span className="admin-plate-ind">IND</span>
                            <strong>{plateUpper}</strong>
                          </span>
                        </td>

                        {/* 3. Location & District */}
                        <td>
                          <span className="admin-dir-cell-primary">
                            {driver.location || "—"}, {driver.district || "—"}
                          </span>
                        </td>

                        {/* 4. Vehicle & Experience */}
                        <td>
                          <span className="admin-dir-cell-primary">
                            {driver.vehicle_name ||
                              driver.vehicle_model ||
                              "—"}
                          </span>
                          <span className="admin-dir-cell-sep">•</span>
                          <span className="admin-dir-cell-muted">
                            {driver.capacity || "—"} (
                            {driver.experience_years ?? 0} yrs)
                          </span>
                        </td>

                        {/* 5. Phone & WhatsApp */}
                        <td>
                          {cleanPhone ? (
                            <a
                              href={`tel:+91${cleanPhone}`}
                              className="admin-bio-link admin-dir-phone-link"
                            >
                              +91-{cleanPhone}
                            </a>
                          ) : (
                            <span className="admin-dir-cell-muted">—</span>
                          )}
                          {cleanWhatsapp && cleanWhatsapp !== cleanPhone && (
                            <span className="admin-dir-wa-tag">
                              WA: +91-{cleanWhatsapp}
                            </span>
                          )}
                        </td>

                        {/* 6. Email */}
                        <td>
                          {driverEmail ? (
                            <a
                              href={`mailto:${driverEmail}`}
                              className="admin-bio-link admin-dir-email-link"
                            >
                              {driverEmail}
                            </a>
                          ) : (
                            <span className="admin-dir-cell-muted">N/A</span>
                          )}
                        </td>

                        {/* 7. Status Badge */}
                        <td>{renderStatusBadge(driver)}</td>

                        {/* 8. Joined Date */}
                        <td>
                          <span className="admin-dir-cell-muted">
                            {formatShortDate(driver.created_at)}
                          </span>
                        </td>

                        {/* 9. Quick Actions (Single Compact Row) */}
                        <td className="is-right">
                          <div className="admin-dir-actions">
                            {cleanPhone && (
                              <a
                                href={`tel:+91${cleanPhone}`}
                                className="admin-quick-btn is-call"
                                title={`Call +91-${cleanPhone}`}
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
                                title="Send Owner WhatsApp Message"
                              >
                                <MessageCircle size={13} />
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
                              <Images size={13} />
                              <span>Details / Photos</span>
                            </button>

                            <button
                              type="button"
                              disabled={isDeletingThisRow}
                              onClick={() => setConfirmDeleteDriver(driver)}
                              className="admin-quick-btn is-delete"
                              title={`Delete ${driver.full_name || "driver"}`}
                            >
                              {isDeletingThisRow ? (
                                <Loader2 size={13} className="admin-spin" />
                              ) : (
                                <Trash2 size={13} />
                              )}
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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
          PERMANENT DELETE CONFIRMATION MODAL
         ========================================================= */}
      {confirmDeleteDriver && (
        <div
          className="admin-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-delete-confirm-title"
          onClick={() => {
            if (deletingId === null) {
              setConfirmDeleteDriver(null);
            }
          }}
        >
          <div
            className="admin-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-confirm-top-row">
              <div className="admin-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => setConfirmDeleteDriver(null)}
                className="admin-confirm-close-x"
                aria-label="Close confirmation popup"
              >
                <X size={17} />
              </button>
            </div>

            <div className="admin-confirm-head">
              <h2 id="admin-delete-confirm-title">Delete Taxi Driver?</h2>
              <span className="admin-yellow-plate is-compact">
                <span className="admin-plate-ind">IND</span>
                <strong>
                  {(
                    confirmDeleteDriver.taxi_number ||
                    confirmDeleteDriver.plate_number ||
                    "TAXI"
                  ).toUpperCase()}
                </strong>
              </span>
            </div>

            <p className="admin-confirm-desc">
              Are you sure you want to permanently delete{" "}
              <strong>
                {(confirmDeleteDriver.full_name || "Unnamed Driver").trim()} (
                {(
                  confirmDeleteDriver.taxi_number ||
                  confirmDeleteDriver.plate_number ||
                  "N/A"
                )
                  .trim()
                  .toUpperCase()}
                )
              </strong>
              ? This will remove their profile, uploaded photos, and their login
              account from Supabase forever. This action cannot be undone.
            </p>

            <div className="admin-confirm-actions">
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => setConfirmDeleteDriver(null)}
                className="admin-confirm-btn is-cancel"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => void handleConfirmPermanentDelete()}
                className="admin-confirm-btn is-danger"
              >
                {deletingId !== null ? (
                  <>
                    <Loader2 size={15} className="admin-spin" />
                    <span>Deleting Permanently...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    <span>Yes, Delete Permanently</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          DELETE CONTACT MESSAGE CONFIRMATION MODAL
         ========================================================= */}
      {confirmDeleteContact && (
        <div
          className="admin-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-delete-contact-title"
          onClick={() => {
            if (deletingContactId === null) {
              setConfirmDeleteContact(null);
            }
          }}
        >
          <div
            className="admin-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-confirm-top-row">
              <div className="admin-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <button
                type="button"
                disabled={deletingContactId !== null}
                onClick={() => setConfirmDeleteContact(null)}
                className="admin-confirm-close-x"
                aria-label="Close confirmation popup"
              >
                <X size={17} />
              </button>
            </div>

            <div className="admin-confirm-head">
              <h2 id="admin-delete-contact-title">Delete Contact Message?</h2>
            </div>

            <p className="admin-confirm-desc">
              Are you sure you want to permanently delete the Contact Us inquiry
              from{" "}
              <strong>
                {`${confirmDeleteContact.first_name || ""} ${
                  confirmDeleteContact.last_name || ""
                }`.trim() || "this sender"}
              </strong>{" "}
              ({confirmDeleteContact.phone || "No phone"})? This action cannot
              be undone.
            </p>

            <div className="admin-confirm-actions">
              <button
                type="button"
                disabled={deletingContactId !== null}
                onClick={() => setConfirmDeleteContact(null)}
                className="admin-confirm-btn is-cancel"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deletingContactId !== null}
                onClick={() => void handleConfirmDeleteContactMessage()}
                className="admin-confirm-btn is-danger"
              >
                {deletingContactId !== null ? (
                  <>
                    <Loader2 size={15} className="admin-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    <span>Yes, Delete Permanently</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          DELETE DAILY CAB CONFIRMATION MODAL
         ========================================================= */}
      {confirmDeleteDailyCab && (
        <div
          className="admin-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-delete-daily-cab-title"
          onClick={() => {
            if (deletingDailyCabId === null) {
              setConfirmDeleteDailyCab(null);
            }
          }}
        >
          <div
            className="admin-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-confirm-top-row">
              <div className="admin-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <button
                type="button"
                disabled={deletingDailyCabId !== null}
                onClick={() => setConfirmDeleteDailyCab(null)}
                className="admin-confirm-close-x"
                aria-label="Close confirmation popup"
              >
                <X size={17} />
              </button>
            </div>

            <div className="admin-confirm-head">
              <h2 id="admin-delete-daily-cab-title">Delete Daily Cab?</h2>
              <span className="admin-yellow-plate is-compact">
                <span className="admin-plate-ind">IND</span>
                <strong>
                  {(confirmDeleteDailyCab.taxi_number || "TAXI").toUpperCase()}
                </strong>
              </span>
            </div>

            <p className="admin-confirm-desc">
              Are you sure you want to permanently delete the Daily Cab listing{" "}
              <strong>
                {confirmDeleteDailyCab.from_location} →{" "}
                {confirmDeleteDailyCab.to_location}
              </strong>{" "}
              ({formatCabDate(confirmDeleteDailyCab.travel_date)} •{" "}
              {formatCabTime(confirmDeleteDailyCab.travel_time)}) by{" "}
              <strong>
                {confirmDeleteDailyCab.driver_name || "this driver"}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="admin-confirm-actions">
              <button
                type="button"
                disabled={deletingDailyCabId !== null}
                onClick={() => setConfirmDeleteDailyCab(null)}
                className="admin-confirm-btn is-cancel"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deletingDailyCabId !== null}
                onClick={() => void handleConfirmDeleteDailyCabRow()}
                className="admin-confirm-btn is-danger"
              >
                {deletingDailyCabId !== null ? (
                  <>
                    <Loader2 size={15} className="admin-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={15} />
                    <span>Yes, Delete Permanently</span>
                  </>
                )}
              </button>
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
