export interface BilingualText {
  en: string;
  hi: string;
}

export type HimachalDistrictKey =
  | "Bilaspur"
  | "Chamba"
  | "Hamirpur"
  | "Kangra"
  | "Kinnaur"
  | "Kullu"
  | "Lahaul & Spiti"
  | "Mandi"
  | "Shimla"
  | "Sirmaur"
  | "Solan"
  | "Una";

export interface HimachalDistrictOption {
  value: HimachalDistrictKey;
  label: BilingualText;
}

export const HIMACHAL_DISTRICTS: HimachalDistrictOption[] = [
  { value: "Bilaspur", label: { en: "Bilaspur", hi: "बिलासपुर" } },
  { value: "Chamba", label: { en: "Chamba", hi: "चंबा" } },
  { value: "Hamirpur", label: { en: "Hamirpur", hi: "हमीरपुर" } },
  { value: "Kangra", label: { en: "Kangra", hi: "कांगड़ा" } },
  { value: "Kinnaur", label: { en: "Kinnaur", hi: "किन्नौर" } },
  { value: "Kullu", label: { en: "Kullu", hi: "कुल्लू" } },
  { value: "Lahaul & Spiti", label: { en: "Lahaul & Spiti", hi: "लाहौल और स्पीति" } },
  { value: "Mandi", label: { en: "Mandi", hi: "मंडी" } },
  { value: "Shimla", label: { en: "Shimla", hi: "शिमला" } },
  { value: "Sirmaur", label: { en: "Sirmaur", hi: "सिरमौर" } },
  { value: "Solan", label: { en: "Solan", hi: "सोलन" } },
  { value: "Una", label: { en: "Una", hi: "ऊना" } },
];

export interface DriverDistrict {
  en: HimachalDistrictKey;
  hi: string;
}

export interface Driver {
  id: number | string;
  name: BilingualText;
  photo: string;
  /** Free-form village, town, or tehsil text */
  location: BilingualText;
  /** Exact canonical Himachal Pradesh district (always displayed last) */
  district: DriverDistrict;
  vehicle: BilingualText;
  vehicleNumber: string;
  seats: number;
  phone: string;
  whatsapp?: string;
  unionName?: string;
  taxiPhotos?: {
    front?: string;
  };
  experienceYears: number;
  rating: number;
  trips: string;
  verified: boolean;
  isFoundingDriver?: boolean;
  available: boolean;
  availabilityText: BilingualText;
  routeTag: BilingualText;
  languagesSpoken: BilingualText;
  bio: BilingualText;
  routesCovered: BilingualText[];
  vehicleFeatures: BilingualText[];
}

export interface HimachalLocation {
  id: string;
  query: string;
  town: BilingualText;
  district: HimachalDistrictKey;
  label: BilingualText;
}

export interface SearchSuggestionItem {
  id: string;
  kind: "location" | "driver" | "vehicle";
  /** Value placed into the search input when clicked */
  fillQuery: BilingualText;
  /** Canonical Himachal district synced when clicked */
  district: HimachalDistrictKey;
  /** Display label shown inside the dropdown */
  label: BilingualText;
}

/**
 * Curated Himachal towns, villages, tehsils & markets merged with dynamic driver locations.
 */
