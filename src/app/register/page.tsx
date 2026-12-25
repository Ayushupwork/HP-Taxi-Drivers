"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Camera,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  ImagePlus,
  Info,
  Loader2,
  Lock,
  LogIn,
  MapPin,
  MessageCircle,
  PhoneCall,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import {
  HIMACHAL_DISTRICTS,
  type HimachalDistrictKey,
} from "@/data/drivers";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { triggerNotificationEmail } from "@/lib/emailClient";
import { useLanguage } from "@/context/LanguageContext";
import "./Register.css";

type PhotoSlotKey = "frontPhoto" | "backPhoto" | "interiorPhoto";
type PlatePhotoSlotKey = "frontPhoto" | "backPhoto";

export interface PlateCheckAnalysis {
  status: "checking" | "done";
  isYellowDetected: boolean;
  ocrNormalizedText: string;
  manualOverride: boolean;
}

export interface ValidatedTaxiPhoto {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

/**
 * Supabase-ready registration payload structure for future Auth + DB + Storage hookup
 */
export interface DriverRegistrationPayload {
  fullName: string;
  profilePhoto: ValidatedTaxiPhoto;
  taxiNumber: string;
  isCommercialPermit: boolean;
  vehicleName: string;
  capacity: string;
  experienceYears: number;
  unionName: string;
  location: string;
  district: HimachalDistrictKey;
  phone: string;
  whatsapp: string;
  acceptedDeclaration: true;
  manualPlateVerificationRequested: boolean;
  uploadedUrls?: {
    profile: string;
    front: string;
    back: string;
    interior: string;
  };
  photos: {
    front: ValidatedTaxiPhoto;
    back: ValidatedTaxiPhoto;
    interior: ValidatedTaxiPhoto;
  };
}

interface RegisterFormState {
  fullName: string;
  taxiNumber: string;
  commercialPermit: "yes" | "no" | "";
  vehicleName: string;
  capacity: string;
  experienceYears: string;
  unionName: string;
  location: string;
  district: HimachalDistrictKey | "";
  phone: string;
  whatsapp: string;
  sameAsPhone: boolean;
  acceptedDeclaration: boolean;
}

type ErrorFieldKey =
  | "fullName"
  | "profilePhoto"
  | "taxiNumber"
  | "commercialPermit"
  | "vehicleName"
  | "capacity"
  | "experienceYears"
  | "location"
  | "district"
  | "phone"
  | "whatsapp"
  | "acceptedDeclaration"
  | PhotoSlotKey;

type FormErrors = Partial<Record<ErrorFieldKey, string>>;

const INITIAL_FORM: RegisterFormState = {
  fullName: "",
  taxiNumber: "",
  commercialPermit: "",
  vehicleName: "",
  capacity: "",
  experienceYears: "",
  unionName: "",
  location: "",
  district: "",
  phone: "",
  whatsapp: "",
  sameAsPhone: false,
  acceptedDeclaration: false,
};

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MIN_IMAGE_WIDTH = 600;
const MIN_PROFILE_DIMENSION = 200;

function sanitizeTenDigits(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 10);
}

function readImageDimensions(
  objectUrl: string
): Promise<{ width: number; height: number; img: HTMLImageElement }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight, img });
    };
    img.onerror = () => {
      reject(new Error("Invalid image"));
    };
    img.src = objectUrl;
  });
}

function isPlatePhotoSlot(slot: PhotoSlotKey): slot is PlatePhotoSlotKey {
  return slot === "frontPhoto" || slot === "backPhoto";
}

/**
 * Convert RGB [0..255] to HSV (h in 0..360, s in 0..1, v in 0..1)
 */
function rgbToHsv(
  rRaw: number,
  gRaw: number,
  bRaw: number
): { h: number; s: number; v: number } {
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta > 0) {
    if (max === r) {
      h = 60 * (((g - b) / delta) % 6);
    } else if (max === g) {
      h = 60 * ((b - r) / delta + 2);
    } else {
      h = 60 * ((r - g) / delta + 4);
    }
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : delta / max;
  const v = max;
  return { h, s, v };
}

function isCommercialYellowPixel(h: number, s: number, v: number): boolean {
  // Commercial Indian HSRP yellow plate range (~32° golden-yellow to ~68° bright yellow)
  return h >= 32 && h <= 68 && s >= 0.27 && v >= 0.34;
}

function isWhiteOrGreyPlatePixel(s: number, v: number): boolean {
  return s <= 0.19 && v >= 0.52;
}

interface OcrWordBox {
  text: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Free client-side HTML5 <canvas> HSV color check:
 * 1. Samples non-dark background pixels around detected OCR plate text bounding boxes (when available).
 * 2. Scans plate-sized patches across the lower-center bumper/tailgate zone (x: 15%..85%, y: 32%..92%)
 *    for a meaningful cluster of commercial yellow pixels vs white/grey private plate pixels.
 */
function detectYellowPlateOnCanvas(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  ocrWordBoxes: OcrWordBox[]
): boolean {
  const sampleBoxStats = (
    x0Raw: number,
    y0Raw: number,
    x1Raw: number,
    y1Raw: number,
    step = 2
  ) => {
    const x0 = Math.max(0, Math.floor(x0Raw));
    const y0 = Math.max(0, Math.floor(y0Raw));
    const w = Math.min(canvasWidth - x0, Math.ceil(x1Raw - x0Raw));
    const h = Math.min(canvasHeight - y0, Math.ceil(y1Raw - y0Raw));
    if (w <= 2 || h <= 2) {
      return { yellow: 0, white: 0, nonDark: 0, total: 0 };
    }

    const data = ctx.getImageData(x0, y0, w, h).data;
    let yellow = 0;
    let white = 0;
    let nonDark = 0;
    let total = 0;

    for (let py = 0; py < h; py += step) {
      for (let px = 0; px < w; px += step) {
        const idx = (py * w + px) * 4;
        const { h: hue, s, v } = rgbToHsv(
          data[idx],
          data[idx + 1],
          data[idx + 2]
        );
        total++;
        if (v >= 0.3) {
          nonDark++;
          if (isCommercialYellowPixel(hue, s, v)) {
            yellow++;
          } else if (isWhiteOrGreyPlatePixel(s, v)) {
            white++;
          }
        }
      }
    }

    return { yellow, white, nonDark, total };
  };

  // 1. Check detected alphanumeric OCR word bounding boxes first
  const plateCandidateBoxes = ocrWordBoxes.filter((b) =>
    /[A-Z0-9]{2,}/i.test(b.text.replace(/[^A-Z0-9]/gi, ""))
  );

  if (plateCandidateBoxes.length > 0) {
    let ocrYellow = 0;
    let ocrWhite = 0;
    let ocrNonDark = 0;

    for (const box of plateCandidateBoxes) {
      const padX = Math.max(5, (box.x1 - box.x0) * 0.14);
      const padY = Math.max(5, (box.y1 - box.y0) * 0.22);
      const stats = sampleBoxStats(
        box.x0 - padX,
        box.y0 - padY,
        box.x1 + padX,
        box.y1 + padY,
        1
      );
      ocrYellow += stats.yellow;
      ocrWhite += stats.white;
      ocrNonDark += stats.nonDark;

      // If any individual alphanumeric plate token sits directly on a yellow plate background
      if (
        stats.nonDark >= 16 &&
        stats.yellow / stats.nonDark >= 0.24 &&
        stats.yellow > stats.white * 0.55
      ) {
        return true;
      }
    }

    if (
      ocrNonDark >= 24 &&
      ocrYellow / ocrNonDark >= 0.2 &&
      ocrYellow > ocrWhite * 0.45
    ) {
      return true;
    }
  }

  // 2. Scan lower-center bumper/tailgate region (x: 15%..85%, y: 30%..94%) using plate-aspect patches
  const regionX0 = canvasWidth * 0.15;
  const regionX1 = canvasWidth * 0.85;
  const regionY0 = canvasHeight * 0.3;
  const regionY1 = canvasHeight * 0.94;
  const regionW = regionX1 - regionX0;
  const regionH = regionY1 - regionY0;

  const cols = 7;
  const rows = 6;
  const patchW = regionW / cols;
  const patchH = regionH / rows;

  let qualifyingYellowPatches = 0;
  let peakPatchYellowRatio = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px0 = regionX0 + c * patchW;
      const py0 = regionY0 + r * patchH;
      const stats = sampleBoxStats(px0, py0, px0 + patchW, py0 + patchH, 2);
      if (stats.nonDark < 15) continue;

      const yellowRatio = stats.yellow / stats.nonDark;
      if (yellowRatio > peakPatchYellowRatio) {
        peakPatchYellowRatio = yellowRatio;
      }
      if (yellowRatio >= 0.22 && stats.yellow > stats.white * 0.5) {
        qualifyingYellowPatches++;
      }
    }
  }

  return peakPatchYellowRatio >= 0.28 || qualifyingYellowPatches >= 2;
}

