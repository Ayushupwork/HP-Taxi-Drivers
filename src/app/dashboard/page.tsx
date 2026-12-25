"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Calendar,
  Camera,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  PhoneCall,
  PlusCircle,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  User,
  UserPlus,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import {
  HIMACHAL_DISTRICTS,
  type HimachalDistrictKey,
} from "@/data/drivers";
import {
  supabase,
  isSupabaseConfigured,
  type SupabaseDriverRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./Dashboard.css";

type DashboardTab = "profile" | "edit" | "security";
type PhotoFieldKey =
  | "profile_photo_url"
  | "front_photo_url"
  | "back_photo_url"
  | "interior_photo_url";

interface PendingPhotoUpload {
  file: File;
  previewUrl: string;
}

interface LightboxState {
  photos: { label: string; url: string }[];
  index: number;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const CAPACITY_OPTIONS = [
  "4 Seater",
  "5 Seater",
  "6 Seater",
  "7 Seater",
  "8+ Seater / Tempo Traveller",
];

function sanitizeTenDigits(raw?: string | null): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits.slice(0, 10);
}

function formatDateDisplay(iso?: string | null): string {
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

function getFileExtension(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName === "jpg" || fromName === "jpeg") return "jpg";
  if (fromName === "png") return "png";
  if (fromName === "webp") return "webp";
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

export default function DriverDashboardPage() {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const isHi = lang === "hi";

  // Auth session state
  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Navigation & sidebar state
  const [activeTab, setActiveTab] = useState<DashboardTab>("profile");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Driver listings for this logged-in user
  const [myDrivers, setMyDrivers] = useState<SupabaseDriverRow[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Edit Profile & Photos form state
  const [editForm, setEditForm] = useState({
    full_name: "",
    vehicle_name: "",
    capacity: "4 Seater",
    experience_years: "1",
    union_name: "",
    location: "",
    district: "Mandi" as HimachalDistrictKey,
    phone: "",
    whatsapp: "",
  });
  const [pendingPhotos, setPendingPhotos] = useState<
    Partial<Record<PhotoFieldKey, PendingPhotoUpload>>
  >({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [editBanner, setEditBanner] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  // Account & Security state
  const [newEmail, setNewEmail] = useState("");
  const [updatingEmail, setUpdatingEmail] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [securityBanner, setSecurityBanner] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  // Lightbox modal state
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const objectUrlsRef = useRef<Set<string>>(new Set());
  const photoInputRefs = useRef<Record<PhotoFieldKey, HTMLInputElement | null>>({
    profile_photo_url: null,
    front_photo_url: null,
    back_photo_url: null,
    interior_photo_url: null,
  });

  // Read initial ?tab= query parameter (e.g. from /forgot-password redirect)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam === "edit" || tabParam === "security" || tabParam === "profile") {
      setActiveTab(tabParam);
    }
  }, []);

  // Cleanup preview URLs on unmount
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  // Auth protection: redirect unauthenticated visitors to /login
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setCheckingAuth(false);
      router.replace("/login?next=/dashboard");
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        if (!data.session) {
          router.replace("/login?next=/dashboard");
        } else {
          setSession(data.session);
          setNewEmail(data.session.user.email || "");
        }
        setCheckingAuth(false);
      })
      .catch(() => {
        if (mounted) {
          setCheckingAuth(false);
          router.replace("/login?next=/dashboard");
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      if (!nextSession) {
        setSession(null);
        router.replace("/login?next=/dashboard");
      } else {
        setSession(nextSession);
        setNewEmail(nextSession.user.email || "");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  const activeDriver = myDrivers[selectedIndex] || null;

  // Populate edit form whenever activeDriver changes
  useEffect(() => {
    if (!activeDriver) return;
    const matchedDist =
      HIMACHAL_DISTRICTS.find(
        (d) => d.value.toLowerCase() === (activeDriver.district || "").toLowerCase()
      )?.value || "Mandi";

    setEditForm({
      full_name: activeDriver.full_name || "",
      vehicle_name: activeDriver.vehicle_name || "",
      capacity: activeDriver.capacity || "4 Seater",
      experience_years: String(activeDriver.experience_years ?? 1),
      union_name: activeDriver.union_name || "",
      location: activeDriver.location || "",
      district: matchedDist,
      phone: sanitizeTenDigits(activeDriver.phone),
      whatsapp:
        sanitizeTenDigits(activeDriver.whatsapp) ||
        sanitizeTenDigits(activeDriver.phone),
    });

    // Clear unsaved photo selections when switching active vehicle
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrlsRef.current.clear();
    setPendingPhotos({});
  }, [activeDriver]);

  const fetchDriverRows = useCallback(async (currentSession: Session) => {
    setLoadingProfile(true);
    setProfileError(null);

    try {
      const userId = currentSession.user.id;
      const userEmail = currentSession.user.email || "";

      let { data, error } = await supabase
        .from("drivers")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      // Fallback if created_at ordering or user_id column isn't migrated yet
      if (error && /created_at/i.test(error.message)) {
        const retry = await supabase
          .from("drivers")
          .select("*")
          .eq("user_id", userId);
        data = retry.data;
        error = retry.error;
      }

      if (error && /user_id/i.test(error.message) && userEmail) {
        const byEmail = await supabase
          .from("drivers")
          .select("*")
          .eq("email", userEmail);
        data = byEmail.data;
        error = byEmail.error;
      }

      if (error) {
        setProfileError(error.message);
        setLoadingProfile(false);
        return;
      }

      const rows = (data as SupabaseDriverRow[]) || [];
      setMyDrivers(rows);
      setSelectedIndex((prev) => (prev < rows.length ? prev : 0));
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Could not load your taxi profile."
      );
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      void fetchDriverRows(session);
    }
  }, [session, fetchDriverRows]);

  // Lightbox keyboard handler
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index + 1) % prev.photos.length }
            : null
        );
      }
      if (e.key === "ArrowLeft") {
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
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  const handleSelectPhotoReplacement = (
    field: PhotoFieldKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditBanner(null);

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setEditBanner({
        kind: "error",
        text: isHi
          ? "केवल JPG, PNG या WEBP फ़ोटो चुनें।"
          : "Please upload a JPG, PNG, or WEBP image.",
      });
      e.target.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setEditBanner({
        kind: "error",
        text: isHi
          ? "फ़ोटो का साइज़ 10 MB से कम होना चाहिए।"
          : "Photo size must be under 10 MB.",
      });
      e.target.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    objectUrlsRef.current.add(previewUrl);

    setPendingPhotos((prev) => {
      const old = prev[field];
      if (old) {
        URL.revokeObjectURL(old.previewUrl);
        objectUrlsRef.current.delete(old.previewUrl);
      }
      return {
        ...prev,
        [field]: { file, previewUrl },
      };
    });
  };

  const handleSaveProfileEdits = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeDriver || !session || savingEdit) return;
    setEditBanner(null);

    const cleanName = editForm.full_name.trim();
    const cleanVehicle = editForm.vehicle_name.trim();
    const cleanLocation = editForm.location.trim().replace(/,+$/, "");
    const cleanPhone = sanitizeTenDigits(editForm.phone);
    const cleanWhatsapp =
      sanitizeTenDigits(editForm.whatsapp) || cleanPhone;
    const expYears = Math.max(
      0,
      Math.min(60, Number(editForm.experience_years) || 0)
    );

    if (!cleanName || !cleanVehicle || !cleanLocation) {
      setEditBanner({
        kind: "error",
        text: isHi
          ? "कृपया नाम, गाड़ी का नाम और अपना शहर/गाँव भरें।"
          : "Please fill in your Full Name, Vehicle Name, and Location.",
      });
      return;
    }

    if (cleanPhone.length !== 10) {
      setEditBanner({
        kind: "error",
        text: isHi
          ? "कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।"
          : "Please enter a valid 10-digit phone number.",
      });
      return;
    }

    setSavingEdit(true);

    try {
      const safePlateSlug =
        (activeDriver.taxi_number || "HPTAXI")
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "") || "HPTAXI";
      const timestamp = Date.now();

      const nextUrls: Record<PhotoFieldKey, string | null> = {
        profile_photo_url: activeDriver.profile_photo_url || null,
        front_photo_url: activeDriver.front_photo_url || null,
        back_photo_url: activeDriver.back_photo_url || null,
        interior_photo_url: activeDriver.interior_photo_url || null,
      };

      const slotKindMap: Record<PhotoFieldKey, string> = {
        profile_photo_url: "profile",
        front_photo_url: "front",
        back_photo_url: "back",
        interior_photo_url: "interior",
      };

      // Upload any newly replaced photos in parallel to `driver-photos`
      const pendingEntries = Object.entries(pendingPhotos) as [
        PhotoFieldKey,
        PendingPhotoUpload | undefined
      ][];

      await Promise.all(
        pendingEntries.map(async ([fieldKey, pendingItem]) => {
          if (!pendingItem) return;
          const ext = getFileExtension(pendingItem.file);
          const filePath = `${safePlateSlug}-${slotKindMap[fieldKey]}-${timestamp}.${ext}`;

          const { error: uploadErr } = await supabase.storage
            .from("driver-photos")
            .upload(filePath, pendingItem.file, {
              cacheControl: "3600",
              upsert: false,
              contentType: pendingItem.file.type,
            });

          if (uploadErr) {
            throw new Error(`Photo upload failed: ${uploadErr.message}`);
          }

          const { data: pub } = supabase.storage
            .from("driver-photos")
            .getPublicUrl(filePath);

          nextUrls[fieldKey] = pub.publicUrl;
        })
      );

      // If driver was previously rejected and re-uploaded front/back plate photos,
      // automatically move status back to pending_verification for admin review
      const reuploadedPlate = Boolean(
        pendingPhotos.front_photo_url || pendingPhotos.back_photo_url
      );
      const nextStatus =
        !activeDriver.is_verified &&
        activeDriver.status === "rejected" &&
        reuploadedPlate
          ? "pending_verification"
          : activeDriver.status || "pending_verification";

      const { data: updatedData, error: updateErr } = await supabase
        .from("drivers")
        .update({
          full_name: cleanName,
          vehicle_name: cleanVehicle,
          capacity: editForm.capacity,
          experience_years: expYears,
          union_name: editForm.union_name.trim() || null,
          location: cleanLocation,
          district: editForm.district,
          phone: cleanPhone,
          whatsapp: cleanWhatsapp,
          profile_photo_url: nextUrls.profile_photo_url,
          front_photo_url: nextUrls.front_photo_url,
          back_photo_url: nextUrls.back_photo_url,
          interior_photo_url: nextUrls.interior_photo_url,
          status: nextStatus,
        })
        .eq("id", activeDriver.id)
        .select();

      if (updateErr) {
        throw new Error(updateErr.message);
      }

      if (!updatedData || updatedData.length === 0) {
        throw new Error(
          "Could not save changes (0 rows updated). Ensure the driver self-update RLS policy (`auth.uid() = user_id`) is enabled on public.drivers."
        );
      }

      // Sync auth metadata name & phone so Navbar "Hi, <FirstName>" stays fresh
      await supabase.auth
        .updateUser({
          data: {
            full_name: cleanName,
            phone: cleanPhone,
          },
        })
        .catch(() => undefined);

      const savedRow = updatedData[0] as SupabaseDriverRow;
      setMyDrivers((prev) =>
        prev.map((row) =>
          String(row.id) === String(savedRow.id) ? savedRow : row
        )
      );

      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      objectUrlsRef.current.clear();
      setPendingPhotos({});

      setEditBanner({
        kind: "success",
        text: isHi
          ? "आपकी टैक्सी प्रोफ़ाइल और फ़ोटो सफलतापूर्वक अपडेट हो गई हैं!"
          : "Your taxi profile and photos have been updated successfully!",
      });
    } catch (err) {
      setEditBanner({
        kind: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to save profile updates.",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session || updatingEmail) return;
    setSecurityBanner(null);

    const trimmed = newEmail.trim();
    if (!trimmed || trimmed === session.user.email) {
      setSecurityBanner({
        kind: "error",
        text: isHi
          ? "कृपया नया ईमेल पता दर्ज करें।"
          : "Please enter a new email address different from your current one.",
      });
      return;
    }

    setUpdatingEmail(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: trimmed });
      if (error) {
        setSecurityBanner({ kind: "error", text: error.message });
      } else {
        if (activeDriver) {
          await supabase
            .from("drivers")
            .update({ email: trimmed })
            .eq("id", activeDriver.id);
        }
        setSecurityBanner({
          kind: "success",
          text: isHi
            ? `ईमेल अपडेट लिंक ${trimmed} पर भेजा गया है। कृपया पुष्टि करें।`
            : `Confirmation sent to ${trimmed}. Please click the link in your inbox to complete the email change.`,
        });
      }
    } catch (err) {
      setSecurityBanner({
        kind: "error",
        text: err instanceof Error ? err.message : "Could not update email.",
      });
    } finally {
      setUpdatingEmail(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!session || updatingPassword) return;
    setSecurityBanner(null);

    if (newPassword.length < 6) {
      setSecurityBanner({
        kind: "error",
        text: isHi
          ? "नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
          : "New password must be at least 6 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityBanner({
        kind: "error",
        text: isHi
          ? "दोनों पासवर्ड एक समान नहीं हैं।"
          : "New password and confirmation do not match.",
      });
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        setSecurityBanner({ kind: "error", text: error.message });
      } else {
        setNewPassword("");
        setConfirmPassword("");
        setSecurityBanner({
          kind: "success",
          text: isHi
            ? "आपका पासवर्ड सफलतापूर्वक बदल दिया गया है!"
            : "Your password has been updated successfully!",
        });
      }
    } catch (err) {
      setSecurityBanner({
        kind: "error",
        text: err instanceof Error ? err.message : "Could not update password.",
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (checkingAuth || !session) {
    return (
      <div className="dash-loading-screen">
        <div className="dash-loading-card">
          <Loader2 size={24} className="dash-spin" />
          <span>
            {isHi
              ? "ड्राइवर डैशबोर्ड लोड हो रहा है..."
              : "Loading Driver Dashboard..."}
          </span>
        </div>
      </div>
    );
  }

  const userDisplayName =
    (session.user.user_metadata?.full_name as string | undefined)?.trim() ||
    activeDriver?.full_name ||
    (session.user.email || "Driver").split("@")[0];

  const isVerified = Boolean(activeDriver?.is_verified);
  const isRejected = !isVerified && activeDriver?.status === "rejected";

  const photoDefinitions: {
    key: PhotoFieldKey;
    labelEn: string;
    labelHi: string;
  }[] = [
    {
      key: "profile_photo_url",
      labelEn: "Profile Photo",
      labelHi: "प्रोफ़ाइल फ़ोटो",
    },
    {
      key: "front_photo_url",
      labelEn: "Front Yellow Plate",
      labelHi: "आगे की पीली प्लेट",
    },
    {
      key: "back_photo_url",
      labelEn: "Back Yellow Plate",
      labelHi: "पीछे की पीली प्लेट",
    },
    {
      key: "interior_photo_url",
      labelEn: "Cabin Interior",
      labelHi: "अंदर की फ़ोटो",
    },
  ];

  const openLightboxAt = (clickedKey: PhotoFieldKey) => {
    if (!activeDriver) return;
    const available = photoDefinitions
      .map((def) => ({
        key: def.key,
        label: isHi ? def.labelHi : def.labelEn,
        url: activeDriver[def.key] || null,
      }))
      .filter(
        (item): item is { key: PhotoFieldKey; label: string; url: string } =>
          Boolean(item.url)
      );

    if (available.length === 0) return;
    const idx = Math.max(
      0,
      available.findIndex((a) => a.key === clickedKey)
    );
    setLightbox({
      photos: available.map((a) => ({ label: a.label, url: a.url })),
      index: idx,
    });
  };

  return (
    <div className="dash-saas-layout">
      {sidebarOpen && (
        <div
          className="dash-sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* =====================================================
          LEFT SIDEBAR (264px Fixed Desktop, Drawer on Mobile)
         ===================================================== */}
      <aside className={`dash-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="dash-sidebar-accent" />

        <div className="dash-sidebar-brand">
          <Link href="/" className="dash-brand-link" title="Back to Homepage">
            <div className="dash-brand-logo">
              <img src="/images/logo.webp" alt="HP Taxi Drivers" />
            </div>
            <div className="dash-brand-text">
              <strong>HP Taxi Drivers</strong>
              <span>{isHi ? "मुख्य वेबसाइट ↗" : "Back to Website ↗"}</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="dash-sidebar-close"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="dash-sidebar-section-lbl">
          {isHi ? "ड्राइवर डैशबोर्ड" : "DRIVER SELF-SERVICE"}
        </div>

        <nav className="dash-sidebar-nav">
          <button
            type="button"
            onClick={() => {
              setActiveTab("profile");
              setSidebarOpen(false);
            }}
            className={`dash-nav-item ${
              activeTab === "profile" ? "is-active" : ""
            }`}
          >
            <span className="dash-nav-icon">
              <Car size={17} />
            </span>
            <span className="dash-nav-copy">
              <strong>{isHi ? "मेरी टैक्सी प्रोफ़ाइल" : "My Taxi Profile"}</strong>
              <small>
                {isHi ? "स्थिति और विवरण देखें" : "Verification & listing"}
              </small>
            </span>
            <span
              className={`dash-nav-pill ${
                !activeDriver
                  ? "is-setup"
                  : isVerified
                  ? "is-verified"
                  : isRejected
                  ? "is-rejected"
                  : "is-pending"
              }`}
            >
              {!activeDriver
                ? isHi
                  ? "नया"
                  : "New"
                : isVerified
                ? "Live"
                : isRejected
                ? "Fix"
                : isHi
                ? "जांच में"
                : "Pending"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("edit");
              setSidebarOpen(false);
            }}
            className={`dash-nav-item ${
              activeTab === "edit" ? "is-active" : ""
            }`}
          >
            <span className="dash-nav-icon">
              <Edit3 size={17} />
            </span>
            <span className="dash-nav-copy">
              <strong>
                {isHi ? "प्रोफ़ाइल व फ़ोटो बदलें" : "Edit Profile & Photos"}
              </strong>
              <small>
                {isHi ? "नंबर, गाड़ी व 4 फ़ोटो" : "Phone, vehicle & 4 photos"}
              </small>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("security");
              setSidebarOpen(false);
            }}
            className={`dash-nav-item ${
              activeTab === "security" ? "is-active" : ""
            }`}
          >
            <span className="dash-nav-icon">
              <KeyRound size={17} />
            </span>
            <span className="dash-nav-copy">
              <strong>
                {isHi ? "अकाउंट व पासवर्ड" : "Account & Security"}
              </strong>
              <small>
                {isHi ? "ईमेल, पासवर्ड व लॉगआउट" : "Email, password & sign out"}
              </small>
            </span>
          </button>
        </nav>

        <div className="dash-sidebar-footer">
          <div className="dash-driver-badge">
            <div className="dash-driver-initial">
              {userDisplayName.charAt(0).toUpperCase()}
            </div>
            <div className="dash-driver-meta">
              <strong title={userDisplayName}>{userDisplayName}</strong>
              <span title={session.user.email || ""}>
                {session.user.email}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="dash-sidebar-signout"
          >
            <LogOut size={15} />
            <span>{isHi ? "लॉगआउट करें" : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      {/* =====================================================
          RIGHT CONTENT WORKSPACE
         ===================================================== */}
      <div className="dash-workspace">
        <header className="dash-header">
          <div className="dash-header-left">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="dash-hamburger"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <div className="dash-header-titles">
              <h1>
                {activeTab === "profile"
                  ? isHi
                    ? "मेरी टैक्सी प्रोफ़ाइल"
                    : "My Taxi Profile"
                  : activeTab === "edit"
                  ? isHi
                    ? "प्रोफ़ाइल व फ़ोटो अपडेट करें"
                    : "Edit Profile & Photos"
                  : isHi
                  ? "अकाउंट और सुरक्षा सेटिंग्स"
                  : "Account & Security Settings"}
              </h1>
              <p>
                {isHi
                  ? `नमस्ते, ${userDisplayName} — hptaxidriver.com ड्राइवर पोर्टल`
                  : `Hi, ${userDisplayName} — Manage your Himachal taxi listing`}
              </p>
            </div>
          </div>

          <div className="dash-header-actions">
            <button
              type="button"
              onClick={() => setLang(isHi ? "en" : "hi")}
              className="dash-header-btn is-lang"
            >
              <Languages size={15} />
              <span>{isHi ? "EN" : "हिंदी"}</span>
            </button>

            <button
              type="button"
              onClick={() => void fetchDriverRows(session)}
              disabled={loadingProfile}
              className="dash-header-btn"
              title="Refresh profile"
            >
              <RefreshCw
                size={15}
                className={loadingProfile ? "dash-spin" : ""}
              />
              <span>{isHi ? "रीफ़्रेश" : "Refresh"}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="dash-header-btn is-dark"
            >
              <LogOut size={15} />
              <span>{isHi ? "लॉगआउट" : "Sign Out"}</span>
            </button>
          </div>
        </header>

        <main className="dash-body">
          {profileError && (
            <div className="dash-alert is-error" role="alert">
              <AlertTriangle size={17} />
              <span>{profileError}</span>
            </div>
          )}

          {/* Vehicle Switcher if driver registered more than 1 taxi */}
          {myDrivers.length > 1 && activeTab !== "security" && (
            <div className="dash-vehicles-bar">
              <span className="dash-vehicles-lbl">
                {isHi ? "आपकी टैक्सियाँ:" : "Your Vehicles:"}
              </span>
              <div className="dash-vehicles-pills">
                {myDrivers.map((d, idx) => (
                  <button
                    key={String(d.id)}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className={`dash-vehicle-pill ${
                      idx === selectedIndex ? "is-active" : ""
                    }`}
                  >
                    {(d.taxi_number || "Taxi").toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* =================================================
              TAB 1: MY TAXI PROFILE
             ================================================= */}
          {activeTab === "profile" && (
            <>
              {loadingProfile ? (
                <div className="dash-empty-card">
                  <Loader2 size={28} className="dash-spin" />
                  <h2>
                    {isHi
                      ? "आपकी प्रोफ़ाइल लोड हो रही है..."
                      : "Loading your taxi profile..."}
                  </h2>
                </div>
              ) : !activeDriver ? (
                /* Driver has NOT submitted their taxi profile yet */
                <div className="dash-onboarding-card">
                  <div className="dash-onboarding-icon">
                    <Car size={28} />
                  </div>
                  <span className="dash-onboarding-pill">
                    {isHi ? "अगला आवश्यक कदम" : "Step 2 — Complete Listing"}
                  </span>
                  <h2>
                    {isHi
                      ? "अपनी टैक्सी प्रोफ़ाइल रजिस्टर करें (100% फ्री)"
                      : "Register Your Yellow-Plate Taxi Profile"}
                  </h2>
                  <p>
                    {isHi
                      ? "आपका ड्राइवर लॉगिन तैयार है! अब अपनी पीली नंबर प्लेट टैक्सी की जानकारी और 4 फ़ोटो अपलोड करें ताकि यात्री सीधे आपको कॉल और व्हाट्सएप कर सकें।"
                      : "Your Driver Account is active! Submit your yellow commercial plate details and 4 verification photos so passengers across Himachal Pradesh can call or WhatsApp you directly with 0% commission."}
                  </p>

                  <Link href="/register" className="dash-primary-cta">
                    <UserPlus size={18} />
                    <span>
                      {isHi
                        ? "Create Taxi Driver Account (टैक्सी जोड़ें)"
                        : "Create Taxi Driver Account"}
                    </span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                /* Driver HAS submitted their taxi profile */
                <div className="dash-stack">
                  {/* Status Callout Banner */}
                  {isVerified ? (
                    <div className="dash-status-banner is-verified">
                      <div className="dash-status-banner-text">
                        <CheckCircle2 size={20} />
                        <div>
                          <strong>
                            {isHi
                              ? "बधाई हो! आपकी टैक्सी प्रोफ़ाइल सत्यापित और लाइव है"
                              : "Verified Live on hptaxidriver.com!"}
                          </strong>
                          <p>
                            {isHi
                              ? "यात्री अब डायरेक्टरी में आपका नंबर देख सकते हैं और सीधे कॉल या व्हाट्सएप कर सकते हैं।"
                              : "Passengers can find your profile in the Himachal directory and contact you directly."}
                          </p>
                        </div>
                      </div>
                      <Link
                        href={`/drivers/${activeDriver.id}`}
                        className="dash-banner-btn"
                      >
                        <span>{isHi ? "लाइव प्रोफ़ाइल देखें" : "View Public Profile"}</span>
                        <ExternalLink size={14} />
                      </Link>
                    </div>
                  ) : isRejected ? (
                    <div className="dash-status-banner is-rejected">
                      <div className="dash-status-banner-text">
                        <ShieldAlert size={20} />
                        <div>
                          <strong>
                            {isHi
                              ? "कृपया साफ़ पीली नंबर प्लेट फ़ोटो दोबारा अपलोड करें"
                              : "Action Needed: Clear Yellow-Plate Photo Required"}
                          </strong>
                          <p>
                            {isHi
                              ? "आपकी फ़ोटो में पीली नंबर प्लेट साफ़ दिखाई नहीं दे रही थी। कृपया नीचे बटन दबाकर आगे और पीछे की साफ़ फ़ोटो अपडेट करें।"
                              : "Please re-upload clear front and back photos showing your yellow commercial number plate so Admin can approve your listing."}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("edit")}
                        className="dash-banner-btn is-danger"
                      >
                        <Camera size={14} />
                        <span>{isHi ? "फ़ोटो अपडेट करें" : "Re-upload Photos"}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="dash-status-banner is-pending">
                      <div className="dash-status-banner-text">
                        <Clock size={20} />
                        <div>
                          <strong>
                            {isHi
                              ? "आपका आवेदन सत्यापन (Pending Review) में है"
                              : "Application Under Pending Review"}
                          </strong>
                          <p>
                            {isHi
                              ? "हमारी टीम आपकी पीली नंबर प्लेट फ़ोटो की जांच कर रही है। सत्यापित होते ही आपकी प्रोफ़ाइल लाइव हो जाएगी।"
                              : "Our Super Admin team is verifying your yellow-plate photos. Your profile will go live automatically once approved."}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Main Profile Card */}
                  <section className="dash-card">
                    <div className="dash-profile-head">
                      <div className="dash-profile-identity">
                        <button
                          type="button"
                          onClick={() => openLightboxAt("profile_photo_url")}
                          className="dash-avatar"
                        >
                          {activeDriver.profile_photo_url ? (
                            <img
                              src={activeDriver.profile_photo_url}
                              alt={activeDriver.full_name}
                            />
                          ) : (
                            <span>
                              {(activeDriver.full_name || "D")
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                          )}
                        </button>

                        <div>
                          <div className="dash-name-plate-row">
                            <h2>{activeDriver.full_name}</h2>
                            <span className="dash-yellow-plate">
                              <span className="dash-plate-ind">IND</span>
                              <strong>
                                {(activeDriver.taxi_number || "—").toUpperCase()}
                              </strong>
                            </span>
                          </div>
                          <p className="dash-sub-loc">
                            <MapPin size={14} />
                            <span>
                              {activeDriver.location}, {activeDriver.district}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="dash-head-right">
                        {isVerified ? (
                          <span className="dash-status-pill is-verified">
                            <CheckCircle2 size={13} />
                            <span>{isHi ? "सत्यापित • लाइव" : "Verified Live"}</span>
                          </span>
                        ) : isRejected ? (
                          <span className="dash-status-pill is-rejected">
                            <ShieldAlert size={13} />
                            <span>{isHi ? "अस्वीकृत (फ़ोटो बदलें)" : "Rejected"}</span>
                          </span>
                        ) : (
                          <span className="dash-status-pill is-pending">
                            <Clock size={13} />
                            <span>{isHi ? "सत्यापन लंबित" : "Pending Review"}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 8-Item Biodata Grid */}
                    <div className="dash-biodata-grid">
                      <div className="dash-bio-box">
                        <span>
                          <Car size={13} /> {isHi ? "गाड़ी व सीटें" : "Vehicle & Capacity"}
                        </span>
                        <strong>
                          {activeDriver.vehicle_name} • {activeDriver.capacity}
                        </strong>
                      </div>

                      <div className="dash-bio-box">
                        <span>
                          <Award size={13} /> {isHi ? "पहाड़ी अनुभव" : "Experience"}
                        </span>
                        <strong>
                          {activeDriver.experience_years ?? 0}{" "}
                          {isHi ? "वर्ष" : "Years"}
                        </strong>
                      </div>

                      <div className="dash-bio-box">
                        <span>
                          <Users size={13} /> {isHi ? "टैक्सी यूनियन" : "Taxi Union"}
                        </span>
                        <strong>
                          {activeDriver.union_name?.trim() ||
                            (isHi ? "स्वतंत्र / कोई नहीं" : "Independent / None")}
                        </strong>
                      </div>

                      <div className="dash-bio-box">
                        <span>
                          <MapPin size={13} />{" "}
                          {isHi ? "शहर / ज़िला" : "Location & District"}
                        </span>
                        <strong>
                          {activeDriver.location}, {activeDriver.district}
                        </strong>
                      </div>

                      <div className="dash-bio-box">
                        <span>
                          <PhoneCall size={13} /> {isHi ? "मोबाइल नंबर" : "Phone"}
                        </span>
                        <strong>
                          +91-{sanitizeTenDigits(activeDriver.phone) || "—"}
                        </strong>
                      </div>

                      <div className="dash-bio-box">
                        <span>
                          <MessageCircle size={13} />{" "}
                          {isHi ? "व्हाट्सएप" : "WhatsApp"}
                        </span>
                        <strong>
                          +91-
                          {sanitizeTenDigits(activeDriver.whatsapp) ||
                            sanitizeTenDigits(activeDriver.phone) ||
                            "—"}
                        </strong>
                      </div>

                      <div className="dash-bio-box">
                        <span>
                          <Mail size={13} /> {isHi ? "ईमेल" : "Email"}
                        </span>
                        <strong>
                          {activeDriver.email || session.user.email || "—"}
                        </strong>
                      </div>

                      <div className="dash-bio-box">
                        <span>
                          <Calendar size={13} />{" "}
                          {isHi ? "पंजीकरण तिथि" : "Registered On"}
                        </span>
                        <strong>
                          {formatDateDisplay(activeDriver.created_at)}
                        </strong>
                      </div>
                    </div>

                    {/* All 4 Verification Photos */}
                    <div className="dash-photos-block">
                      <h3>
                        {isHi
                          ? "अपलोड की गई 4 सत्यापन फ़ोटो (बड़ा देखने के लिए क्लिक करें)"
                          : "Uploaded 4 Verification Photos (Tap any photo to inspect)"}
                      </h3>
                      <div className="dash-photos-grid">
                        {photoDefinitions.map((def) => {
                          const url = activeDriver[def.key];
                          return url ? (
                            <button
                              key={def.key}
                              type="button"
                              onClick={() => openLightboxAt(def.key)}
                              className="dash-photo-card"
                            >
                              <div className="dash-photo-aspect">
                                <img
                                  src={url}
                                  alt={isHi ? def.labelHi : def.labelEn}
                                />
                                <span className="dash-photo-zoom">
                                  <ZoomIn size={12} />
                                </span>
                              </div>
                              <span>{isHi ? def.labelHi : def.labelEn}</span>
                            </button>
                          ) : (
                            <div
                              key={def.key}
                              className="dash-photo-card is-empty"
                            >
                              <div className="dash-photo-aspect is-empty">
                                <span>{isHi ? "फ़ोटो नहीं" : "No Photo"}</span>
                              </div>
                              <span>{isHi ? def.labelHi : def.labelEn}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="dash-card-footer">
                      <button
                        type="button"
                        onClick={() => setActiveTab("edit")}
                        className="dash-btn-primary"
                      >
                        <Edit3 size={15} />
                        <span>
                          {isHi
                            ? "जानकारी व फ़ोटो एडिट करें"
                            : "Edit Profile & Photos"}
                        </span>
                      </button>

                      <Link href="/register" className="dash-btn-secondary">
                        <PlusCircle size={15} />
                        <span>
                          {isHi ? "एक और टैक्सी जोड़ें" : "Add Another Taxi"}
                        </span>
                      </Link>
                    </div>
                  </section>
                </div>
              )}
            </>
          )}

          {/* =================================================
              TAB 2: EDIT PROFILE & PHOTOS
             ================================================= */}
          {activeTab === "edit" && (
            <>
              {!activeDriver ? (
                <div className="dash-onboarding-card">
                  <div className="dash-onboarding-icon">
                    <Car size={28} />
                  </div>
                  <h2>
                    {isHi
                      ? "एडिट करने से पहले अपनी टैक्सी प्रोफ़ाइल बनाएं"
                      : "No Taxi Profile Created Yet"}
                  </h2>
                  <p>
                    {isHi
                      ? "पहले अपनी पीली प्लेट टैक्सी रजिस्टर करें, उसके बाद आप यहाँ से कभी भी विवरण और फ़ोटो बदल सकेंगे।"
                      : "Register your yellow-plate taxi first, then you can edit all details and photos anytime from here."}
                  </p>
                  <Link href="/register" className="dash-primary-cta">
                    <UserPlus size={17} />
                    <span>Create Taxi Driver Account</span>
                  </Link>
                </div>
              ) : (
                <section className="dash-card">
                  <div className="dash-section-head">
                    <div>
                      <h2>
                        {isHi
                          ? "अपनी टैक्सी प्रोफ़ाइल व फ़ोटो अपडेट करें"
                          : "Update Taxi Details & Verification Photos"}
                      </h2>
                      <p>
                        {isHi
                          ? `गाड़ी नंबर: ${(activeDriver.taxi_number || "").toUpperCase()} — बदलाव तुरंत आपकी प्रोफ़ाइल में सेव हो जाएंगे।`
                          : `Editing listing for ${(activeDriver.taxi_number || "").toUpperCase()}`}
                      </p>
                    </div>
                    <span className="dash-yellow-plate">
                      <span className="dash-plate-ind">IND</span>
                      <strong>
                        {(activeDriver.taxi_number || "—").toUpperCase()}
                      </strong>
                    </span>
                  </div>

                  {editBanner && (
                    <div
                      className={`dash-alert ${
                        editBanner.kind === "success"
                          ? "is-success"
                          : "is-error"
                      }`}
                      role="status"
                    >
                      {editBanner.kind === "success" ? (
                        <CheckCircle2 size={17} />
                      ) : (
                        <AlertTriangle size={17} />
                      )}
                      <span>{editBanner.text}</span>
                    </div>
                  )}

                  <form
                    onSubmit={handleSaveProfileEdits}
                    className="dash-edit-form"
                  >
                    <div className="dash-form-grid">
                      <div className="dash-field">
                        <label htmlFor="edit-name">
                          <User size={14} />
                          <span>{isHi ? "पूरा नाम *" : "Full Name *"}</span>
                        </label>
                        <input
                          id="edit-name"
                          type="text"
                          required
                          value={editForm.full_name}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              full_name: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="dash-field">
                        <label htmlFor="edit-vehicle">
                          <Car size={14} />
                          <span>{isHi ? "गाड़ी का नाम *" : "Vehicle Model *"}</span>
                        </label>
                        <input
                          id="edit-vehicle"
                          type="text"
                          required
                          value={editForm.vehicle_name}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              vehicle_name: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="dash-field">
                        <label htmlFor="edit-capacity">
                          <Users size={14} />
                          <span>{isHi ? "सीट क्षमता *" : "Seating Capacity *"}</span>
                        </label>
                        <div className="dash-select-box">
                          <select
                            id="edit-capacity"
                            value={editForm.capacity}
                            onChange={(e) =>
                              setEditForm((p) => ({
                                ...p,
                                capacity: e.target.value,
                              }))
                            }
                          >
                            {CAPACITY_OPTIONS.map((cap) => (
                              <option key={cap} value={cap}>
                                {cap}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={15} />
                        </div>
                      </div>

                      <div className="dash-field">
                        <label htmlFor="edit-exp">
                          <Award size={14} />
                          <span>
                            {isHi ? "अनुभव (वर्ष) *" : "Driving Experience (Years) *"}
                          </span>
                        </label>
                        <input
                          id="edit-exp"
                          type="number"
                          min={0}
                          max={60}
                          required
                          value={editForm.experience_years}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              experience_years: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="dash-field">
                        <label htmlFor="edit-location">
                          <MapPin size={14} />
                          <span>
                            {isHi ? "गाँव / शहर / तहसील *" : "Village / Town *"}
                          </span>
                        </label>
                        <input
                          id="edit-location"
                          type="text"
                          required
                          value={editForm.location}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              location: e.target.value,
                            }))
                          }
                        />
                      </div>

                      <div className="dash-field">
                        <label htmlFor="edit-district">
                          <MapPin size={14} />
                          <span>{isHi ? "ज़िला *" : "District *"}</span>
                        </label>
                        <div className="dash-select-box">
                          <select
                            id="edit-district"
                            value={editForm.district}
                            onChange={(e) =>
                              setEditForm((p) => ({
                                ...p,
                                district: e.target.value as HimachalDistrictKey,
                              }))
                            }
                          >
                            {HIMACHAL_DISTRICTS.map((dist) => (
                              <option key={dist.value} value={dist.value}>
                                {dist.label[lang]}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={15} />
                        </div>
                      </div>

                      <div className="dash-field">
                        <label htmlFor="edit-phone">
                          <PhoneCall size={14} />
                          <span>
                            {isHi ? "कॉलिंग मोबाइल नंबर *" : "Phone Number (+91) *"}
                          </span>
                        </label>
                        <input
                          id="edit-phone"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          required
                          value={editForm.phone}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              phone: sanitizeTenDigits(e.target.value),
                            }))
                          }
                        />
                      </div>

                      <div className="dash-field">
                        <label htmlFor="edit-whatsapp">
                          <MessageCircle size={14} />
                          <span>
                            {isHi ? "व्हाट्सएप नंबर (+91)" : "WhatsApp Number (+91)"}
                          </span>
                        </label>
                        <input
                          id="edit-whatsapp"
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={editForm.whatsapp}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              whatsapp: sanitizeTenDigits(e.target.value),
                            }))
                          }
                        />
                      </div>

                      <div className="dash-field is-full">
                        <label htmlFor="edit-union">
                          <ShieldCheck size={14} />
                          <span>
                            {isHi
                              ? "टैक्सी यूनियन का नाम (वैकल्पिक)"
                              : "Taxi Union Name (Optional)"}
                          </span>
                        </label>
                        <input
                          id="edit-union"
                          type="text"
                          value={editForm.union_name}
                          onChange={(e) =>
                            setEditForm((p) => ({
                              ...p,
                              union_name: e.target.value,
                            }))
                          }
                          placeholder={
                            isHi
                              ? "जैसे: हिमालयन टैक्सी यूनियन मनाली"
                              : "e.g., Sarkaghat Taxi Operators Union"
                          }
                        />
                      </div>
                    </div>

                    {/* Re-upload Any of the 4 Photos */}
                    <div className="dash-reupload-section">
                      <h3>
                        {isHi
                          ? "फ़ोटो बदलें / री-अपलोड करें (JPG, PNG, WEBP)"
                          : "Replace / Re-upload Any of Your 4 Photos"}
                      </h3>

                      <div className="dash-reupload-grid">
                        {photoDefinitions.map((def) => {
                          const pending = pendingPhotos[def.key];
                          const previewSrc =
                            pending?.previewUrl || activeDriver[def.key] || "";

                          return (
                            <div
                              key={def.key}
                              className={`dash-reupload-box ${
                                pending ? "is-staged" : ""
                              }`}
                            >
                              <input
                                ref={(el) => {
                                  photoInputRefs.current[def.key] = el;
                                }}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) =>
                                  handleSelectPhotoReplacement(def.key, e)
                                }
                                className="dash-hidden-file"
                              />

                              <div className="dash-reupload-preview">
                                {previewSrc ? (
                                  <img
                                    src={previewSrc}
                                    alt={isHi ? def.labelHi : def.labelEn}
                                  />
                                ) : (
                                  <span>{isHi ? "फ़ोटो नहीं" : "No Photo"}</span>
                                )}
                                {pending && (
                                  <span className="dash-staged-badge">
                                    {isHi ? "नई फ़ोटो चुनी गई" : "New Photo Ready"}
                                  </span>
                                )}
                              </div>

                              <strong className="dash-reupload-lbl">
                                {isHi ? def.labelHi : def.labelEn}
                              </strong>

                              <button
                                type="button"
                                onClick={() =>
                                  photoInputRefs.current[def.key]?.click()
                                }
                                className="dash-reupload-btn"
                              >
                                <Camera size={13} />
                                <span>
                                  {isHi ? "नई फ़ोटो चुनें" : "Change Photo"}
                                </span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="dash-save-row">
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="dash-btn-primary"
                      >
                        {savingEdit ? (
                          <>
                            <Loader2 size={16} className="dash-spin" />
                            <span>
                              {isHi ? "सेव हो रहा है..." : "Uploading & Saving..."}
                            </span>
                          </>
                        ) : (
                          <>
                            <Save size={16} />
                            <span>
                              {isHi ? "बदलाव सेव करें" : "Save Profile & Photos"}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </section>
              )}
            </>
          )}

          {/* =================================================
              TAB 3: ACCOUNT & SECURITY SETTINGS
             ================================================= */}
          {activeTab === "security" && (
            <div className="dash-stack">
              {securityBanner && (
                <div
                  className={`dash-alert ${
                    securityBanner.kind === "success"
                      ? "is-success"
                      : "is-error"
                  }`}
                  role="status"
                >
                  {securityBanner.kind === "success" ? (
                    <CheckCircle2 size={17} />
                  ) : (
                    <AlertTriangle size={17} />
                  )}
                  <span>{securityBanner.text}</span>
                </div>
              )}

              {/* Update Email Card */}
              <section className="dash-card">
                <div className="dash-section-head">
                  <div>
                    <h2>{isHi ? "लॉगिन ईमेल अपडेट करें" : "Update Email Address"}</h2>
                    <p>
                      {isHi
                        ? `वर्तमान ईमेल: ${session.user.email}`
                        : `Current signed-in email: ${session.user.email}`}
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleUpdateEmail}
                  className="dash-security-form"
                >
                  <div className="dash-field">
                    <label htmlFor="sec-email">
                      <Mail size={14} />
                      <span>{isHi ? "नया ईमेल पता" : "New Email Address"}</span>
                    </label>
                    <input
                      id="sec-email"
                      type="email"
                      required
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={updatingEmail}
                    className="dash-btn-primary"
                  >
                    {updatingEmail ? (
                      <>
                        <Loader2 size={15} className="dash-spin" />
                        <span>{isHi ? "अपडेट हो रहा है..." : "Updating..."}</span>
                      </>
                    ) : (
                      <>
                        <Mail size={15} />
                        <span>{isHi ? "ईमेल बदलें" : "Update Email"}</span>
                      </>
                    )}
                  </button>
                </form>
              </section>

              {/* Update Password Card */}
              <section className="dash-card">
                <div className="dash-section-head">
                  <div>
                    <h2>{isHi ? "पासवर्ड बदलें" : "Change Password"}</h2>
                    <p>
                      {isHi
                        ? "अपने ड्राइवर अकाउंट के लिए नया सुरक्षित पासवर्ड सेट करें।"
                        : "Choose a strong password of at least 6 characters."}
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleUpdatePassword}
                  className="dash-security-form"
                >
                  <div className="dash-form-grid">
                    <div className="dash-field">
                      <label htmlFor="sec-new-pwd">
                        <Lock size={14} />
                        <span>{isHi ? "नया पासवर्ड" : "New Password"}</span>
                      </label>
                      <div className="dash-pwd-box">
                        <input
                          id="sec-new-pwd"
                          type={showNewPwd ? "text" : "password"}
                          required
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder={
                            isHi ? "कम से कम 6 अक्षर" : "Minimum 6 characters"
                          }
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPwd((p) => !p)}
                          className="dash-pwd-eye"
                          aria-label="Toggle password visibility"
                        >
                          {showNewPwd ? (
                            <EyeOff size={15} />
                          ) : (
                            <Eye size={15} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="dash-field">
                      <label htmlFor="sec-confirm-pwd">
                        <Lock size={14} />
                        <span>
                          {isHi
                            ? "नया पासवर्ड दोबारा लिखें"
                            : "Confirm New Password"}
                        </span>
                      </label>
                      <input
                        id="sec-confirm-pwd"
                        type={showNewPwd ? "text" : "password"}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={
                          isHi ? "पासवर्ड की पुष्टि करें" : "Re-enter password"
                        }
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={updatingPassword}
                    className="dash-btn-primary"
                  >
                    {updatingPassword ? (
                      <>
                        <Loader2 size={15} className="dash-spin" />
                        <span>{isHi ? "सेव हो रहा है..." : "Updating..."}</span>
                      </>
                    ) : (
                      <>
                        <KeyRound size={15} />
                        <span>{isHi ? "नया पासवर्ड सेव करें" : "Update Password"}</span>
                      </>
                    )}
                  </button>
                </form>
              </section>

              {/* Sign Out Card */}
              <section className="dash-card dash-signout-card">
                <div>
                  <h2>{isHi ? "अकाउंट से लॉगआउट करें" : "Sign Out of Your Account"}</h2>
                  <p>
                    {isHi
                      ? "इस डिवाइस से सुरक्षित रूप से लॉगआउट करें।"
                      : "Safely end your current Driver Dashboard session on this device."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="dash-btn-danger"
                >
                  <LogOut size={15} />
                  <span>{isHi ? "लॉगआउट करें" : "Sign Out"}</span>
                </button>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Full-Screen Photo Lightbox */}
      {lightbox && (
        <div
          className="dash-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="dash-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dash-lightbox-head">
              <strong>
                {lightbox.photos[lightbox.index]?.label} ({lightbox.index + 1}/
                {lightbox.photos.length})
              </strong>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="dash-lightbox-close"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="dash-lightbox-stage">
              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((p) =>
                      p
                        ? {
                            ...p,
                            index:
                              (p.index - 1 + p.photos.length) % p.photos.length,
                          }
                        : null
                    )
                  }
                  className="dash-lightbox-nav is-prev"
                  aria-label="Previous"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <img
                src={lightbox.photos[lightbox.index]?.url}
                alt={lightbox.photos[lightbox.index]?.label}
              />

              {lightbox.photos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((p) =>
                      p
                        ? { ...p, index: (p.index + 1) % p.photos.length }
                        : null
                    )
                  }
                  className="dash-lightbox-nav is-next"
                  aria-label="Next"
                >
                  <ChevronRight size={20} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