export const BASE_HIMACHAL_LOCATIONS: HimachalLocation[] = [
  // Mandi District
  {
    id: "sarkaghat-mandi",
    query: "Sarkaghat",
    town: { en: "Sarkaghat", hi: "सरकाघाट" },
    district: "Mandi",
    label: { en: "Sarkaghat, Mandi", hi: "सरकाघाट, मंडी" },
  },
  {
    id: "ropri-mandi",
    query: "Ropri",
    town: { en: "Ropri", hi: "रोपड़ी" },
    district: "Mandi",
    label: { en: "Ropri, Mandi", hi: "रोपड़ी, मंडी" },
  },
  {
    id: "tihra-mandi",
    query: "Tihra",
    town: { en: "Tihra", hi: "टिहरा" },
    district: "Mandi",
    label: { en: "Tihra, Mandi", hi: "टिहरा, मंडी" },
  },
  {
    id: "joginder-nagar-mandi",
    query: "Joginder Nagar",
    town: { en: "Joginder Nagar", hi: "जोगिंदर नगर" },
    district: "Mandi",
    label: { en: "Joginder Nagar, Mandi", hi: "जोगिंदर नगर, मंडी" },
  },
  {
    id: "dharmpur-mandi",
    query: "Dharampur",
    town: { en: "Dharampur", hi: "धरमपुर" },
    district: "Mandi",
    label: { en: "Dharampur, Mandi", hi: "धरमपुर, मंडी" },
  },
  {
    id: "sandhole-mandi",
    query: "Sandhole",
    town: { en: "Sandhole", hi: "संधोल" },
    district: "Mandi",
    label: { en: "Sandhole, Mandi", hi: "संधोल, मंडी" },
  },
  {
    id: "ner-chowk-mandi",
    query: "Ner Chowk",
    town: { en: "Ner Chowk", hi: "नेर चौक" },
    district: "Mandi",
    label: { en: "Ner Chowk, Mandi", hi: "नेर चौक, मंडी" },
  },
  {
    id: "sundernagar-mandi",
    query: "Sundernagar",
    town: { en: "Sundernagar", hi: "सुंदरनगर" },
    district: "Mandi",
    label: { en: "Sundernagar, Mandi", hi: "सुंदरनगर, मंडी" },
  },
  {
    id: "rewalsar-mandi",
    query: "Rewalsar",
    town: { en: "Rewalsar", hi: "रिवालसर" },
    district: "Mandi",
    label: { en: "Rewalsar, Mandi", hi: "रिवालसर, मंडी" },
  },
  {
    id: "karsog-mandi",
    query: "Karsog",
    town: { en: "Karsog", hi: "करसोग" },
    district: "Mandi",
    label: { en: "Karsog, Mandi", hi: "करसोग, मंडी" },
  },
  {
    id: "mandi-mandi",
    query: "Mandi",
    town: { en: "Mandi", hi: "मंडी" },
    district: "Mandi",
    label: { en: "Mandi, Mandi", hi: "मंडी, मंडी" },
  },

  // Hamirpur District
  {
    id: "awah-devi-hamirpur",
    query: "Awah Devi",
    town: { en: "Awah Devi", hi: "अवाह देवी" },
    district: "Hamirpur",
    label: { en: "Awah Devi, Hamirpur", hi: "अवाह देवी, हमीरपुर" },
  },
  {
    id: "jahu-hamirpur",
    query: "Jahu",
    town: { en: "Jahu", hi: "जाहू" },
    district: "Hamirpur",
    label: { en: "Jahu, Hamirpur", hi: "जाहू, हमीरपुर" },
  },
  {
    id: "bhoranj-hamirpur",
    query: "Bhoranj",
    town: { en: "Bhoranj", hi: "भोरंज" },
    district: "Hamirpur",
    label: { en: "Bhoranj, Hamirpur", hi: "भोरंज, हमीरपुर" },
  },
  {
    id: "barsar-hamirpur",
    query: "Barsar",
    town: { en: "Barsar", hi: "बड़सर" },
    district: "Hamirpur",
    label: { en: "Barsar, Hamirpur", hi: "बड़सर, हमीरपुर" },
  },
  {
    id: "nadaun-hamirpur",
    query: "Nadaun",
    town: { en: "Nadaun", hi: "नादौन" },
    district: "Hamirpur",
    label: { en: "Nadaun, Hamirpur", hi: "नादौन, हमीरपुर" },
  },
  {
    id: "sujanpur-hamirpur",
    query: "Sujanpur",
    town: { en: "Sujanpur", hi: "सुजानपुर" },
    district: "Hamirpur",
    label: { en: "Sujanpur, Hamirpur", hi: "सुजानपुर, हमीरपुर" },
  },
  {
    id: "hamirpur-hamirpur",
    query: "Hamirpur",
    town: { en: "Hamirpur", hi: "हमीरपुर" },
    district: "Hamirpur",
    label: { en: "Hamirpur, Hamirpur", hi: "हमीरपुर, हमीरपुर" },
  },

  // Kangra District
  {
    id: "dharamshala-kangra",
    query: "Dharamshala",
    town: { en: "Dharamshala", hi: "धर्मशाला" },
    district: "Kangra",
    label: { en: "Dharamshala, Kangra", hi: "धर्मशाला, कांगड़ा" },
  },
  {
    id: "mcleodganj-kangra",
    query: "McLeodganj",
    town: { en: "McLeodganj", hi: "मैक्लोडगंज" },
    district: "Kangra",
    label: { en: "McLeodganj, Kangra", hi: "मैक्लोडगंज, कांगड़ा" },
  },
  {
    id: "palampur-kangra",
    query: "Palampur",
    town: { en: "Palampur", hi: "पालमपुर" },
    district: "Kangra",
    label: { en: "Palampur, Kangra", hi: "पालमपुर, कांगड़ा" },
  },
  {
    id: "baroh-kangra",
    query: "Baroh",
    town: { en: "Baroh", hi: "बरोह" },
    district: "Kangra",
    label: { en: "Baroh, Kangra", hi: "बरोह, कांगड़ा" },
  },
  {
    id: "baijnath-kangra",
    query: "Baijnath",
    town: { en: "Baijnath", hi: "बैजनाथ" },
    district: "Kangra",
    label: { en: "Baijnath, Kangra", hi: "बैजनाथ, कांगड़ा" },
  },
  {
    id: "nurpur-kangra",
    query: "Nurpur",
    town: { en: "Nurpur", hi: "नूरपुर" },
    district: "Kangra",
    label: { en: "Nurpur, Kangra", hi: "नूरपुर, कांगड़ा" },
  },
  {
    id: "jawalamukhi-kangra",
    query: "Jawalamukhi",
    town: { en: "Jawalamukhi", hi: "ज्वालामुखी" },
    district: "Kangra",
    label: { en: "Jawalamukhi, Kangra", hi: "ज्वालामुखी, कांगड़ा" },
  },
  {
    id: "kangra-kangra",
    query: "Kangra",
    town: { en: "Kangra", hi: "कांगड़ा" },
    district: "Kangra",
    label: { en: "Kangra, Kangra", hi: "कांगड़ा, कांगड़ा" },
  },

  // Kullu District
  {
    id: "manali-kullu",
    query: "Manali",
    town: { en: "Manali", hi: "मनाली" },
    district: "Kullu",
    label: { en: "Manali, Kullu", hi: "मनाली, कुल्लू" },
  },
  {
    id: "kullu-kullu",
    query: "Kullu",
    town: { en: "Kullu", hi: "कुल्लू" },
    district: "Kullu",
    label: { en: "Kullu, Kullu", hi: "कुल्लू, कुल्लू" },
  },
  {
    id: "bhuntar-kullu",
    query: "Bhuntar",
    town: { en: "Bhuntar", hi: "भुंतर" },
    district: "Kullu",
    label: { en: "Bhuntar, Kullu", hi: "भुंतर, कुल्लू" },
  },
  {
    id: "kasol-kullu",
    query: "Kasol",
    town: { en: "Kasol", hi: "कसोल" },
    district: "Kullu",
    label: { en: "Kasol, Kullu", hi: "कसोल, कुल्लू" },
  },
  {
    id: "banjar-kullu",
    query: "Banjar",
    town: { en: "Banjar", hi: "बंजार" },
    district: "Kullu",
    label: { en: "Banjar, Kullu", hi: "बंजार, कुल्लू" },
  },

  // Shimla District
  {
    id: "shimla-shimla",
    query: "Shimla",
    town: { en: "Shimla", hi: "शिमला" },
    district: "Shimla",
    label: { en: "Shimla, Shimla", hi: "शिमला, शिमला" },
  },
  {
    id: "shoghi-shimla",
    query: "Shoghi",
    town: { en: "Shoghi", hi: "शोघी" },
    district: "Shimla",
    label: { en: "Shoghi, Shimla", hi: "शोघी, शिमला" },
  },
  {
    id: "kufri-shimla",
    query: "Kufri",
    town: { en: "Kufri", hi: "कुफरी" },
    district: "Shimla",
    label: { en: "Kufri, Shimla", hi: "कुफरी, शिमला" },
  },
  {
    id: "narkanda-shimla",
    query: "Narkanda",
    town: { en: "Narkanda", hi: "नारकंडा" },
    district: "Shimla",
    label: { en: "Narkanda, Shimla", hi: "नारकंडा, शिमला" },
  },
  {
    id: "rohru-shimla",
    query: "Rohru",
    town: { en: "Rohru", hi: "रोहड़ू" },
    district: "Shimla",
    label: { en: "Rohru, Shimla", hi: "रोहड़ू, शिमला" },
  },
  {
    id: "rampur-shimla",
    query: "Rampur Bushahr",
    town: { en: "Rampur Bushahr", hi: "रामपुर बुशहर" },
    district: "Shimla",
    label: { en: "Rampur Bushahr, Shimla", hi: "रामपुर बुशहर, शिमला" },
  },

  // Bilaspur District
  {
    id: "bilaspur-bilaspur",
    query: "Bilaspur",
    town: { en: "Bilaspur", hi: "बिलासपुर" },
    district: "Bilaspur",
    label: { en: "Bilaspur, Bilaspur", hi: "बिलासपुर, बिलासपुर" },
  },
  {
    id: "ghumarwin-bilaspur",
    query: "Ghumarwin",
    town: { en: "Ghumarwin", hi: "घुमारवीं" },
    district: "Bilaspur",
    label: { en: "Ghumarwin, Bilaspur", hi: "घुमारवीं, बिलासपुर" },
  },

  // Una District
  {
    id: "una-una",
    query: "Una",
    town: { en: "Una", hi: "ऊना" },
    district: "Una",
    label: { en: "Una, Una", hi: "ऊना, ऊना" },
  },
  {
    id: "amb-una",
    query: "Amb",
    town: { en: "Amb", hi: "अम्ब" },
    district: "Una",
    label: { en: "Amb, Una", hi: "अम्ब, ऊना" },
  },
  {
    id: "chintpurni-una",
    query: "Chintpurni",
    town: { en: "Chintpurni", hi: "चिंतपूर्णी" },
    district: "Una",
    label: { en: "Chintpurni, Una", hi: "चिंतपूर्णी, ऊना" },
  },

  // Solan District
  {
    id: "solan-solan",
    query: "Solan",
    town: { en: "Solan", hi: "सोलन" },
    district: "Solan",
    label: { en: "Solan, Solan", hi: "सोलन, सोलन" },
  },
  {
    id: "baddi-solan",
    query: "Baddi",
    town: { en: "Baddi", hi: "बद्दी" },
    district: "Solan",
    label: { en: "Baddi, Solan", hi: "बद्दी, सोलन" },
  },
  {
    id: "kasauli-solan",
    query: "Kasauli",
    town: { en: "Kasauli", hi: "कसौली" },
    district: "Solan",
    label: { en: "Kasauli, Solan", hi: "कसौली, सोलन" },
  },
  {
    id: "nalagarh-solan",
    query: "Nalagarh",
    town: { en: "Nalagarh", hi: "नालागढ़" },
    district: "Solan",
    label: { en: "Nalagarh, Solan", hi: "नालागढ़, सोलन" },
  },

  // Chamba District
  {
    id: "chamba-chamba",
    query: "Chamba",
    town: { en: "Chamba", hi: "चंबा" },
    district: "Chamba",
    label: { en: "Chamba, Chamba", hi: "चंबा, चंबा" },
  },
  {
    id: "dalhousie-chamba",
    query: "Dalhousie",
    town: { en: "Dalhousie", hi: "डलहौज़ी" },
    district: "Chamba",
    label: { en: "Dalhousie, Chamba", hi: "डलहौज़ी, चंबा" },
  },
  {
    id: "bharmour-chamba",
    query: "Bharmour",
    town: { en: "Bharmour", hi: "भरमौर" },
    district: "Chamba",
    label: { en: "Bharmour, Chamba", hi: "भरमौर, चंबा" },
  },

  // Sirmaur District
  {
    id: "nahan-sirmaur",
    query: "Nahan",
    town: { en: "Nahan", hi: "नाहन" },
    district: "Sirmaur",
    label: { en: "Nahan, Sirmaur", hi: "नाहन, सिरमौर" },
  },
  {
    id: "paonta-sahib-sirmaur",
    query: "Paonta Sahib",
    town: { en: "Paonta Sahib", hi: "पांवटा साहिब" },
    district: "Sirmaur",
    label: { en: "Paonta Sahib, Sirmaur", hi: "पांवटा साहिब, सिरमौर" },
  },
  {
    id: "rajgarh-sirmaur",
    query: "Rajgarh",
    town: { en: "Rajgarh", hi: "राजगढ़" },
    district: "Sirmaur",
    label: { en: "Rajgarh, Sirmaur", hi: "राजगढ़, सिरमौर" },
  },

  // Kinnaur District
  {
    id: "reckong-peo-kinnaur",
    query: "Reckong Peo",
    town: { en: "Reckong Peo", hi: "रिकांग पिओ" },
    district: "Kinnaur",
    label: { en: "Reckong Peo, Kinnaur", hi: "रिकांग पिओ, किन्नौर" },
  },
  {
    id: "kalpa-kinnaur",
    query: "Kalpa",
    town: { en: "Kalpa", hi: "कल्पा" },
    district: "Kinnaur",
    label: { en: "Kalpa, Kinnaur", hi: "कल्पा, किन्नौर" },
  },
  {
    id: "sangla-kinnaur",
    query: "Sangla",
    town: { en: "Sangla", hi: "सांगला" },
    district: "Kinnaur",
    label: { en: "Sangla, Kinnaur", hi: "सांगला, किन्नौर" },
  },

  // Lahaul & Spiti District
  {
    id: "keylong-lahaul-spiti",
    query: "Keylong",
    town: { en: "Keylong", hi: "केलांग" },
    district: "Lahaul & Spiti",
    label: { en: "Keylong, Lahaul & Spiti", hi: "केलांग, लाहौल और स्पीति" },
  },
  {
    id: "kaza-lahaul-spiti",
    query: "Kaza",
    town: { en: "Kaza", hi: "काज़ा" },
    district: "Lahaul & Spiti",
    label: { en: "Kaza, Lahaul & Spiti", hi: "काज़ा, लाहौल और स्पीति" },
  },
  {
    id: "sissu-lahaul-spiti",
    query: "Sissu",
    town: { en: "Sissu", hi: "सिस्सू" },
    district: "Lahaul & Spiti",
    label: { en: "Sissu, Lahaul & Spiti", hi: "सिस्सू, लाहौल और स्पीति" },
  },
];