function normalizeAlnum(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function toDigitSkeleton(raw: string): string {
  return normalizeAlnum(raw)
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1")
    .replace(/Z/g, "2")
    .replace(/S/g, "5")
    .replace(/B/g, "8");
}

/**
 * Compare entered taxi number (e.g. "HP 01 M 1234") against normalized OCR output.
 */
function doesOcrMatchTaxiNumber(
  enteredTaxiNumber: string,
  ocrNormalized: string
): boolean {
  const cleanEntered = normalizeAlnum(enteredTaxiNumber);
  if (cleanEntered.length < 4 || !ocrNormalized) return false;

  if (ocrNormalized.includes(cleanEntered)) return true;

  const enteredSkeleton = toDigitSkeleton(cleanEntered);
  const ocrSkeleton = toDigitSkeleton(ocrNormalized);
  if (ocrSkeleton.includes(enteredSkeleton)) return true;

  // Check trailing 4 registration digits + state/RTO prefix (e.g., "HP" + "1234")
  const trailingDigitsMatch = cleanEntered.match(/(\d{3,4})$/);
  const statePrefix = cleanEntered.slice(0, 2);
  if (trailingDigitsMatch) {
    const trailingDigits = trailingDigitsMatch[1];
    const hasTrailing =
      ocrNormalized.includes(trailingDigits) ||
      ocrSkeleton.includes(trailingDigits);
    const hasState =
      ocrNormalized.includes(statePrefix) ||
      ocrSkeleton.includes(toDigitSkeleton(statePrefix));
    if (hasTrailing && hasState) return true;
  }

  return false;
}

export default function RegisterDriverPage() {
  const { lang, t } = useLanguage();
  const r = t.registerPage;
  const isHi = lang === "hi";

  const [authSession, setAuthSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  const [form, setForm] = useState<RegisterFormState>(INITIAL_FORM);
  const [profilePhoto, setProfilePhoto] = useState<ValidatedTaxiPhoto | null>(
    null
  );
  const [photos, setPhotos] = useState<
    Record<PhotoSlotKey, ValidatedTaxiPhoto | null>
  >({
    frontPhoto: null,
    backPhoto: null,
    interiorPhoto: null,
  });
  const [plateChecks, setPlateChecks] = useState<
    Record<PlatePhotoSlotKey, PlateCheckAnalysis | null>
  >({
    frontPhoto: null,
    backPhoto: null,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedPayload, setSubmittedPayload] =
    useState<DriverRegistrationPayload | null>(null);

  const cardTopRef = useRef<HTMLDivElement | null>(null);
  const submitErrorRef = useRef<HTMLDivElement | null>(null);
  const profileInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRefs = useRef<Record<PhotoSlotKey, HTMLInputElement | null>>({
    frontPhoto: null,
    backPhoto: null,
    interiorPhoto: null,
  });
  const activeUrlsRef = useRef<Set<string>>(new Set());
  const ocrWorkerRef = useRef<import("tesseract.js").Worker | null>(null);
  const scanJobCounterRef = useRef<Record<PlatePhotoSlotKey, number>>({
    frontPhoto: 0,
    backPhoto: 0,
  });

  // Clean up created object URLs and Tesseract worker on unmount
  useEffect(() => {
    const urlSet = activeUrlsRef.current;
    return () => {
      urlSet.forEach((url) => URL.revokeObjectURL(url));
      urlSet.clear();
      if (ocrWorkerRef.current) {
        ocrWorkerRef.current.terminate().catch(() => undefined);
        ocrWorkerRef.current = null;
      }
    };
  }, []);

  // Sync logged-in Supabase Auth driver session & pre-fill name/phone from metadata
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthChecking(false);
      return;
    }

    let mounted = true;

    const applySessionPrefill = (nextSession: Session | null) => {
      setAuthSession(nextSession);
      setAuthChecking(false);
      if (nextSession?.user) {
        const metaName =
          (
            nextSession.user.user_metadata?.full_name as string | undefined
          )?.trim() || "";
        const metaPhone = sanitizeTenDigits(
          (nextSession.user.user_metadata?.phone as string | undefined) || ""
        );
        setForm((prev) => ({
          ...prev,
          fullName: prev.fullName || metaName,
          phone: prev.phone || metaPhone,
        }));
      }
    };

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) {
          applySessionPrefill(data.session ?? null);
        }
      })
      .catch(() => {
        if (mounted) {
          setAuthChecking(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        applySessionPrefill(nextSession);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const clearError = (key: ErrorFieldKey) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateField = <K extends keyof RegisterFormState>(
    key: K,
    value: RegisterFormState[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "phone" && prev.sameAsPhone) {
        next.whatsapp = value as string;
      }
      return next;
    });
    if (key in errors) {
      clearError(key as ErrorFieldKey);
    }
  };

  const handleToggleSameAsPhone = (checked: boolean) => {
    setForm((prev) => ({
      ...prev,
      sameAsPhone: checked,
      whatsapp: checked ? prev.phone : prev.whatsapp,
    }));
    clearError("whatsapp");
  };

  const handleProfilePhotoSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: r.errors.photoInvalidType,
      }));
      e.target.value = "";
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: r.errors.profilePhotoTooLarge,
      }));
      e.target.value = "";
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    try {
      const { width, height } = await readImageDimensions(tempUrl);
      if (width < MIN_PROFILE_DIMENSION || height < MIN_PROFILE_DIMENSION) {
        URL.revokeObjectURL(tempUrl);
        setErrors((prev) => ({
          ...prev,
          profilePhoto: r.errors.profilePhotoTooSmall,
        }));
        e.target.value = "";
        return;
      }

      activeUrlsRef.current.add(tempUrl);
      setProfilePhoto((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev.previewUrl);
          activeUrlsRef.current.delete(prev.previewUrl);
        }
        return {
          file,
          previewUrl: tempUrl,
          width,
          height,
        };
      });
      clearError("profilePhoto");
    } catch {
      URL.revokeObjectURL(tempUrl);
      setErrors((prev) => ({
        ...prev,
        profilePhoto: r.errors.photoInvalidType,
      }));
      e.target.value = "";
    }
  };

  const handleRemoveProfilePhoto = () => {
    setProfilePhoto((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev.previewUrl);
        activeUrlsRef.current.delete(prev.previewUrl);
      }
      return null;
    });
    if (profileInputRef.current) {
      profileInputRef.current.value = "";
    }
  };

  const runPlateOcrAndYellowCheck = async (
    slot: PlatePhotoSlotKey,
    imgEl: HTMLImageElement
  ) => {
    const jobId = ++scanJobCounterRef.current[slot];
    setPlateChecks((prev) => ({
      ...prev,
      [slot]: {
        status: "checking",
        isYellowDetected: false,
        ocrNormalizedText: "",
        manualOverride: false,
      },
    }));

    // Draw scaled image onto offscreen HTML5 <canvas> for zero-cost HSV & OCR scan
    const maxScanWidth = 900;
    const scale =
      imgEl.naturalWidth > maxScanWidth ? maxScanWidth / imgEl.naturalWidth : 1;
    const canvasWidth = Math.max(1, Math.round(imgEl.naturalWidth * scale));
    const canvasHeight = Math.max(1, Math.round(imgEl.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    let ocrNormalizedText = "";
    const ocrBoxes: OcrWordBox[] = [];

    if (ctx) {
      ctx.drawImage(imgEl, 0, 0, canvasWidth, canvasHeight);
    }

    try {
      const Tesseract = await import("tesseract.js");
      if (!ocrWorkerRef.current) {
        ocrWorkerRef.current = await Tesseract.createWorker("eng");
      }
      const result = await ocrWorkerRef.current.recognize(
        canvas,
        {},
        { text: true, blocks: true }
      );
      ocrNormalizedText = normalizeAlnum(result.data.text || "");

      if (result.data.blocks) {
        for (const block of result.data.blocks) {
          for (const para of block.paragraphs || []) {
            for (const line of para.lines || []) {
              for (const word of line.words || []) {
                if (word.bbox && word.text) {
                  ocrBoxes.push({
                    text: word.text,
                    x0: word.bbox.x0,
                    y0: word.bbox.y0,
                    x1: word.bbox.x1,
                    y1: word.bbox.y1,
                  });
                }
              }
            }
          }
        }
      }
    } catch {
      // Fallback gracefully to canvas color check + manual verification option if OCR fails
    }

    if (scanJobCounterRef.current[slot] !== jobId) return;

    const isYellowDetected = ctx
      ? detectYellowPlateOnCanvas(ctx, canvasWidth, canvasHeight, ocrBoxes)
      : false;

    setPlateChecks((prev) => ({
      ...prev,
      [slot]: {
        status: "done",
        isYellowDetected,
        ocrNormalizedText,
        manualOverride: false,
      },
    }));
  };

  const handleToggleManualPlateOverride = (
    slot: PlatePhotoSlotKey,
    checked: boolean
  ) => {
    setPlateChecks((prev) => {
      const current = prev[slot];
      if (!current) return prev;
      return {
        ...prev,
        [slot]: {
          ...current,
          manualOverride: checked,
        },
      };
    });
    if (checked) {
      clearError(slot);
    }
  };

  const handlePhotoSelect = async (
    slot: PhotoSlotKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, [slot]: r.errors.photoInvalidType }));
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({ ...prev, [slot]: r.errors.photoTooLarge }));
      e.target.value = "";
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    try {
      const { width, height, img } = await readImageDimensions(tempUrl);
      if (width < MIN_IMAGE_WIDTH) {
        URL.revokeObjectURL(tempUrl);
        setErrors((prev) => ({
          ...prev,
          [slot]: `${r.errors.photoLowResPrefix} ${width}×${height}px.`,
        }));
        e.target.value = "";
        return;
      }

      activeUrlsRef.current.add(tempUrl);
      setPhotos((prev) => {
        const existing = prev[slot];
        if (existing) {
          URL.revokeObjectURL(existing.previewUrl);
          activeUrlsRef.current.delete(existing.previewUrl);
        }
        return {
          ...prev,
          [slot]: {
            file,
            previewUrl: tempUrl,
            width,
            height,
          },
        };
      });
      clearError(slot);

      // Run OCR + Yellow Number Plate Canvas check ONLY on Front Photo & Back Photo
      if (isPlatePhotoSlot(slot)) {
        void runPlateOcrAndYellowCheck(slot, img);
      }
    } catch {
      URL.revokeObjectURL(tempUrl);
      setErrors((prev) => ({ ...prev, [slot]: r.errors.photoInvalidType }));
      e.target.value = "";
    }
  };

  const handleRemovePhoto = (slot: PhotoSlotKey) => {
    if (isPlatePhotoSlot(slot)) {
      scanJobCounterRef.current[slot]++;
      setPlateChecks((prev) => ({ ...prev, [slot]: null }));
    }
    setPhotos((prev) => {
      const existing = prev[slot];
      if (existing) {
        URL.revokeObjectURL(existing.previewUrl);
        activeUrlsRef.current.delete(existing.previewUrl);
      }
      return { ...prev, [slot]: null };
    });
    const inputEl = fileInputRefs.current[slot];
    if (inputEl) inputEl.value = "";
  };

  const validateAll = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = r.errors.fullName;
    }

    if (!profilePhoto) {
      nextErrors.profilePhoto = r.errors.profilePhotoRequired;
    }

    const cleanedPlate = form.taxiNumber.trim();
    if (cleanedPlate.length < 6 || !/[A-Z0-9]/i.test(cleanedPlate)) {
      nextErrors.taxiNumber = r.errors.taxiNumber;
    }

    if (!form.commercialPermit) {
      nextErrors.commercialPermit = r.errors.commercialPermit;
    }

    if (!form.vehicleName.trim()) {
      nextErrors.vehicleName = r.errors.vehicleName;
    }

    if (!form.capacity) {
      nextErrors.capacity = r.errors.capacity;
    }

    const expNum = Number(form.experienceYears);
    if (
      form.experienceYears.trim() === "" ||
      Number.isNaN(expNum) ||
      expNum < 0 ||
      expNum > 60
    ) {
      nextErrors.experienceYears = r.errors.experienceYears;
    }

    if (!form.location.trim()) {
      nextErrors.location = r.errors.location;
    }

    if (!form.district) {
      nextErrors.district = r.errors.district;
    }

    if (form.phone.length !== 10) {
      nextErrors.phone = r.errors.phone;
    }

    if (form.whatsapp.trim().length > 0 && form.whatsapp.length !== 10) {
      nextErrors.whatsapp = r.errors.whatsapp;
    }

    if (!photos.frontPhoto) {
      nextErrors.frontPhoto = r.errors.photoRequired;
    } else if (plateChecks.frontPhoto?.status === "checking") {
      nextErrors.frontPhoto = r.errors.plateCheckPending;
    } else if (plateChecks.frontPhoto) {
      const frontMatched =
        plateChecks.frontPhoto.isYellowDetected &&
        doesOcrMatchTaxiNumber(
          form.taxiNumber,
          plateChecks.frontPhoto.ocrNormalizedText
        );
      if (!frontMatched && !plateChecks.frontPhoto.manualOverride) {
        nextErrors.frontPhoto = r.errors.plateVerificationFailed;
      }
    }

    if (!photos.backPhoto) {
      nextErrors.backPhoto = r.errors.photoRequired;
    } else if (plateChecks.backPhoto?.status === "checking") {
      nextErrors.backPhoto = r.errors.plateCheckPending;
    } else if (plateChecks.backPhoto) {
      const backMatched =
        plateChecks.backPhoto.isYellowDetected &&
        doesOcrMatchTaxiNumber(
          form.taxiNumber,
          plateChecks.backPhoto.ocrNormalizedText
        );
      if (!backMatched && !plateChecks.backPhoto.manualOverride) {
        nextErrors.backPhoto = r.errors.plateVerificationFailed;
      }
    }

    if (!photos.interiorPhoto) {
      nextErrors.interiorPhoto = r.errors.photoRequired;
    }

    if (!form.acceptedDeclaration) {
      nextErrors.acceptedDeclaration = r.errors.declaration;
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);

    if (!form.acceptedDeclaration) {
      setErrors((prev) => ({
        ...prev,
        acceptedDeclaration: r.errors.declaration,
      }));
      const declEl = document.querySelector(
        '[data-field="acceptedDeclaration"]'
      ) as HTMLElement | null;
      declEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const validationErrors = validateAll();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      const targetEl = document.querySelector(
        `[data-field="${firstKey}"]`
      ) as HTMLElement | null;
      targetEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (
      !profilePhoto ||
      !photos.frontPhoto ||
      !photos.backPhoto ||
      !photos.interiorPhoto ||
      !form.district
    ) {
      return;
    }

    if (!isSupabaseConfigured) {
      setSubmitError(r.errors.supabaseNotConfigured);
      return;
    }

    if (!authSession?.user) {
      setSubmitError(
        isHi
          ? "कृपया टैक्सी प्रोफ़ाइल सबमिट करने से पहले अपने ड्राइवर अकाउंट में लॉगिन करें।"
          : "Please sign in to your Driver Account before submitting your taxi profile."
      );
      return;
    }

    setIsSubmitting(true);

    const formattedTaxiNumber = form.taxiNumber.trim().toUpperCase();
    const safePlateSlug =
      formattedTaxiNumber.replace(/[^A-Z0-9]/g, "") || "HPTAXI";
    const timestamp = Date.now();

    const getFileExtension = (file: File): string => {
      const fromName = file.name.split(".").pop()?.toLowerCase();
      if (fromName === "jpg" || fromName === "jpeg") return "jpg";
      if (fromName === "png") return "png";
      if (fromName === "webp") return "webp";
      if (file.type === "image/png") return "png";
      if (file.type === "image/webp") return "webp";
      return "jpg";
    };

    const uploadPhotoToBucket = async (
      photo: ValidatedTaxiPhoto,
      kind: "profile" | "front" | "back" | "interior"
    ): Promise<string> => {
      const ext = getFileExtension(photo.file);
      const filePath = `${safePlateSlug}-${kind}-${timestamp}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("driver-photos")
        .upload(filePath, photo.file, {
          cacheControl: "3600",
          upsert: false,
          contentType: photo.file.type,
        });

      if (uploadError) {
        throw new Error(`UPLOAD_ERROR:${uploadError.message}`);
      }

      const { data: publicUrlData } = supabase.storage
        .from("driver-photos")
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    };

    try {
      // 1. Upload all 4 verification photos in parallel to `driver-photos` bucket
      const [
        profilePhotoUrl,
        frontPhotoUrl,
        backPhotoUrl,
        interiorPhotoUrl,
      ] = await Promise.all([
        uploadPhotoToBucket(profilePhoto, "profile"),
        uploadPhotoToBucket(photos.frontPhoto, "front"),
        uploadPhotoToBucket(photos.backPhoto, "back"),
        uploadPhotoToBucket(photos.interiorPhoto, "interior"),
      ]);

      const finalWhatsapp = (
        form.sameAsPhone ? form.phone : form.whatsapp
      ).trim();

      // 2. Insert new pending driver row into Supabase `drivers` table tied to user_id & email
      const { error: insertError } = await supabase.from("drivers").insert([
        {
          user_id: authSession.user.id,
          email: authSession.user.email || null,
          full_name: form.fullName.trim(),
          taxi_number: formattedTaxiNumber,
          vehicle_name: form.vehicleName.trim(),
          capacity: form.capacity,
          experience_years: Number(form.experienceYears),
          union_name: form.unionName.trim() || null,
          location: form.location.trim().replace(/,+$/, ""),
          district: form.district,
          phone: form.phone,
          whatsapp: finalWhatsapp || form.phone,
          profile_photo_url: profilePhotoUrl,
          front_photo_url: frontPhotoUrl,
          back_photo_url: backPhotoUrl,
          interior_photo_url: interiorPhotoUrl,
          declaration_accepted: true,
          status: "pending_verification",
          is_verified: false,
        },
      ]);

      if (insertError) {
        const isDuplicatePlate =
          insertError.code === "23505" ||
          /duplicate|unique|taxi_number/i.test(insertError.message);

        if (isDuplicatePlate) {
          setErrors((prev) => ({
            ...prev,
            taxiNumber: r.errors.duplicateTaxiNumber,
          }));
          setSubmitError(r.errors.duplicateTaxiNumber);
          const plateEl = document.querySelector(
            '[data-field="taxiNumber"]'
          ) as HTMLElement | null;
          plateEl?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          setSubmitError(`${r.errors.submitFailed} (${insertError.message})`);
          setTimeout(() => {
            submitErrorRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }, 50);
        }
        setIsSubmitting(false);
        return;
      }

      const payload: DriverRegistrationPayload = {
        fullName: form.fullName.trim(),
        profilePhoto,
        taxiNumber: formattedTaxiNumber,
        isCommercialPermit: form.commercialPermit === "yes",
        vehicleName: form.vehicleName.trim(),
        capacity: form.capacity,
        experienceYears: Number(form.experienceYears),
        unionName: form.unionName.trim(),
        location: form.location.trim().replace(/,+$/, ""),
        district: form.district,
        phone: form.phone,
        whatsapp: finalWhatsapp,
        acceptedDeclaration: true,
        manualPlateVerificationRequested: Boolean(
          plateChecks.frontPhoto?.manualOverride ||
            plateChecks.backPhoto?.manualOverride
        ),
        uploadedUrls: {
          profile: profilePhotoUrl,
          front: frontPhotoUrl,
          back: backPhotoUrl,
          interior: interiorPhotoUrl,
        },
        photos: {
          front: photos.frontPhoto,
          back: photos.backPhoto,
          interior: photos.interiorPhoto,
        },
      };

      // Fire admin new-driver alert email stub (safe no-op if RESEND_API_KEY is unset)
      void triggerNotificationEmail({
        type: "admin_new_driver",
        driverName: form.fullName.trim(),
        taxiNumber: formattedTaxiNumber,
        district: form.district,
        phone: form.phone,
        driverEmail: authSession.user.email || "",
      });

      setErrors({});
      setSubmitError(null);
      setIsSubmitting(false);
      setSubmittedPayload(payload);
      cardTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.startsWith("UPLOAD_ERROR:")) {
        const detail = msg.replace("UPLOAD_ERROR:", "").trim();
        setSubmitError(
          detail ? `${r.errors.uploadFailed} (${detail})` : r.errors.uploadFailed
        );
      } else {
        setSubmitError(r.errors.submitFailed);
      }
      setIsSubmitting(false);
      setTimeout(() => {
        submitErrorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 50);
    }
  };

  const handleRegisterAnother = () => {
    activeUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    activeUrlsRef.current.clear();
    setProfilePhoto(null);
    setPhotos({
      frontPhoto: null,
      backPhoto: null,
      interiorPhoto: null,
    });
    setPlateChecks({
      frontPhoto: null,
      backPhoto: null,
    });
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
    setSubmittedPayload(null);
    cardTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectedDistrictLabel = form.district
    ? HIMACHAL_DISTRICTS.find((d) => d.value === form.district)?.label[lang] ||
      form.district
    : r.locationPreviewEmptyDistrict;

  const cleanLocationPreview =
    form.location.trim().replace(/,+$/, "") || r.locationPreviewEmptyVillage;

  const submittedDistrictLabel = submittedPayload
    ? HIMACHAL_DISTRICTS.find((d) => d.value === submittedPayload.district)
        ?.label[lang] || submittedPayload.district
    : "";

  const photoConfigs: {
    slot: PhotoSlotKey;
    title: string;
    desc: string;
    checklistLabel: string;
  }[] = [
    {
      slot: "frontPhoto",
      title: r.frontPhotoTitle,
      desc: r.frontPhotoDesc,
      checklistLabel: r.plateChecklistBadge,
    },
    {
      slot: "backPhoto",
      title: r.backPhotoTitle,
      desc: r.backPhotoDesc,
      checklistLabel: r.plateChecklistBadge,
    },
    {
      slot: "interiorPhoto",
      title: r.interiorPhotoTitle,
      desc: r.interiorPhotoDesc,
      checklistLabel: r.interiorChecklistBadge,
    },
  ];

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      <main className="register-page-main">
        {/* Pahadi / Dhauladhar Mountain Top Banner */}
        <PageBanner
          badge={r.bannerBadge}
          badgeIcon={<UserPlus size={14} />}
          title={r.bannerTitle}
          subtitle={r.bannerSubtitle}
        />

        <section className="register-body-section">
          <div className="container register-container" ref={cardTopRef}>
            {submittedPayload ? (
              /* =======================================================
                 ACCOUNT REQUEST SUBMITTED — PENDING VERIFICATION SCREEN
                 ======================================================= */
              <div className="register-success-card" role="status">
                <div className="register-success-top">
                  <div className="register-success-icon-wrap">
                    <CheckCircle2 size={34} />
                  </div>
                  <span className="register-pending-pill">
                    <Clock size={14} />
                    <span>{r.successBadge}</span>
                  </span>
                  <h2 className="register-success-title">{r.successTitle}</h2>
                  <p className="register-success-desc">{r.successDesc}</p>
                </div>

                <div className="register-summary-box">
                  <h3 className="register-summary-heading">
                    {r.summaryHeading}
                  </h3>

                  <div className="register-summary-grid">
                    <div className="register-summary-item">
                      <span className="register-summary-lbl">
                        {r.summaryName}
                      </span>
                      <div className="register-summary-driver-row">
                        <img
                          src={submittedPayload.profilePhoto.previewUrl}
                          alt={submittedPayload.fullName}
                          className="register-summary-avatar"
                        />
                        <strong>{submittedPayload.fullName}</strong>
                      </div>
                    </div>

                    <div className="register-summary-item">
                      <span className="register-summary-lbl">
                        {r.summaryTaxiNo}
                      </span>
                      <div className="register-summary-plate-row">
                        <strong className="register-plate-chip">
                          {submittedPayload.taxiNumber}
                        </strong>
                        <span
                          className={`register-permit-tag ${
                            submittedPayload.isCommercialPermit
                              ? "is-yes"
                              : "is-no"
                          }`}
                        >
                          {submittedPayload.isCommercialPermit
                            ? r.summaryPermitYes
                            : r.summaryPermitNo}
                        </span>
                      </div>
                    </div>

                    <div className="register-summary-item">
                      <span className="register-summary-lbl">
                        {r.summaryVehicle}
                      </span>
                      <strong>
                        {submittedPayload.vehicleName} •{" "}
                        {
                          r.capacityOptions.find(
                            (opt) => opt.value === submittedPayload.capacity
                          )?.label ?? submittedPayload.capacity
                        }
                      </strong>
                    </div>

                    <div className="register-summary-item">
                      <span className="register-summary-lbl">
                        {r.summaryExperience}
                      </span>
                      <strong>
                        {submittedPayload.experienceYears} {r.experienceSuffix}
                      </strong>
                    </div>

                    <div className="register-summary-item">
                      <span className="register-summary-lbl">
                        {r.summaryLocation}
                      </span>
                      <strong className="register-summary-loc">
                        <MapPin size={15} />
                        <span>
                          {submittedPayload.location}, {submittedDistrictLabel}
                        </span>
                      </strong>
                    </div>

                    <div className="register-summary-item">
                      <span className="register-summary-lbl">
                        {r.summaryPhone}
                      </span>
                      <strong>
                        +91-{submittedPayload.phone}
                        {submittedPayload.whatsapp &&
                        submittedPayload.whatsapp !== submittedPayload.phone
                          ? ` / WA: +91-${submittedPayload.whatsapp}`
                          : ""}
                      </strong>
                    </div>

                    {submittedPayload.unionName && (
                      <div className="register-summary-item is-full">
                        <span className="register-summary-lbl">
                          {r.summaryUnion}
                        </span>
                        <strong>{submittedPayload.unionName}</strong>
                      </div>
                    )}
                  </div>

                  {/* Submitted 3 Photo Thumbnails */}
                  <div className="register-summary-photos">
                    <span className="register-summary-lbl">
                      {r.summaryPhotos}
                    </span>
                    <div className="register-summary-thumbs">
                      <div className="register-thumb-card">
                        <img
                          src={submittedPayload.photos.front.previewUrl}
                          alt={r.frontShort}
                        />
                        <span>{r.frontShort}</span>
                      </div>
                      <div className="register-thumb-card">
                        <img
                          src={submittedPayload.photos.back.previewUrl}
                          alt={r.backShort}
                        />
                        <span>{r.backShort}</span>
                      </div>
                      <div className="register-thumb-card">
                        <img
                          src={submittedPayload.photos.interior.previewUrl}
                          alt={r.interiorShort}
                        />
                        <span>{r.interiorShort}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="register-success-actions">
                  <Link href="/dashboard" className="register-btn-primary">
                    <span>
                      {isHi
                        ? "मेरा ड्राइवर डैशबोर्ड खोलें"
                        : "Open My Driver Dashboard"}
                    </span>
                    <ArrowRight size={17} />
                  </Link>
                  <button
                    type="button"
                    onClick={handleRegisterAnother}
                    className="register-btn-secondary"
                  >
                    <RotateCcw size={16} />
                    <span>{r.registerAnotherBtn}</span>
                  </button>
                </div>
              </div>
            ) : authChecking ? (
              <div className="register-auth-gate-card">
                <Loader2 size={28} className="register-spin-icon" />
                <p>
                  {isHi
                    ? "आपका ड्राइवर लॉगिन जाँचा जा रहा है..."
                    : "Checking your driver account session..."}
                </p>
              </div>
            ) : !authSession ? (
              /* =======================================================
                 LOGGED-OUT GATE: PROMPT TO SIGN UP OR SIGN IN FIRST
                 ======================================================= */
              <div className="register-auth-gate-card">
                <div className="register-auth-gate-icon">
                  <Lock size={26} />
                </div>
                <span className="register-pending-pill">
                  <ShieldCheck size={14} />
                  <span>
                    {isHi
                      ? "कदम 1 — ड्राइवर अकाउंट आवश्यक"
                      : "Step 1 — Driver Account Required"}
                  </span>
                </span>
                <h2 className="register-auth-gate-title">
                  {isHi
                    ? "टैक्सी रजिस्टर करने से पहले लॉगिन या साइन अप करें"
                    : "Create or Sign In to Your Driver Account First"}
                </h2>
                <p className="register-auth-gate-desc">
                  {isHi
                    ? "ताकि हर पीली प्लेट टैक्सी प्रोफ़ाइल आपके असली ड्राइवर अकाउंट से जुड़ी रहे और आप कभी भी डैशबोर्ड से अपनी फ़ोटो, मोबाइल नंबर या सत्यापन स्थिति देख व बदल सकें।"
                    : "Every taxi listing on hptaxidriver.com is tied to your personal Driver Account so you can track verification status and update your photos or phone number anytime."}
                </p>

                <div className="register-auth-gate-actions">
                  <Link
                    href="/signup?next=/register"
                    className="register-btn-primary"
                  >
                    <UserPlus size={16} />
                    <span>
                      {isHi
                        ? "नया ड्राइवर अकाउंट बनाएं (फ्री)"
                        : "Create Free Driver Account"}
                    </span>
                  </Link>
                  <Link
                    href="/login?next=/register"
                    className="register-btn-secondary"
                  >
                    <LogIn size={16} />
                    <span>
                      {isHi
                        ? "पहले से अकाउंट है? लॉगिन करें"
                        : "Sign In to Existing Account"}
                    </span>
                  </Link>
                </div>
              </div>
            ) : (
              /* =======================================================
                 DRIVER ACCOUNT REGISTRATION FORM CARD (LOGGED IN)
                 ======================================================= */
              <div className="register-form-card">
                <div className="register-signed-in-bar">
                  <span className="register-signed-in-pill">
                    <CheckCircle2 size={14} />
                    <span>
                      {isHi ? "लॉगिन अकाउंट:" : "Signed in as"}{" "}
                      <strong>{authSession.user.email}</strong>
                    </span>
                  </span>
                  <Link href="/dashboard" className="register-dashboard-shortcut">
                    <span>
                      {isHi ? "डैशबोर्ड खोलें →" : "My Dashboard →"}
                    </span>
                  </Link>
                </div>

                <div className="register-card-header">
                  <h2 className="register-card-title">{r.cardTitle}</h2>
                  <p className="register-card-subtitle">{r.cardSubtitle}</p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="register-form"
                >
                  {/* ===================================================
                      GROUP 1: DRIVER & VEHICLE DETAILS (FIELDS 1 – 6)
                     =================================================== */}
                  <div className="register-group">
                    <h3 className="register-group-title">{r.sectionBasic}</h3>

                    <div className="register-fields-grid">
                      {/* 1. Full Name */}
                      <div
                        className="register-field is-full"
                        data-field="fullName"
                      >
                        <label htmlFor="reg-full-name">
                          <User size={15} />
                          <span>{r.fullNameLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <input
                          id="reg-full-name"
                          type="text"
                          required
                          value={form.fullName}
                          onChange={(e) =>
                            updateField("fullName", e.target.value)
                          }
                          placeholder={r.fullNamePlaceholder}
                          className={errors.fullName ? "has-error" : ""}
                        />
                        {errors.fullName && (
                          <span className="register-error">
                            {errors.fullName}
                          </span>
                        )}
                      </div>

                      {/* Driver Profile Picture Upload (Circular Avatar Preview) */}
                      <div
                        className="register-field is-full"
                        data-field="profilePhoto"
                      >
                        <div
                          className={`register-avatar-upload-card ${
                            profilePhoto ? "has-photo" : ""
                          } ${errors.profilePhoto ? "has-error" : ""}`}
                        >
                          <input
                            ref={profileInputRef}
                            id="reg-profile-photo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleProfilePhotoSelect}
                            className="register-hidden-file"
                          />

                          <button
                            type="button"
                            onClick={() => profileInputRef.current?.click()}
                            className="register-avatar-circle-btn"
                            aria-label={r.profilePhotoLabel}
                          >
                            {profilePhoto ? (
                              <>
                                <img
                                  src={profilePhoto.previewUrl}
                                  alt={r.profilePhotoLabel}
                                  className="register-avatar-preview-img"
                                />
                                <span className="register-avatar-corner-badge is-ready">
                                  <CheckCircle2 size={14} />
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="register-avatar-placeholder">
                                  <User size={34} />
                                </span>
                                <span className="register-avatar-corner-badge">
                                  <Camera size={13} />
                                </span>
                              </>
                            )}
                          </button>

                          <div className="register-avatar-info">
                            <div className="register-avatar-title-row">
                              <span className="register-avatar-title">
                                {r.profilePhotoLabel}{" "}
                                <strong className="register-req">*</strong>
                              </span>
                              <span className="register-avatar-format-pill">
                                {r.profilePhotoFormatsTag}
                              </span>
                            </div>

                            <p className="register-avatar-helper">
                              {r.profilePhotoHelper}
                            </p>

                            <div className="register-avatar-actions">
                              <button
                                type="button"
                                onClick={() => profileInputRef.current?.click()}
                                className="register-avatar-upload-btn"
                              >
                                <Camera size={15} />
                                <span>
                                  {profilePhoto
                                    ? r.profileChangeBtn
                                    : r.profileUploadBtn}
                                </span>
                              </button>

                              {profilePhoto && (
                                <>
                                  <button
                                    type="button"
                                    onClick={handleRemoveProfilePhoto}
                                    className="register-photo-action-btn is-danger"
                                  >
                                    <Trash2 size={14} />
                                    <span>{r.removePhotoBtn}</span>
                                  </button>
                                  <span className="register-avatar-ready-pill">
                                    <CheckCircle2 size={13} />
                                    <span>{r.profileReadyTag}</span>
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {errors.profilePhoto && (
                          <span className="register-error">
                            {errors.profilePhoto}
                          </span>
                        )}
                      </div>

                      {/* 2. Taxi / Vehicle Number + Commercial Permit Yes/No */}
                      <div
                        className="register-field is-full"
                        data-field="taxiNumber"
                      >
                        <label htmlFor="reg-taxi-number">
                          <Car size={15} />
                          <span>{r.taxiNumberLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <input
                          id="reg-taxi-number"
                          type="text"
                          required
                          value={form.taxiNumber}
                          onChange={(e) =>
                            updateField(
                              "taxiNumber",
                              e.target.value.toUpperCase()
                            )
                          }
                          placeholder={r.taxiNumberPlaceholder}
                          className={`register-plate-input ${
                            errors.taxiNumber ? "has-error" : ""
                          }`}
                        />
                        {errors.taxiNumber && (
                          <span className="register-error">
                            {errors.taxiNumber}
                          </span>
                        )}

                        {/* Official Commercial Registration Permit Toggle */}
                        <div
                          className={`register-permit-box ${
                            errors.commercialPermit ? "has-error" : ""
                          }`}
                          data-field="commercialPermit"
                        >
                          <span className="register-permit-question">
                            <ShieldCheck size={16} />
                            <span>
                              {r.commercialQuestion}{" "}
                              <strong className="register-req">*</strong>
                            </span>
                          </span>

                          <div
                            className="register-permit-radios"
                            role="radiogroup"
                            aria-label={r.commercialQuestion}
                          >
                            <label
                              className={`register-radio-pill ${
                                form.commercialPermit === "yes"
                                  ? "is-selected"
                                  : ""
                              }`}
                            >
                              <input
                                type="radio"
                                name="commercialPermit"
                                value="yes"
                                checked={form.commercialPermit === "yes"}
                                onChange={() =>
                                  updateField("commercialPermit", "yes")
                                }
                              />
                              <span>{r.yesOption}</span>
                            </label>

                            <label
                              className={`register-radio-pill ${
                                form.commercialPermit === "no"
                                  ? "is-selected"
                                  : ""
                              }`}
                            >
                              <input
                                type="radio"
                                name="commercialPermit"
                                value="no"
                                checked={form.commercialPermit === "no"}
                                onChange={() =>
                                  updateField("commercialPermit", "no")
                                }
                              />
                              <span>{r.noOption}</span>
                            </label>
                          </div>
                        </div>
                        {errors.commercialPermit && (
                          <span className="register-error">
                            {errors.commercialPermit}
                          </span>
                        )}
                      </div>

                      {/* 3. Vehicle Name */}
                      <div
                        className="register-field"
                        data-field="vehicleName"
                      >
                        <label htmlFor="reg-vehicle-name">
                          <Car size={15} />
                          <span>{r.vehicleNameLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <input
                          id="reg-vehicle-name"
                          type="text"
                          required
                          value={form.vehicleName}
                          onChange={(e) =>
                            updateField("vehicleName", e.target.value)
                          }
                          placeholder={r.vehicleNamePlaceholder}
                          className={errors.vehicleName ? "has-error" : ""}
                        />
                        {errors.vehicleName && (
                          <span className="register-error">
                            {errors.vehicleName}
                          </span>
                        )}
                      </div>

                      {/* 4. Seating Capacity Dropdown */}
                      <div className="register-field" data-field="capacity">
                        <label htmlFor="reg-capacity">
                          <Users size={15} />
                          <span>{r.capacityLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <div className="register-select-wrap">
                          <select
                            id="reg-capacity"
                            required
                            value={form.capacity}
                            onChange={(e) =>
                              updateField("capacity", e.target.value)
                            }
                            className={errors.capacity ? "has-error" : ""}
                          >
                            <option value="" disabled>
                              {r.capacityPlaceholder}
                            </option>
                            {r.capacityOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={17}
                            className="register-select-chevron"
                          />
                        </div>
                        {errors.capacity && (
                          <span className="register-error">
                            {errors.capacity}
                          </span>
                        )}
                      </div>

                      {/* 5. Driving Experience (Years) */}
                      <div
                        className="register-field"
                        data-field="experienceYears"
                      >
                        <label htmlFor="reg-experience">
                          <Award size={15} />
                          <span>{r.experienceLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <div
                          className={`register-input-affix-wrap ${
                            errors.experienceYears ? "has-error" : ""
                          }`}
                        >
                          <input
                            id="reg-experience"
                            type="number"
                            min={0}
                            max={60}
                            required
                            value={form.experienceYears}
                            onChange={(e) =>
                              updateField("experienceYears", e.target.value)
                            }
                            placeholder={r.experiencePlaceholder}
                          />
                          <span className="register-affix-tag">
                            {r.experienceSuffix}
                          </span>
                        </div>
                        {errors.experienceYears && (
                          <span className="register-error">
                            {errors.experienceYears}
                          </span>
                        )}
                      </div>

                      {/* 6. Taxi Union Name (Optional) */}
                      <div className="register-field">
                        <label htmlFor="reg-union-name">
                          <ShieldCheck size={15} />
                          <span>{r.unionNameLabel}</span>
                          <span className="register-opt">{r.optionalTag}</span>
                        </label>
                        <input
                          id="reg-union-name"
                          type="text"
                          value={form.unionName}
                          onChange={(e) =>
                            updateField("unionName", e.target.value)
                          }
                          placeholder={r.unionNamePlaceholder}
                        />
                        <span className="register-helper-text">
                          {r.unionNameHelper}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ===================================================
                      GROUP 2: PRIMARY LOCATION & DISTRICT (FIELD 7)
                     =================================================== */}
                  <div className="register-group">
                    <h3 className="register-group-title">
                      {r.sectionLocation}
                    </h3>

                    <div className="register-fields-grid">
                      {/* Primary Village / Town / Market */}
                      <div className="register-field" data-field="location">
                        <label htmlFor="reg-location">
                          <MapPin size={15} />
                          <span>{r.locationLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <input
                          id="reg-location"
                          type="text"
                          required
                          value={form.location}
                          onChange={(e) =>
                            updateField("location", e.target.value)
                          }
                          placeholder={r.locationPlaceholder}
                          className={errors.location ? "has-error" : ""}
                        />
                        <span className="register-helper-text">
                          {r.locationHelper}
                        </span>
                        {errors.location && (
                          <span className="register-error">
                            {errors.location}
                          </span>
                        )}
                      </div>

                      {/* District (All 12 Himachal Districts) */}
                      <div className="register-field" data-field="district">
                        <label htmlFor="reg-district">
                          <MapPin size={15} />
                          <span>{r.districtLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <div className="register-select-wrap">
                          <select
                            id="reg-district"
                            required
                            value={form.district}
                            onChange={(e) =>
                              updateField(
                                "district",
                                e.target.value as HimachalDistrictKey
                              )
                            }
                            className={errors.district ? "has-error" : ""}
                          >
                            <option value="" disabled>
                              {r.districtPlaceholder}
                            </option>
                            {HIMACHAL_DISTRICTS.map((dist) => (
                              <option key={dist.value} value={dist.value}>
                                {dist.label[lang]}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={17}
                            className="register-select-chevron"
                          />
                        </div>
                        {errors.district && (
                          <span className="register-error">
                            {errors.district}
                          </span>
                        )}
                      </div>

                      {/* Live Formatted Location Preview: {location}, {district} */}
                      <div className="register-location-preview is-full">
                        <span className="register-preview-lbl">
                          <MapPin size={15} />
                          <span>{r.locationPreviewLabel}</span>
                        </span>
                        <strong
                          className={`register-preview-val ${
                            form.location.trim() && form.district
                              ? "is-ready"
                              : ""
                          }`}
                        >
                          {cleanLocationPreview}, {selectedDistrictLabel}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* ===================================================
                      GROUP 3: CONTACT DETAILS (FIELD 8)
                     =================================================== */}
                  <div className="register-group">
                    <h3 className="register-group-title">{r.sectionContact}</h3>

                    {/* Friendly Helper Note Explaining Calling Phone & WhatsApp Numbers */}
                    <div className="register-contact-helper-box">
                      <span className="register-contact-helper-icon">
                        <MessageCircle size={18} />
                      </span>
                      <p>{r.contactHelperNote}</p>
                    </div>

                    <div className="register-fields-grid">
                      {/* Phone Number (10 digits, required) */}
                      <div className="register-field" data-field="phone">
                        <label htmlFor="reg-phone">
                          <PhoneCall size={15} />
                          <span>{r.phoneLabel}</span>
                          <span className="register-req">*</span>
                        </label>
                        <div
                          className={`register-phone-prefix-wrap ${
                            errors.phone ? "has-error" : ""
                          }`}
                        >
                          <span className="register-country-code">+91</span>
                          <input
                            id="reg-phone"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            required
                            value={form.phone}
                            onChange={(e) =>
                              updateField(
                                "phone",
                                sanitizeTenDigits(e.target.value)
                              )
                            }
                            placeholder={r.phonePlaceholder}
                          />
                        </div>
                        {errors.phone && (
                          <span className="register-error">{errors.phone}</span>
                        )}
                      </div>

                      {/* WhatsApp Number (optional + Same as Phone Number checkbox) */}
                      <div className="register-field" data-field="whatsapp">
                        <div className="register-label-split">
                          <label htmlFor="reg-whatsapp">
                            <MessageCircle size={15} />
                            <span>{r.whatsappLabel}</span>
                            <span className="register-opt">
                              {r.optionalTag}
                            </span>
                          </label>

                          <label className="register-same-checkbox">
                            <input
                              type="checkbox"
                              checked={form.sameAsPhone}
                              onChange={(e) =>
                                handleToggleSameAsPhone(e.target.checked)
                              }
                            />
                            <span>{r.sameAsPhoneLabel}</span>
                          </label>
                        </div>

                        <div
                          className={`register-phone-prefix-wrap ${
                            form.sameAsPhone ? "is-disabled" : ""
                          } ${errors.whatsapp ? "has-error" : ""}`}
                        >
                          <span className="register-country-code">+91</span>
                          <input
                            id="reg-whatsapp"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            disabled={form.sameAsPhone}
                            value={
                              form.sameAsPhone ? form.phone : form.whatsapp
                            }
                            onChange={(e) =>
                              updateField(
                                "whatsapp",
                                sanitizeTenDigits(e.target.value)
                              )
                            }
                            placeholder={r.whatsappPlaceholder}
                          />
                        </div>
                        {errors.whatsapp && (
                          <span className="register-error">
                            {errors.whatsapp}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ===================================================
                      GROUP 4: REQUIRED TAXI PHOTOS (FIELD 9 — 3 BOXES)
                     =================================================== */}
                  <div className="register-group">
                    <div className="register-photos-group-head">
                      <h3 className="register-group-title">
                        {r.sectionPhotos}
                      </h3>
                      <span className="register-photo-specs-pill">
                        <Camera size={14} />
                        <span>{r.photoSpecsTag}</span>
                      </span>
                    </div>

                    <div className="register-photos-grid">
                      {photoConfigs.map((cfg) => {
                        const currentPhoto = photos[cfg.slot];
                        const slotError = errors[cfg.slot];

                        return (
                          <div
                            key={cfg.slot}
                            className={`register-photo-box ${
                              currentPhoto ? "has-photo" : ""
                            } ${slotError ? "has-error" : ""}`}
                            data-field={cfg.slot}
                          >
                            <div className="register-photo-box-header">
                              <h4>
                                {cfg.title}{" "}
                                <span className="register-req">*</span>
                              </h4>
                              <p>{cfg.desc}</p>
                            </div>

                            <input
                              ref={(el) => {
                                fileInputRefs.current[cfg.slot] = el;
                              }}
                              id={`input-${cfg.slot}`}
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => handlePhotoSelect(cfg.slot, e)}
                              className="register-hidden-file"
                            />

                            {currentPhoto ? (
                              <div className="register-photo-preview-area">
                                <div className="register-preview-img-wrap">
                                  <img
                                    src={currentPhoto.previewUrl}
                                    alt={cfg.title}
                                  />
                                  <span className="register-preview-res-badge">
                                    <CheckCircle2 size={13} />
                                    <span>
                                      {r.photoReadyBadge} •{" "}
                                      {currentPhoto.width}×{currentPhoto.height}
                                      px
                                    </span>
                                  </span>
                                </div>

                                {isPlatePhotoSlot(cfg.slot) ? (
                                  (() => {
                                    const plateSlot = cfg.slot;
                                    const check = plateChecks[plateSlot];

                                    if (!check || check.status === "checking") {
                                      return (
                                        <div className="register-plate-status is-checking">
                                          <Loader2
                                            size={15}
                                            className="register-spin-icon"
                                          />
                                          <span>{r.plateCheckingMsg}</span>
                                        </div>
                                      );
                                    }

                                    const hasEnteredPlate =
                                      form.taxiNumber.trim().length >= 4;
                                    const ocrMatched =
                                      hasEnteredPlate &&
                                      doesOcrMatchTaxiNumber(
                                        form.taxiNumber,
                                        check.ocrNormalizedText
                                      );

                                    if (check.isYellowDetected && ocrMatched) {
                                      return (
                                        <div className="register-plate-status is-verified-yellow">
                                          <span>{r.plateYellowMatchedMsg}</span>
                                        </div>
                                      );
                                    }

                                    const warningText = !check.isYellowDetected
                                      ? r.plateNotYellowMsg
                                      : !hasEnteredPlate
                                        ? r.plateEnterNumberHint
                                        : r.plateNumberMismatchMsg;

                                    return (
                                      <div className="register-plate-warning-wrap">
                                        <div
                                          className={`register-plate-status ${
                                            !check.isYellowDetected
                                              ? "is-not-yellow"
                                              : "is-partial-amber"
                                          }`}
                                        >
                                          <AlertTriangle size={15} />
                                          <span>{warningText}</span>
                                        </div>

                                        <label className="register-manual-fallback">
                                          <input
                                            type="checkbox"
                                            checked={check.manualOverride}
                                            onChange={(e) =>
                                              handleToggleManualPlateOverride(
                                                plateSlot,
                                                e.target.checked
                                              )
                                            }
                                          />
                                          <span>
                                            {r.plateManualFallbackLabel}
                                          </span>
                                        </label>

                                        {check.manualOverride && (
                                          <div className="register-manual-queued-pill">
                                            <Clock size={13} />
                                            <span>
                                              {r.plateManualApprovedTag}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })()
                                ) : (
                                  <div className="register-preview-checklist">
                                    <CheckCircle2 size={14} />
                                    <span>{cfg.checklistLabel}</span>
                                  </div>
                                )}

                                <div className="register-preview-controls">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      fileInputRefs.current[cfg.slot]?.click()
                                    }
                                    className="register-photo-action-btn"
                                  >
                                    <Camera size={14} />
                                    <span>{r.changePhotoBtn}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePhoto(cfg.slot)}
                                    className="register-photo-action-btn is-danger"
                                  >
                                    <Trash2 size={14} />
                                    <span>{r.removePhotoBtn}</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <label
                                htmlFor={`input-${cfg.slot}`}
                                className="register-upload-dropzone"
                              >
                                <span className="register-upload-icon">
                                  <ImagePlus size={24} />
                                </span>
                                <span className="register-upload-cta">
                                  {r.choosePhotoBtn}
                                </span>
                                <span className="register-upload-hint">
                                  {r.photoSpecsTag}
                                </span>
                              </label>
                            )}

                            {slotError && (
                              <span className="register-error">
                                {slotError}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Friendly Verification Cross-Check Note */}
                    <div className="register-verification-note">
                      <Info size={18} />
                      <p>{r.verificationNote}</p>
                    </div>
                  </div>

                  {/* Mandatory Legal Declaration Checkbox (Yellow Commercial Plate Only) */}
                  <div
                    className={`register-declaration-card ${
                      form.acceptedDeclaration ? "is-accepted" : ""
                    } ${errors.acceptedDeclaration ? "has-error" : ""}`}
                    data-field="acceptedDeclaration"
                  >
                    <div className="register-declaration-header">
                      <AlertTriangle size={18} />
                      <span>{r.declarationTitle}</span>
                      <strong className="register-req">*</strong>
                    </div>

                    <label
                      htmlFor="reg-legal-declaration"
                      className="register-declaration-label"
                    >
                      <input
                        id="reg-legal-declaration"
                        type="checkbox"
                        required
                        checked={form.acceptedDeclaration}
                        onChange={(e) =>
                          updateField("acceptedDeclaration", e.target.checked)
                        }
                        className="register-declaration-checkbox"
                      />
                      <span className="register-declaration-copy">
                        {r.declarationText.part1}
                        <strong>{r.declarationText.boldAi}</strong>
                        {r.declarationText.part2}
                        <strong className="register-declaration-fine">
                          {r.declarationText.boldFine}
                        </strong>
                        {r.declarationText.part3}
                        <strong>{r.declarationText.boldAgreement}</strong>
                        {r.declarationText.part4}
                      </span>
                    </label>

                    {errors.acceptedDeclaration && (
                      <span className="register-error">
                        {errors.acceptedDeclaration}
                      </span>
                    )}
                  </div>

                  {/* Server / Storage Submission Error Banner */}
                  {submitError && (
                    <div
                      ref={submitErrorRef}
                      className="register-submit-error-banner"
                      role="alert"
                    >
                      <AlertTriangle size={19} />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Uploading Progress Banner */}
                  {isSubmitting && (
                    <div
                      className="register-uploading-banner"
                      role="status"
                      aria-live="polite"
                    >
                      <Loader2 size={19} className="register-spin-icon" />
                      <span>{r.submittingStatusNote}</span>
                    </div>
                  )}

                  {/* Submit Action (Blocked until Mandatory Declaration is Ticked or While Uploading) */}
                  <div className="register-submit-row">
                    {!form.acceptedDeclaration && !isSubmitting && (
                      <p className="register-submit-locked-hint">
                        {r.declarationRequiredHint}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={!form.acceptedDeclaration || isSubmitting}
                      aria-disabled={!form.acceptedDeclaration || isSubmitting}
                      className="register-submit-btn"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={19} className="register-spin-icon" />
                          <span>{r.submittingBtn}</span>
                        </>
                      ) : (
                        <>
                          <UserPlus size={19} />
                          <span>{r.submitBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          <SectionRoadTaxi />
        </section>
      </main>

      <Footer />
    </div>
  );
}
