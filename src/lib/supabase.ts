import { createClient } from "@supabase/supabase-js";
import {
  HIMACHAL_DISTRICTS,
  TOP_DRIVERS,
  type Driver,
  type HimachalDistrictKey,
} from "@/data/drivers";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl.trim() && supabaseAnonKey.trim()
);

export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key"
);

export interface SupabaseDriverRow {
  id: string | number;
  user_id?: string | null;
  email?: string | null;
  full_name: string;
  taxi_number: string;
  vehicle_name: string;
  capacity: string;
  experience_years: number;
  union_name?: string | null;
  location: string;
  district: string;
  phone: string;
  whatsapp?: string | null;
  profile_photo_url?: string | null;
  profile_photo?: string | null;
  front_photo_url?: string | null;
  front_photo?: string | null;
  declaration_accepted?: boolean;
  status?: string;
  is_verified?: boolean;
  created_at?: string;
}

export type DailyCabStatus = "open" | "all_booked" | "cancelled";

export interface SupabaseDailyCabRow {
  id: string | number;
  driver_id?: string | number | null;
  user_id?: string | null;
  driver_name: string;
  taxi_number: string;
  vehicle_name: string;
  phone: string;
  whatsapp?: string | null;
  from_location: string;
  to_location: string;
  travel_date: string;
  travel_time: string;
  total_seats: number;
  booked_seats: number;
  status: DailyCabStatus | string;
  created_at?: string | null;
}

export const POPULAR_CAB_LOCATIONS = [
  "Sarkaghat",
  "Dharmpur",
  "Mandi",
  "Shimla",
  "Kullu",
  "Manali",
  "Kangra",
  "Dharamshala",
  "Hamirpur",
  "Bilaspur",
  "Solan",
  "Chamba",
  "Una",
  "Chandigarh",
  "Delhi",
];

/**
 * Returns today's date in local YYYY-MM-DD format (no UTC shift).
 */
export function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Formats a YYYY-MM-DD date string cleanly as "26 Dec 2026".
 */
export function formatCabDate(rawDate?: string | null): string {
  if (!rawDate) return "—";
  const match = rawDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = Number(match[1]);
    const monthIdx = Number(match[2]) - 1;
    const day = Number(match[3]);
    const localDate = new Date(year, monthIdx, day);
    if (!Number.isNaN(localDate.getTime())) {
      return localDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }
  return rawDate;
}

/**
 * Formats a 24h ("10:00", "14:30:00") or 12h time string as "10:00 AM".
 */