/**
 * Pure, Supabase-ready builder that dynamically extracts unique {location}, {district}
 * entries from live driver profiles and merges them with all 12 districts + base towns
 * without duplicates (case-insensitive).
 */
export function buildLocationSuggestions(
  drivers: Driver[] = []
): HimachalLocation[] {
  const deduped = new Map<string, HimachalLocation>();

  const addLocation = (
    townEnRaw: string,
    townHiRaw: string,
    districtEn: HimachalDistrictKey,
    districtHi: string
  ) => {
    const townEn = townEnRaw.trim().replace(/^,+|,+$/g, "").trim();
    const townHi = (townHiRaw.trim().replace(/^,+|,+$/g, "").trim()) || townEn;
    if (!townEn) return;

    const key = `${townEn.toLowerCase()}|${districtEn.toLowerCase()}`;
    if (deduped.has(key)) return;

    deduped.set(key, {
      id: `loc-${key.replace(/[^a-z0-9|]+/g, "-")}`,
      query: townEn,
      town: { en: townEn, hi: townHi },
      district: districtEn,
      label: {
        en: `${townEn}, ${districtEn}`,
        hi: `${townHi}, ${districtHi}`,
      },
    });
  };

  // 1. Dynamically extract every driver's village / market / tehsil + district
  for (const driver of drivers) {
    const fullLocEn = driver.location.en.trim().replace(/,+$/, "");
    const fullLocHi = driver.location.hi.trim().replace(/,+$/, "");
    const distEn = driver.district.en;
    const distHi = driver.district.hi;

    addLocation(fullLocEn, fullLocHi, distEn, distHi);

    // If driver entered comma-separated village + tehsil (e.g. "McLeodganj, Dharamshala"),
    // also index each individual sub-place paired with the district
    if (fullLocEn.includes(",")) {
      const partsEn = fullLocEn.split(",").map((p) => p.trim()).filter(Boolean);
      const partsHi = fullLocHi.split(",").map((p) => p.trim()).filter(Boolean);
      partsEn.forEach((partEn, idx) => {
        const partHi = partsHi[idx] || partEn;
        addLocation(partEn, partHi, distEn, distHi);
      });
    }
  }

  // 2. Merge curated Himachal towns, villages & tehsils
  for (const loc of BASE_HIMACHAL_LOCATIONS) {
    const distObj = HIMACHAL_DISTRICTS.find((d) => d.value === loc.district);
    const distHi = distObj ? distObj.label.hi : loc.district;
    addLocation(loc.town.en, loc.town.hi, loc.district, distHi);
  }

  // 3. Ensure all 12 canonical Himachal districts are searchable
  for (const dist of HIMACHAL_DISTRICTS) {
    addLocation(dist.label.en, dist.label.hi, dist.value, dist.label.hi);
  }

  return Array.from(deduped.values());
}

/**
 * Smart case-insensitive partial-match (substring) filter across dynamic locations,
 * districts, driver names, and vehicles — ready for 1+ / 2+ character queries.
 */
export function filterSearchSuggestions(
  rawQuery: string,
  locations: HimachalLocation[],
  drivers: Driver[] = []
): SearchSuggestionItem[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  // 1. Substring match across all dynamic + base locations
  const matchedLocations = locations
    .filter(
      (loc) =>
        loc.town.en.toLowerCase().includes(q) ||
        loc.town.hi.toLowerCase().includes(q) ||
        loc.district.toLowerCase().includes(q) ||
        loc.label.en.toLowerCase().includes(q) ||
        loc.label.hi.toLowerCase().includes(q)
    )
    .sort((a, b) => {
      const aTownExactStart =
        a.town.en.toLowerCase().startsWith(q) ||
        a.town.hi.toLowerCase().startsWith(q);
      const bTownExactStart =
        b.town.en.toLowerCase().startsWith(q) ||
        b.town.hi.toLowerCase().startsWith(q);
      if (aTownExactStart && !bTownExactStart) return -1;
      if (!aTownExactStart && bTownExactStart) return 1;

      const aWordStart = a.town.en
        .toLowerCase()
        .split(/[\s,]+/)
        .some((w) => w.startsWith(q));
      const bWordStart = b.town.en
        .toLowerCase()
        .split(/[\s,]+/)
        .some((w) => w.startsWith(q));
      if (aWordStart && !bWordStart) return -1;
      if (!aWordStart && bWordStart) return 1;

      return 0;
    })
    .map<SearchSuggestionItem>((loc) => ({
      id: loc.id,
      kind: "location",
      fillQuery: loc.town,
      district: loc.district,
      label: loc.label,
    }));

  // 2. Substring match across driver names and vehicles
  const driverAndVehicleItems: SearchSuggestionItem[] = [];
  const seenExtras = new Set<string>();

  for (const d of drivers) {
    const cleanLocEn = d.location.en.trim().replace(/,+$/, "");
    const cleanLocHi = d.location.hi.trim().replace(/,+$/, "");

    if (
      d.name.en.toLowerCase().includes(q) ||
      d.name.hi.toLowerCase().includes(q)
    ) {
      const key = `driver-${d.id}`;
      if (!seenExtras.has(key)) {
        seenExtras.add(key);
        driverAndVehicleItems.push({
          id: key,
          kind: "driver",
          fillQuery: d.name,
          district: d.district.en,
          label: {
            en: `${d.name.en} — ${cleanLocEn}, ${d.district.en}`,
            hi: `${d.name.hi} — ${cleanLocHi}, ${d.district.hi}`,
          },
        });
      }
    }

    if (
      d.vehicle.en.toLowerCase().includes(q) ||
      d.vehicle.hi.toLowerCase().includes(q)
    ) {
      const vKey = `vehicle-${d.vehicle.en.toLowerCase()}-${d.district.en.toLowerCase()}`;
      if (!seenExtras.has(vKey)) {
        seenExtras.add(vKey);
        driverAndVehicleItems.push({
          id: vKey,
          kind: "vehicle",
          fillQuery: d.vehicle,
          district: d.district.en,
          label: {
            en: `${d.vehicle.en} — ${cleanLocEn}, ${d.district.en}`,
            hi: `${d.vehicle.hi} — ${cleanLocHi}, ${d.district.hi}`,
          },
        });
      }
    }
  }

  return [...matchedLocations, ...driverAndVehicleItems];
}