export function formatCabTime(rawTime?: string | null): string {
  const trimmed = (rawTime || "").trim();
  if (!trimmed) return "—";
  if (/[AP]M/i.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const match = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return trimmed;
  let hours = Number(match[1]);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${period}`;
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

function parseSeatsFromCapacity(capacityRaw: string): number {
  const match = capacityRaw.match(/(\d+)/);
  return match ? Number(match[1]) : 4;
}

function resolveCanonicalDistrict(rawDistrict: string): {
  en: HimachalDistrictKey;
  hi: string;
} {
  const cleaned = rawDistrict.trim().toLowerCase();
  const found = HIMACHAL_DISTRICTS.find(
    (d) =>
      d.value.toLowerCase() === cleaned ||
      d.label.en.toLowerCase() === cleaned ||
      d.label.hi.toLowerCase() === cleaned
  );
  if (found) {
    return { en: found.value, hi: found.label.hi };
  }
  return { en: "Mandi", hi: "मंडी" };
}

const FOUNDING_WAVE_CUTOFF_MS = Date.parse("2027-06-30T23:59:59Z");
const MAX_FOUNDING_DRIVERS_COUNT = 100;

/**
 * Derives whether a verified driver qualifies for the gold "Founding Driver" badge
 * purely from existing `created_at` & launch-wave order (zero new DB columns).
 */
export function isFoundingLaunchDriver(
  createdAt?: string | null,
  isVerified = true
): boolean {
  if (!isVerified) return false;
  if (!createdAt) return true;
  const parsed = Date.parse(createdAt);
  if (Number.isNaN(parsed)) return true;
  return parsed <= FOUNDING_WAVE_CUTOFF_MS;
}

/**
 * Maps a verified Supabase `drivers` table row into our bilingual UI `Driver` shape.
 */
export function mapSupabaseDriverToUiDriver(
  row: SupabaseDriverRow,
  foundingOverride?: boolean
): Driver {
  const dist = resolveCanonicalDistrict(row.district || "Mandi");
  const cleanLoc = (row.location || dist.en).trim().replace(/,+$/, "");
  const cleanPhone = normalizeTenDigitPhone(row.phone);
  const cleanWhatsapp =
    normalizeTenDigitPhone(row.whatsapp) || cleanPhone;
  const seats = parseSeatsFromCapacity(row.capacity || "4 Seater");
  const expYears = Number(row.experience_years) || 1;
  const vehicleName = (row.vehicle_name || "Commercial Taxi").trim();
  const fullName = (row.full_name || "Verified Driver").trim();
  const unionText = row.union_name?.trim() || "";

  const profileImg = (row.profile_photo_url || row.profile_photo || "").trim();
  const frontImg = (row.front_photo_url || row.front_photo || "").trim();

  return {
    id: row.id,
    name: { en: fullName, hi: fullName },
    photo: profileImg || frontImg || "/images/drivers/driver-1.svg",
    location: { en: cleanLoc, hi: cleanLoc },
    district: dist,
    vehicle: { en: vehicleName, hi: vehicleName },
    vehicleNumber: (row.taxi_number || "").toUpperCase(),
    seats,
    phone: cleanPhone,
    whatsapp: cleanWhatsapp,
    unionName: unionText || undefined,
    taxiPhotos: {
      front: frontImg || undefined,
    },
    experienceYears: expYears,
    rating: 4.9,
    trips: "Verified",
    verified: Boolean(row.is_verified),
    isFoundingDriver:
      foundingOverride !== undefined
        ? foundingOverride
        : isFoundingLaunchDriver(row.created_at, Boolean(row.is_verified)),
    available: true,
    availabilityText: { en: "Available 24/7", hi: "24/7 उपलब्ध" },
    routeTag: {
      en: `${cleanLoc}, ${dist.en} & All Himachal Routes`,
      hi: `${cleanLoc}, ${dist.hi} व सभी हिमाचल रूट`,
    },
    languagesSpoken: {
      en: "Hindi, Pahari, English",
      hi: "हिंदी, पहाड़ी, अंग्रेज़ी",
    },
    bio: {
      en: unionText
        ? `Verified yellow-plate commercial taxi operator (${row.taxi_number}) based in ${cleanLoc}, ${dist.en} with ${expYears} years of hill driving experience. Affiliated with ${unionText}.`
        : `Verified yellow-plate commercial taxi operator (${row.taxi_number}) based in ${cleanLoc}, ${dist.en} with ${expYears} years of safe mountain driving experience across Himachal Pradesh.`,
      hi: unionText
        ? `${cleanLoc}, ${dist.hi} स्थित सत्यापित पीली नंबर प्लेट कमर्शियल टैक्सी चालक (${row.taxi_number}), जिन्हें पहाड़ी सड़कों पर ${expYears} वर्षों का अनुभव है। यूनियन: ${unionText}।`
        : `${cleanLoc}, ${dist.hi} स्थित सत्यापित पीली नंबर प्लेट कमर्शियल टैक्सी चालक (${row.taxi_number}), जिन्हें हिमाचल की सड़कों पर ${expYears} वर्षों का सुरक्षित ड्राइविंग अनुभव है।`,
    },
    routesCovered: [
      {
        en: `${cleanLoc} & ${dist.en} Local / Outstation Trips`,
        hi: `${cleanLoc} व ${dist.hi} लोकल एवं बाहरी यात्रा`,
      },
      {
        en: `${dist.en} ↔ Chandigarh / Airport / Hospital Drops`,
        hi: `${dist.hi} ↔ चंडीगढ़ / एयरपोर्ट / अस्पताल सेवा`,
      },
      {
        en: "All 12 Himachal Pradesh Districts & Sightseeing",
        hi: "हिमाचल प्रदेश के सभी 12 ज़िलों व पर्यटन यात्रा",
      },
    ],
    vehicleFeatures: [
      {
        en: `Verified Yellow Commercial Plate (${row.taxi_number})`,
        hi: `सत्यापित पीली कमर्शियल नंबर प्लेट (${row.taxi_number})`,
      },
      {
        en: `${seats}-Seater Clean & Comfortable Cabin`,
        hi: `${seats}-सीटर साफ़ और आरामदायक केबिन`,
      },
      {
        en: "AC, Mountain Heater & Luggage Space",
        hi: "एसी, हीटर और सामान रखने की सुविधा",
      },
      {
        en: "Direct Driver Call & WhatsApp — 0% Commission",
        hi: "सीधा ड्राइवर कॉल व व्हाट्सएप — 0% कमीशन",
      },
    ],
  };
}

const VERIFIED_DRIVERS_CACHE_TTL_MS = 60_000;

/**
 * Explicit public column projection for `public.drivers`.
 * Excludes private/internal fields (`email`, `user_id`, `declaration_accepted`).
 */
const PUBLIC_DRIVER_COLUMNS =
  "id, full_name, taxi_number, vehicle_name, capacity, experience_years, union_name, location, district, phone, whatsapp, profile_photo_url, front_photo_url, status, is_verified, created_at";

const PUBLIC_DRIVER_COLUMNS_NO_CREATED_AT =
  "id, full_name, taxi_number, vehicle_name, capacity, experience_years, union_name, location, district, phone, whatsapp, profile_photo_url, front_photo_url, status, is_verified";

let verifiedDriversCache: {
  data: Driver[];
  timestamp: number;
} | null = null;

let verifiedDriversInflight: Promise<Driver[]> | null = null;

/**
 * Fetches verified drivers (`is_verified = true`) from Supabase with a lightweight
 * 60-second in-memory cache + in-flight deduplication so navigating `/` -> `/drivers`
 * does not re-download the same driver list twice.
 * Falls back to `TOP_DRIVERS` only when Supabase is unconfigured, errors, or returns 0 verified rows.
 */
export async function fetchVerifiedDrivers(
  forceRefresh = false
): Promise<Driver[]> {
  if (!isSupabaseConfigured) {
    return TOP_DRIVERS;
  }

  const now = Date.now();
  if (
    !forceRefresh &&
    verifiedDriversCache &&
    now - verifiedDriversCache.timestamp < VERIFIED_DRIVERS_CACHE_TTL_MS
  ) {
    return verifiedDriversCache.data;
  }

  if (!forceRefresh && verifiedDriversInflight) {
    return verifiedDriversInflight;
  }

  const loadPromise = (async (): Promise<Driver[]> => {
    try {
      let { data, error } = await supabase
        .from("drivers")
        .select(PUBLIC_DRIVER_COLUMNS)
        .eq("is_verified", true)
        .order("created_at", { ascending: false });

      // Retry without order("created_at") if schema uses a different timestamp column
      if (error && /created_at/i.test(error.message)) {
        const retry = await supabase
          .from("drivers")
          .select(PUBLIC_DRIVER_COLUMNS_NO_CREATED_AT)
          .eq("is_verified", true);
        data = retry.data as typeof data;
        error = retry.error;
      }

      if (error || !data || data.length === 0) {
        return TOP_DRIVERS;
      }

      const rows = data as SupabaseDriverRow[];
      const totalRows = rows.length;
      const mapped = rows.map((row, idx) => {
        // Rows are ordered by `created_at` descending (newest first), so the earliest
        // `MAX_FOUNDING_DRIVERS_COUNT` verified drivers sit at the tail of `rows`.
        const isWithinFirstHundred =
          totalRows <= MAX_FOUNDING_DRIVERS_COUNT ||
          idx >= totalRows - MAX_FOUNDING_DRIVERS_COUNT;
        const qualifies =
          isWithinFirstHundred &&
          isFoundingLaunchDriver(row.created_at, Boolean(row.is_verified));
        return mapSupabaseDriverToUiDriver(row, qualifies);
      });
      verifiedDriversCache = {
        data: mapped,
        timestamp: Date.now(),
      };
      return mapped;
    } catch {
      return TOP_DRIVERS;
    } finally {
      verifiedDriversInflight = null;
    }
  })();

  verifiedDriversInflight = loadPromise;
  return loadPromise;
}

const OPEN_DAILY_CABS_CACHE_TTL_MS = 45_000;

let openDailyCabsCache: {
  data: SupabaseDailyCabRow[];
  timestamp: number;
} | null = null;

let openDailyCabsInflight: Promise<SupabaseDailyCabRow[]> | null = null;

/**
 * Fetches upcoming open Daily Cabs (`status = 'open'`, `travel_date >= today`, seats > 0)
 * with a lightweight 45-second in-memory cache to protect Supabase free-tier limits.
 */
export async function fetchOpenDailyCabs(
  forceRefresh = false
): Promise<SupabaseDailyCabRow[]> {
  if (!isSupabaseConfigured) {
    return [];
  }

  const now = Date.now();
  if (
    !forceRefresh &&
    openDailyCabsCache &&
    now - openDailyCabsCache.timestamp < OPEN_DAILY_CABS_CACHE_TTL_MS
  ) {
    return openDailyCabsCache.data;
  }

  if (!forceRefresh && openDailyCabsInflight) {
    return openDailyCabsInflight;
  }

  const loadPromise = (async (): Promise<SupabaseDailyCabRow[]> => {
    try {
      const todayIso = getLocalTodayIso();
      const { data, error } = await supabase
        .from("daily_cabs")
        .select("*")
        .eq("status", "open")
        .gte("travel_date", todayIso)
        .order("travel_date", { ascending: true })
        .limit(40);

      if (error || !data) {
        return [];
      }

      const validOpen = (data as SupabaseDailyCabRow[]).filter((cab) => {
        const total = Math.max(1, Number(cab.total_seats) || 4);
        const booked = Math.max(0, Number(cab.booked_seats) || 0);
        return total - booked > 0;
      });

      openDailyCabsCache = {
        data: validOpen,
        timestamp: Date.now(),
      };
      return validOpen;
    } catch {
      return [];
    } finally {
      openDailyCabsInflight = null;
    }
  })();

  openDailyCabsInflight = loadPromise;
  return loadPromise;
}

/**
 * Returns any active upcoming open Daily Cabs belonging to a specific driver
 * (matched by `driver_id` or normalized `taxi_number`), reusing the 45s cache.
 */
export async function fetchDriverOpenDailyCabs(
  driverId: string | number,
  taxiNumber?: string | null
): Promise<SupabaseDailyCabRow[]> {
  const allOpen = await fetchOpenDailyCabs();
  if (allOpen.length === 0) return [];

  const targetIdStr = String(driverId || "").trim();
  const targetPlate = (taxiNumber || "")
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();

  return allOpen.filter((cab) => {
    if (
      targetIdStr &&
      cab.driver_id !== null &&
      cab.driver_id !== undefined &&
      String(cab.driver_id) === targetIdStr
    ) {
      return true;
    }
    if (targetPlate) {
      const cabPlate = (cab.taxi_number || "")
        .replace(/[^A-Za-z0-9]/g, "")
        .toUpperCase();
      if (cabPlate && cabPlate === targetPlate) {
        return true;
      }
    }
    return false;
  });
}

/**
 * Fetches unique `from_location` and `to_location` strings from `public.daily_cabs`
 * to enrich smart location autocomplete suggestions while typing.
 */
export async function fetchUniqueDailyCabLocations(): Promise<string[]> {
  if (!isSupabaseConfigured) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from("daily_cabs")
      .select("from_location, to_location")
      .limit(250);

    if (error || !data) {
      return [];
    }

    const seen = new Map<string, string>();
    for (const row of data as {
      from_location?: string | null;
      to_location?: string | null;
    }[]) {
      for (const raw of [row.from_location, row.to_location]) {
        const cleaned = (raw || "").trim();
        if (cleaned) {
          const key = cleaned.toLowerCase();
          if (!seen.has(key)) {
            seen.set(key, cleaned);
          }
        }
      }
    }
    return Array.from(seen.values());
  } catch {
    return [];
  }
}

/**
 * Fetches a single verified driver by `id` (supports UUID or numeric ID),
 * with fallback lookup in `TOP_DRIVERS` or non-rejected direct link rows.
 */
export async function fetchVerifiedDriverById(
  rawId: string
): Promise<Driver | null> {
  const fallbackMatch =
    TOP_DRIVERS.find((d) => String(d.id) === String(rawId)) || null;

  if (!isSupabaseConfigured) {
    return fallbackMatch;
  }

  try {
    const { data, error } = await supabase
      .from("drivers")
      .select(PUBLIC_DRIVER_COLUMNS)
      .eq("id", rawId)
      .eq("is_verified", true)
      .maybeSingle();

    if (!error && data) {
      return mapSupabaseDriverToUiDriver(data as SupabaseDriverRow);
    }

    const { data: directRow } = await supabase
      .from("drivers")
      .select(PUBLIC_DRIVER_COLUMNS)
      .eq("id", rawId)
      .neq("status", "rejected")
      .maybeSingle();

    if (directRow) {
      return mapSupabaseDriverToUiDriver(directRow as SupabaseDriverRow);
    }

    return fallbackMatch;
  } catch {
    return fallbackMatch;
  }
}