/**
 * Shared partial-match driver filter used on /drivers — matches any substring across
 * driver.location, driver.district, combined "{location}, {district}", driver.name, and driver.vehicle.
 */
export function filterDrivers(
  drivers: Driver[],
  rawQuery: string,
  rawDistrict: string
): Driver[] {
  const q = rawQuery.trim().toLowerCase();
  const dist = rawDistrict.trim().toLowerCase();

  return drivers.filter((d) => {
    const matchesDistrict =
      !dist ||
      d.district.en.toLowerCase() === dist ||
      d.district.hi.toLowerCase() === dist;

    if (!matchesDistrict) return false;
    if (!q) return true;

    const cleanLocEn = d.location.en.trim().replace(/,+$/, "");
    const cleanLocHi = d.location.hi.trim().replace(/,+$/, "");
    const combinedEn = `${cleanLocEn}, ${d.district.en}`.toLowerCase();
    const combinedHi = `${cleanLocHi}, ${d.district.hi}`.toLowerCase();

    return (
      d.location.en.toLowerCase().includes(q) ||
      d.location.hi.toLowerCase().includes(q) ||
      d.district.en.toLowerCase().includes(q) ||
      d.district.hi.toLowerCase().includes(q) ||
      combinedEn.includes(q) ||
      combinedHi.includes(q) ||
      d.name.en.toLowerCase().includes(q) ||
      d.name.hi.toLowerCase().includes(q) ||
      d.vehicle.en.toLowerCase().includes(q) ||
      d.vehicle.hi.toLowerCase().includes(q)
    );
  });
}

export const TOP_DRIVERS: Driver[] = [
  {
    id: 1,
    name: { en: "Rajesh Thakur", hi: "राजेश ठाकुर" },
    photo: "/images/drivers/driver-1.svg",
    location: { en: "Sarkaghat", hi: "सरकाघाट" },
    district: { en: "Mandi", hi: "मंडी" },
    vehicle: { en: "Maruti Swift Dzire", hi: "मारुति स्विफ्ट डिज़ायर" },
    vehicleNumber: "HP 01M 4521",
    seats: 4,
    phone: "9816000101",
    experienceYears: 8,
    rating: 4.9,
    trips: "1,200+",
    verified: true,
    isFoundingDriver: true,
    available: true,
    availabilityText: { en: "Available 24/7", hi: "24/7 उपलब्ध" },
    routeTag: {
      en: "Local, Hospital & Chandigarh Drops",
      hi: "लोकल, अस्पताल व चंडीगढ़ ड्रॉप",
    },
    languagesSpoken: {
      en: "Hindi, Pahari, English",
      hi: "हिंदी, पहाड़ी, अंग्रेज़ी",
    },
    bio: {
      en: "Experienced Sarkaghat & Mandi local taxi operator specializing in punctual early-morning pickups, AIIMS Bilaspur / PGI Chandigarh hospital visits, and safe family travel across Himachal.",
      hi: "सरकाघाट और मंडी क्षेत्र के अनुभवी लोकल टैक्सी ड्राइवर। सुबह जल्दी पिकअप, एम्स बिलासपुर / पीजीआई चंडीगढ़ अस्पताल यात्रा और सुरक्षित पारिवारिक सफ़र के लिए विश्वसनीय नाम।",
    },
    routesCovered: [
      { en: "Sarkaghat ↔ Mandi & Sundernagar", hi: "सरकाघाट ↔ मंडी व सुंदरनगर" },
      { en: "Sarkaghat ↔ AIIMS Bilaspur", hi: "सरकाघाट ↔ एम्स बिलासपुर" },
      { en: "Mandi ↔ Chandigarh Airport / PGI", hi: "मंडी ↔ चंडीगढ़ एयरपोर्ट / पीजीआई" },
      { en: "Hamirpur, Rewalsar & Kullu Trips", hi: "हमीरपुर, रिवालसर व कुल्लू यात्रा" },
    ],
    vehicleFeatures: [
      { en: "AC & Heater Working", hi: "एसी और हीटर उपलब्ध" },
      { en: "Clean Sanitized Cabin", hi: "साफ़ और आरामदायक सीटें" },
      { en: "Roof Luggage Carrier", hi: "सामान के लिए रूफ़ कैरियर" },
      { en: "Commercial Hill Permit", hi: "वैध पहाड़ी कमर्शियल परमिट" },
    ],
  },
  {
    id: 2,
    name: { en: "Vikram Sharma", hi: "विक्रम शर्मा" },
    photo: "/images/drivers/driver-2.svg",
    location: { en: "Ner Chowk", hi: "नेर चौक" },
    district: { en: "Mandi", hi: "मंडी" },
    vehicle: { en: "Toyota Innova Crysta", hi: "टोयोटा इनोवा क्रिस्टा" },
    vehicleNumber: "HP 01M 7890",
    seats: 7,
    phone: "9816000102",
    experienceYears: 10,
    rating: 4.8,
    trips: "1,850+",
    verified: true,
    isFoundingDriver: true,
    available: true,
    availabilityText: { en: "Available Now", hi: "अभी उपलब्ध" },
    routeTag: {
      en: "Family Tours & Airport Transfers",
      hi: "फैमिली टूर व एयरपोर्ट ट्रांसफर",
    },
    languagesSpoken: {
      en: "Hindi, English, Pahari",
      hi: "हिंदी, अंग्रेज़ी, पहाड़ी",
    },
    bio: {
      en: "10 years of accident-free mountain driving in spacious 7-seater Innova Crysta. Ideal for large families, group sightseeing across Kullu-Manali, and Delhi/Chandigarh airport transfers.",
      hi: "7-सीटर इनोवा क्रिस्टा के साथ पहाड़ी सड़कों पर 10 वर्षों का सुरक्षित अनुभव। बड़े परिवारों, कुल्लू-मनाली टूर और दिल्ली/चंडीगढ़ एयरपोर्ट पिकअप-ड्रॉप के लिए उत्तम विकल्प।",
    },
    routesCovered: [
      { en: "Ner Chowk & Mandi ↔ Manali", hi: "नेर चौक व मंडी ↔ मनाली" },
      { en: "Mandi ↔ Chandigarh & Delhi Airport", hi: "मंडी ↔ चंडीगढ़ व दिल्ली एयरपोर्ट" },
      { en: "Prashar Lake & Barot Valley Tours", hi: "पराशर झील व बरोट घाटी टूर" },
      { en: "Medical College Ner Chowk Pickups", hi: "नेर चौक मेडिकल कॉलेज सेवा" },
    ],
    vehicleFeatures: [
      { en: "Captain Seats (7 Seater)", hi: "आरामदायक 7-सीटर केबिन" },
      { en: "Dual Zone Climate AC", hi: "ड्यूल-ज़ोन एसी व हीटर" },
      { en: "Extra Boot & Carrier Space", hi: "बड़े बैग रखने की भरपूर जगह" },
      { en: "First-Aid & Emergency Kit", hi: "फ़र्स्ट-एड और सुरक्षा किट" },
    ],
  },
  {
    id: 3,
    name: { en: "Amit Kumar", hi: "अमित कुमार" },
    photo: "/images/drivers/driver-3.svg",
    location: { en: "McLeodganj, Dharamshala", hi: "मैक्लोडगंज, धर्मशाला" },
    district: { en: "Kangra", hi: "कांगड़ा" },
    vehicle: { en: "Maruti Ertiga", hi: "मारुति अर्टिगा" },
    vehicleNumber: "HP 01D 3314",
    seats: 6,
    phone: "9816000103",
    experienceYears: 6,
    rating: 4.9,
    trips: "940+",
    verified: true,
    isFoundingDriver: true,
    available: true,
    availabilityText: { en: "Available 24/7", hi: "24/7 उपलब्ध" },
    routeTag: {
      en: "McLeodganj, Kangra & Pathankot",
      hi: "मैक्लोडगंज, कांगड़ा व पठानकोट",
    },
    languagesSpoken: {
      en: "Hindi, English, Kangri, Punjabi",
      hi: "हिंदी, अंग्रेज़ी, कांगड़ी, पंजाबी",
    },
    bio: {
      en: "Friendly Dharamshala-based driver covering Gaggal Airport, Pathankot Railway Station, McLeodganj sightseeing, Bir Billing, and Kangra Devi Shaktipeeth darshan.",
      hi: "धर्मशाला स्थित अनुभवी ड्राइवर — गग्गल एयरपोर्ट, पठानकोट रेलवे स्टेशन, मैक्लोडगंज भ्रमण, बीर बिलिंग और कांगड़ा शक्तिपीठ दर्शन यात्राओं के लिए सदैव तत्पर।",
    },
    routesCovered: [
      { en: "Dharamshala & McLeodganj Sightseeing", hi: "धर्मशाला व मैक्लोडगंज दर्शन" },
      { en: "Gaggal Airport & Pathankot Cantt", hi: "गग्गल एयरपोर्ट व पठानकोट कैंट" },
      { en: "Palampur, Baijnath & Bir Billing", hi: "पालमपुर, बैजनाथ व बीर बिलिंग" },
      { en: "Jawalamukhi, Chintpurni & Chamunda Ji", hi: "ज्वालामुखी, चिंतपूर्णी व चामुंडा जी" },
    ],
    vehicleFeatures: [
      { en: "6-Seater Family MPV", hi: "6-सीटर फैमिली गाड़ी" },
      { en: "Phone Charging Ports", hi: "मोबाइल चार्जिंग सुविधा" },
      { en: "AC & Mountain Heater", hi: "एसी और हीटर सुविधा" },
      { en: "All-India Tourist Permit", hi: "ऑल-इंडिया टूरिस्ट परमिट" },
    ],
  },
  {
    id: 4,
    name: { en: "Suresh Verma", hi: "सुरेश वर्मा" },
    photo: "/images/drivers/driver-4.svg",
    location: { en: "Manali", hi: "मनाली" },
    district: { en: "Kullu", hi: "कुल्लू" },
    vehicle: { en: "Toyota Etios", hi: "टोयोटा इटियोस" },
    vehicleNumber: "HP 01K 6029",
    seats: 4,
    phone: "9816000104",
    experienceYears: 12,
    rating: 4.7,
    trips: "2,100+",
    verified: true,
    isFoundingDriver: true,
    available: true,
    availabilityText: { en: "Available Now", hi: "अभी उपलब्ध" },
    routeTag: {
      en: "Atal Tunnel, Solang & Kullu Valley",
      hi: "अटल टनल, सोलंग व कुल्लू घाटी",
    },
    languagesSpoken: {
      en: "Hindi, Kulluvi, English",
      hi: "हिंदी, कुल्लवी, अंग्रेज़ी",
    },
    bio: {
      en: "Veteran high-altitude driver with 12 years of winter and snow-road experience across Manali, Solang Valley, Atal Tunnel, Sissu, Kasol, and Bhuntar Airport.",
      hi: "मनाली, सोलंग वैली, अटल टनल, सिस्सू, कसोल और भुंतर एयरपोर्ट के उच्च पर्वतीय व बर्फीले रास्तों पर 12 वर्षों का समृद्ध ड्राइविंग अनुभव।",
    },
    routesCovered: [
      { en: "Manali ↔ Solang Valley & Atal Tunnel", hi: "मनाली ↔ सोलंग वैली व अटल टनल" },
      { en: "Manali ↔ Bhuntar Airport & Kullu", hi: "मनाली ↔ भुंतर एयरपोर्ट व कुल्लू" },
      { en: "Kasol, Manikaran & Naggar Castle", hi: "कसोल, मणिकरण व नग्गर कैसल" },
      { en: "Manali ↔ Chandigarh Direct Drop", hi: "मनाली ↔ चंडीगढ़ सीधी टैक्सी" },
    ],
    vehicleFeatures: [
      { en: "Large Sedan Boot Space", hi: "बड़ा लगेज बूट स्पेस" },
      { en: "Snow-Ready Tyres & Heater", hi: "बर्फीले रास्तों के लिए उपयुक्त" },
      { en: "Smooth Hill Suspension", hi: "आरामदायक पहाड़ी सफ़र" },
      { en: "Local Sightseeing Guidance", hi: "स्थानीय पर्यटन मार्गदर्शन" },
    ],
  },
  {
    id: 5,
    name: { en: "Pankaj Rana", hi: "पंकज राणा" },
    photo: "/images/drivers/driver-5.svg",
    location: { en: "Shimla", hi: "शिमला" },
    district: { en: "Shimla", hi: "शिमला" },
    vehicle: { en: "Toyota Innova Hycross", hi: "टोयोटा इनोवा हाईक्रॉस" },
    vehicleNumber: "HP 01A 9105",
    seats: 7,
    phone: "9816000105",
    experienceYears: 7,
    rating: 4.8,
    trips: "1,150+",
    verified: true,
    isFoundingDriver: true,
    available: true,
    availabilityText: { en: "Available 24/7", hi: "24/7 उपलब्ध" },
    routeTag: {
      en: "Kufri, Narkanda & Kalka Station",
      hi: "कुफरी, नारकंडा व कालका स्टेशन",
    },
    languagesSpoken: {
      en: "Hindi, English, Pahari",
      hi: "हिंदी, अंग्रेज़ी, पहाड़ी",
    },
    bio: {
      en: "Premium Shimla taxi service in a modern 7-seater Innova Hycross. Punctual pickups for Kalka Toy Train station, Chandigarh Airport, Kufri, Mashobra, and Narkanda.",
      hi: "आधुनिक 7-सीटर इनोवा हाईक्रॉस के साथ शिमला में प्रीमियम टैक्सी सेवा। कालका रेलवे स्टेशन, चंडीगढ़ एयरपोर्ट, कुफरी, मशोबरा और नारकंडा के लिए समयबद्ध सेवा।",
    },
    routesCovered: [
      { en: "Shimla ↔ Kalka Station & Chandigarh", hi: "शिमला ↔ कालका स्टेशन व चंडीगढ़" },
      { en: "Shimla, Kufri, Mashobra & Naldehra", hi: "शिमला, कुफरी, मशोबरा व नालदेहरा" },
      { en: "Narkanda, Kotgarh & Kinnaur Circuit", hi: "नारकंडा, कोटगढ़ व किन्नौर रूट" },
      { en: "IGMC Hospital & University Drops", hi: "आईजीएमसी अस्पताल व यूनिवर्सिटी" },
    ],
    vehicleFeatures: [
      { en: "Hybrid Quiet Smooth Cabin", hi: "शांत और बेहद आरामदायक केबिन" },
      { en: "7 Plush Reclining Seats", hi: "7 प्रीमियम रिक्लाइनिंग सीटें" },
      { en: "USB-C Fast Charging", hi: "फ़ास्ट मोबाइल चार्जिंग" },
      { en: "Verified Commercial Badge", hi: "सत्यापित कमर्शियल लाइसेंस" },
    ],
  },
  {
    id: 6,
    name: { en: "Deepak Chandel", hi: "दीपक चंदेल" },
    photo: "/images/drivers/driver-6.svg",
    location: { en: "Hamirpur", hi: "हमीरपुर" },
    district: { en: "Hamirpur", hi: "हमीरपुर" },
    vehicle: { en: "Swift Dzire Tour", hi: "स्विफ्ट डिज़ायर टूर" },
    vehicleNumber: "HP 01H 2248",
    seats: 4,
    phone: "9816000106",
    experienceYears: 5,
    rating: 4.8,
    trips: "780+",
    verified: true,
    isFoundingDriver: true,
    available: true,
    availabilityText: { en: "Available Now", hi: "अभी उपलब्ध" },
    routeTag: {
      en: "NIT Hamirpur, Una & Bilaspur",
      hi: "एनआईटी हमीरपुर, ऊना व बिलासपुर",
    },
    languagesSpoken: {
      en: "Hindi, Pahari, English",
      hi: "हिंदी, पहाड़ी, अंग्रेज़ी",
    },
    bio: {
      en: "Reliable everyday cab operator in Hamirpur for NIT campus drops, Una Vande Bharat train connections, Baba Balak Nath Deotsidh visits, and Bilaspur/Chandigarh travel.",
      hi: "हमीरपुर में एनआईटी कैंपस, ऊना वंदे भारत रेलवे स्टेशन, बाबा बालक नाथ दियोटसिद्ध दर्शन और बिलासपुर/चंडीगढ़ यात्रा के लिए भरोसेमंद टैक्सी चालक।",
    },
    routesCovered: [
      { en: "Hamirpur ↔ Una Railway Station", hi: "हमीरपुर ↔ ऊना रेलवे स्टेशन" },
      { en: "Hamirpur ↔ Baba Balak Nath Deotsidh", hi: "हमीरपुर ↔ बाबा बालक नाथ दियोटसिद्ध" },
      { en: "NIT Hamirpur ↔ Chandigarh Airport", hi: "एनआईटी हमीरपुर ↔ चंडीगढ़ एयरपोर्ट" },
      { en: "Sujanpur, Nadaun & Bilaspur Routes", hi: "सुजानपुर, नादौन व बिलासपुर रूट" },
    ],
    vehicleFeatures: [
      { en: "Budget-Friendly Fair Rates", hi: "किफ़ायती और पारदर्शी किराया" },
      { en: "Full AC & Clean Interiors", hi: "एसी और साफ़-सुथरा केबिन" },
      { en: "24/7 Station Pickup Ready", hi: "रेलवे स्टेशन पिकअप के लिए तत्पर" },
      { en: "Safe Family Driver", hi: "परिवार के लिए सुरक्षित चालक" },
    ],
  },
];
