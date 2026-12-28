export type RouteGuideCategory = "tourist" | "airport_return" | "hospital";

export interface RouteFaqItem {
  q: string;
  a: string;
}

export interface TaxiRouteGuide {
  slug: string;
  from: string;
  to: string;
  category: RouteGuideCategory;
  title: string;
  hindiTitle: string;
  distanceKm: number;
  durationHrs: string;
  highlights: string[];
  faqs: RouteFaqItem[];
  relatedDistricts: string[];
  keywords: string[];
}

export interface RouteSeed {
  slug: string;
  from: string;
  to: string;
  category: RouteGuideCategory;
  title: string;
  hindiTitle: string;
  distanceKm: number;
  durationHrs: string;
  highlights: string[];
  relatedDistricts: string[];
  extraFaqs?: RouteFaqItem[];
}

function buildRouteGuide(seed: RouteSeed): TaxiRouteGuide {
  const defaultFaqs: RouteFaqItem[] = [
    {
      q: `How do I book a taxi from ${seed.from} to ${seed.to}?`,
      a: `Browse verified yellow-plate drivers on this page and call or WhatsApp them directly at 0% commission. Fare, pickup time, tolls, and trip details are discussed and settled directly with the driver.`,
    },
    {
      q: `How long does ${seed.from} to ${seed.to} take by taxi?`,
      a: `By commercial yellow-plate hill taxi, ${seed.from} to ${seed.to} covers about ${seed.distanceKm} km and usually takes ${seed.durationHrs}, depending on highway traffic, weather, and tea breaks.`,
    },
    {
      q: `Can I find an empty-return one-way cab on the ${seed.from} to ${seed.to} route?`,
      a: `Yes! Many verified Himachal taxi operators return empty after dropping passengers. Check the live Daily Cabs section on this page or on hptaxihub.com/daily-cabs to contact returning drivers directly.`,
    },
  ];

  return {
    slug: seed.slug,
    from: seed.from,
    to: seed.to,
    category: seed.category,
    title: seed.title,
    hindiTitle: seed.hindiTitle,
    distanceKm: seed.distanceKm,
    durationHrs: seed.durationHrs,
    highlights: seed.highlights,
    faqs: seed.extraFaqs ? [...seed.extraFaqs, ...defaultFaqs.slice(0, 2)] : defaultFaqs,
    relatedDistricts: seed.relatedDistricts,
    keywords: [
      `${seed.from} to ${seed.to} taxi`,
      `${seed.from} to ${seed.to} cab`,
      `${seed.from} to ${seed.to} one way cab`,
      `${seed.from} ${seed.to} return taxi`,
      "Himachal yellow plate taxi",
      "HP Taxi Hub",
      seed.hindiTitle,
    ],
  };
}

const ROUTE_SEEDS: RouteSeed[] = [
  // 1. Major Tourist Corridors
  {
    slug: "chandigarh-to-manali-taxi",
    from: "Chandigarh",
    to: "Manali",
    category: "tourist",
    title: "Chandigarh to Manali Taxi",
    hindiTitle: "चंडीगढ़ से मनाली टैक्सी व रिटर्न कैब",
    distanceKm: 305,
    durationHrs: "7.5 – 9 hrs",
    highlights: [
      "Direct 4-lane Kiratpur–Nerchowk–Mandi–Kullu highway corridor",
      "Experienced Himachal yellow-plate hill drivers familiar with Pandoh & Kullu valley",
      "Daily empty-return cabs available from Chandigarh Airport, Sector 17 & Railway Station",
    ],
    relatedDistricts: ["Kullu", "Mandi", "Bilaspur"],
  },
  {
    slug: "chandigarh-to-shimla-taxi",
    from: "Chandigarh",
    to: "Shimla",
    category: "tourist",
    title: "Chandigarh to Shimla Taxi",
    hindiTitle: "चंडीगढ़ से शिमला टैक्सी बुकिंग",
    distanceKm: 115,
    durationHrs: "3 – 4 hrs",
    highlights: [
      "Smooth NH-5 Himalayan Expressway via Parwanoo, Timber Trail & Solan",
      "Doorstep hotel drop near Mall Road Lift, Sanjauli, Kufri or Mashobra",
      "Frequent empty-return Himachal cabs leaving Chandigarh daily",
    ],
    relatedDistricts: ["Shimla", "Solan"],
  },
  {
    slug: "chandigarh-to-dharamshala-taxi",
    from: "Chandigarh",
    to: "Dharamshala",
    category: "tourist",
    title: "Chandigarh to Dharamshala Taxi",
    hindiTitle: "चंडीगढ़ से धर्मशाला व मैक्लोडगंज टैक्सी",
    distanceKm: 245,
    durationHrs: "5.5 – 6.5 hrs",
    highlights: [
      "Scenic route via Una, Amb, Chintpurni & Kangra valley",
      "Direct drop to Dharamshala, McLeodGanj, Bhagsu Nag & HPCA Stadium",
      "Verified Kangra & Una district yellow-plate operators at 0% commission",
    ],
    relatedDistricts: ["Kangra", "Una"],
  },
  {
    slug: "chandigarh-to-dalhousie-taxi",
    from: "Chandigarh",
    to: "Dalhousie",
    category: "tourist",
    title: "Chandigarh to Dalhousie Taxi",
    hindiTitle: "चंडीगढ़ से डलहौज़ी व खजियार टैक्सी",
    distanceKm: 315,
    durationHrs: "7 – 8.5 hrs",
    highlights: [
      "Comfortable highway drive via Hoshiarpur, Pathankot & Banikhet",
      "Optional sightseeing add-on for Khajjiar, Kalatop & Chamera Lake",
      "Local Chamba & Kangra yellow-plate hill drivers",
    ],
    relatedDistricts: ["Chamba", "Kangra"],
  },
  {
    slug: "delhi-to-manali-taxi",
    from: "Delhi",
    to: "Manali",
    category: "tourist",
    title: "Delhi to Manali Taxi",
    hindiTitle: "दिल्ली से मनाली टैक्सी व आउटस्टेशन कैब",
    distanceKm: 535,
    durationHrs: "11.5 – 13.5 hrs",
    highlights: [
      "Pickup from IGI Airport (T1/T2/T3), New Delhi Railway Station or NCR hotels",
      "Via Panipat, Ambala, Kiratpur Sahib, Bilaspur, Mandi & Kullu",
      "Direct HP yellow-plate operators — no middleman commission",
    ],
    relatedDistricts: ["Kullu", "Mandi", "Bilaspur"],
  },
  {
    slug: "delhi-to-shimla-taxi",
    from: "Delhi",
    to: "Shimla",
    category: "tourist",
    title: "Delhi to Shimla Taxi",
    hindiTitle: "दिल्ली से शिमला टैक्सी बुकिंग",
    distanceKm: 345,
    durationHrs: "7.5 – 9 hrs",
    highlights: [
      "Smooth NH-44 & NH-5 corridor via Murthal, Ambala, Zirakpur & Solan",
      "Ideal for family vacations, weekend Kufri/Naldehra trips & IGI Airport pickups",
      "Verified Himachal commercial permit vehicles with luggage carriers",
    ],
    relatedDistricts: ["Shimla", "Solan"],
  },
  {
    slug: "kalka-to-shimla-taxi",
    from: "Kalka",
    to: "Shimla",
    category: "tourist",
    title: "Kalka to Shimla Taxi",
    hindiTitle: "कालका रेलवे स्टेशन से शिमला टैक्सी",
    distanceKm: 90,
    durationHrs: "2.5 – 3.5 hrs",
    highlights: [
      "Instant pickup right outside Kalka Railway Station (Shatabdi / Kalka Mail arrivals)",
      "Faster, flexible alternative when Toy Train tickets are sold out",
      "Direct hotel drop in Shimla, Chail, Kufri or Mashobra",
    ],
    relatedDistricts: ["Shimla", "Solan"],
  },
  {
    slug: "pathankot-to-dalhousie-taxi",
    from: "Pathankot",
    to: "Dalhousie",
    category: "tourist",
    title: "Pathankot to Dalhousie Taxi",
    hindiTitle: "पठानकोट से डलहौज़ी टैक्सी सर्विस",
    distanceKm: 85,
    durationHrs: "2.5 – 3 hrs",
    highlights: [
      "Pickup from Pathankot Cantt (PTKC) & Pathankot Junction (PTK) railway stations",
      "Direct hill climb via Dunera & Banikhet to Dalhousie / Khajjiar",
      "Verified Chamba & Dalhousie yellow-plate operators",
    ],
    relatedDistricts: ["Chamba", "Kangra"],
  },
  {
    slug: "pathankot-to-dharamshala-taxi",
    from: "Pathankot",
    to: "Dharamshala",
    category: "tourist",
    title: "Pathankot to Dharamshala Taxi",
    hindiTitle: "पठानकोट से धर्मशाला व मैक्लोडगंज टैक्सी",
    distanceKm: 90,
    durationHrs: "2.5 – 3 hrs",
    highlights: [
      "Direct Pathankot station pickup via Nurpur & Shahpur to Dharamshala",
      "Easy drop to McLeodGanj, Naddi, Dharamkot & Kangra temples",
      "0% commission direct call with local Kangra valley drivers",
    ],
    relatedDistricts: ["Kangra", "Chamba"],
  },
  {
    slug: "manali-to-kasol-taxi",
    from: "Manali",
    to: "Kasol",
    category: "tourist",
    title: "Manali to Kasol Taxi",
    hindiTitle: "मनाली से कसोल व मणिकरण टैक्सी",
    distanceKm: 75,
    durationHrs: "2.5 – 3 hrs",
    highlights: [
      "Scenic Beas & Parvati Valley drive via Kullu and Bhuntar",
      "Optional stops at Kullu Shawl Factories, Rafting Point & Manikaran Sahib",
      "Local Kullu–Manali yellow-plate hill drivers",
    ],
    relatedDistricts: ["Kullu"],
  },
  {
    slug: "shimla-to-manali-taxi",
    from: "Shimla",
    to: "Manali",
    category: "tourist",
    title: "Shimla to Manali Taxi",
    hindiTitle: "शिमला से मनाली टैक्सी व टूर कैब",
    distanceKm: 250,
    durationHrs: "7 – 8.5 hrs",
    highlights: [
      "Classic Himachal mountain circuit via Sundernagar Lake, Mandi, Pandoh Dam & Kullu",
      "Great for honeymoon & family Shimla–Manali multi-day packages",
      "Experienced hill drivers from Shimla, Mandi & Kullu",
    ],
    relatedDistricts: ["Shimla", "Mandi", "Kullu"],
  },

  // 2. Airport, Local HP & Empty-Return Corridors
  {
    slug: "chandigarh-airport-to-shimla-cab",
    from: "Chandigarh Airport",
    to: "Shimla",
    category: "airport_return",
    title: "Chandigarh Airport to Shimla Cab",
    hindiTitle: "चंडीगढ़ एयरपोर्ट से शिमला कैब बुकिंग",
    distanceKm: 120,
    durationHrs: "3.5 – 4 hrs",
    highlights: [
      "Arrival-gate pickup at Shaheed Bhagat Singh International Airport (IXC), Mohali",
      "Flight-delay friendly coordination directly with your assigned HP driver",
      "Check live empty-return Shimla cabs on Daily Cabs for direct one-way trips",
    ],
    relatedDistricts: ["Shimla", "Solan"],
  },
  {
    slug: "chandigarh-airport-to-manali-cab",
    from: "Chandigarh Airport",
    to: "Manali",
    category: "airport_return",
    title: "Chandigarh Airport to Manali Cab",
    hindiTitle: "चंडीगढ़ एयरपोर्ट से मनाली टैक्सी कैब",
    distanceKm: 310,
    durationHrs: "7.5 – 9 hrs",
    highlights: [
      "Direct IXC Airport Mohali pickup to Manali via Kiratpur–Mandi–Kullu 4-lane highway",
      "Spacious Ertiga, Innova Crysta & Tempo Travellers for ski/trek luggage",
      "Zero airport broker markup — negotiate directly with verified Himachal drivers",
    ],
    relatedDistricts: ["Kullu", "Mandi"],
  },
  {
    slug: "chandigarh-to-sarkaghat-return-cab",
    from: "Chandigarh",
    to: "Sarkaghat",
    category: "airport_return",
    title: "Chandigarh to Sarkaghat Return Cab",
    hindiTitle: "चंडीगढ़ से सरकाघाट रिटर्न टैक्सी व डेली कैब",
    distanceKm: 205,
    durationHrs: "4.5 – 5.5 hrs",
    highlights: [
      "High-frequency empty-return cab corridor serving Sarkaghat, Dharampur, Baldwara & Bhambla",
      "Direct pickup from Chandigarh Sector 17, Sector 43 ISBT, PGI & IXC Airport",
      "Trusted local Mandi–Sarkaghat yellow-plate taxi owners at 0% commission",
    ],
    relatedDistricts: ["Mandi", "Hamirpur", "Bilaspur"],
  },
  {
    slug: "chandigarh-to-mandi-taxi",
    from: "Chandigarh",
    to: "Mandi",
    category: "airport_return",
    title: "Chandigarh to Mandi Taxi",
    hindiTitle: "चंडीगढ़ से मंडी टैक्सी व वन-वे कैब",
    distanceKm: 195,
    durationHrs: "4 – 5 hrs",
    highlights: [
      "Fast 4-lane Kiratpur–Nerchowk–Sundernagar–Mandi express corridor",
      "Direct drop to IIT Mandi, Nerchowk Medical College, Sundernagar & Mandi town",
      "Daily return cabs frequently available on hptaxihub.com/daily-cabs",
    ],
    relatedDistricts: ["Mandi", "Bilaspur"],
  },
  {
    slug: "mandi-to-chandigarh-airport-taxi",
    from: "Mandi",
    to: "Chandigarh Airport",
    category: "airport_return",
    title: "Mandi to Chandigarh Airport Taxi",
    hindiTitle: "मंडी से चंडीगढ़ एयरपोर्ट टैक्सी बुकिंग",
    distanceKm: 200,
    durationHrs: "4 – 5 hrs",
    highlights: [
      "Early-morning & late-night punctual pickups from Mandi, Nerchowk, Sundernagar & IIT Mandi",
      "Direct drop to Shaheed Bhagat Singh International Airport (IXC) departures",
      "Verified Mandi district yellow-plate drivers — 0% commission",
    ],
    relatedDistricts: ["Mandi", "Bilaspur"],
  },
  {
    slug: "chandigarh-to-hamirpur-taxi",
    from: "Chandigarh",
    to: "Hamirpur",
    category: "airport_return",
    title: "Chandigarh to Hamirpur Taxi",
    hindiTitle: "चंडीगढ़ से हमीरपुर टैक्सी व रिटर्न कैब",
    distanceKm: 195,
    durationHrs: "4 – 5 hrs",
    highlights: [
      "Direct route via Una–Bhota or Bilaspur–Ghumarwin to Hamirpur & NIT Hamirpur",
      "Easy connections to Nadaun, Sujanpur Tira & Baba Balak Nath (Deotsidh)",
      "Local Hamirpur yellow-plate drivers with direct phone & WhatsApp",
    ],
    relatedDistricts: ["Hamirpur", "Una", "Bilaspur"],
  },
  {
    slug: "chandigarh-to-kangra-taxi",
    from: "Chandigarh",
    to: "Kangra",
    category: "airport_return",
    title: "Chandigarh to Kangra Taxi",
    hindiTitle: "चंडीगढ़ से कांगड़ा व पालमपुर टैक्सी",
    distanceKm: 230,
    durationHrs: "5 – 6 hrs",
    highlights: [
      "Covers Kangra town, Brijeshwari Devi Temple, Gaggal Airport, Palampur & Tanda Medical College",
      "Smooth Una–Amb–Jwalamukhi–Kangra highway corridor",
      "Direct verified Kangra valley operators at 0% commission",
    ],
    relatedDistricts: ["Kangra", "Una"],
  },
  {
    slug: "chandigarh-to-bilaspur-taxi",
    from: "Chandigarh",
    to: "Bilaspur",
    category: "airport_return",
    title: "Chandigarh to Bilaspur Taxi",
    hindiTitle: "चंडीगढ़ से बिलासपुर टैक्सी कैब",
    distanceKm: 135,
    durationHrs: "2.5 – 3.5 hrs",
    highlights: [
      "Quick 4-lane Kiratpur–Bilaspur expressway via Swarghat tunnels",
      "Direct drop to AIIMS Bilaspur (Kothipura), Ghumarwin & Gobind Sagar Lake",
      "Frequent empty-return Himachal cabs passing Bilaspur every hour",
    ],
    relatedDistricts: ["Bilaspur", "Mandi", "Hamirpur"],
  },

  // 3. Hospital & Essential Drops
  {
    slug: "pgi-chandigarh-to-mandi-taxi",
    from: "PGI Chandigarh",
    to: "Mandi",
    category: "hospital",
    title: "PGI Chandigarh to Mandi Taxi",
    hindiTitle: "PGI चंडीगढ़ से मंडी टैक्सी व रिटर्न कैब",
    distanceKm: 195,
    durationHrs: "4 – 5 hrs",
    highlights: [
      "Patient-friendly pickup right outside PGIMER Chandigarh OPD / Emergency gates",
      "Smooth, unhurried driving via Kiratpur–Bilaspur–Sundernagar–Nerchowk–Mandi",
      "Many Himachal cabs wait at PGI daily — check Daily Cabs for live return trips",
    ],
    relatedDistricts: ["Mandi", "Bilaspur"],
  },
  {
    slug: "aiims-bilaspur-taxi",
    from: "Himachal Hubs",
    to: "AIIMS Bilaspur",
    category: "hospital",
    title: "AIIMS Bilaspur Taxi & Return Cabs",
    hindiTitle: "AIIMS बिलासपुर (कोठीपुरा) टैक्सी सर्विस",
    distanceKm: 65,
    durationHrs: "1.5 – 2.5 hrs",
    highlights: [
      "Dedicated OPD & hospital drops to AIIMS Bilaspur (Kothipura) from Mandi, Sarkaghat, Hamirpur, Sundernagar & Shimla",
      "Wait-and-return same-day options directly with local Bilaspur & Mandi drivers",
      "Clean, comfortable AC/heater yellow-plate vehicles for senior citizens & patients",
    ],
    relatedDistricts: ["Bilaspur", "Mandi", "Hamirpur"],
  },
  {
    slug: "pgi-chandigarh-to-sarkaghat-taxi",
    from: "PGI Chandigarh",
    to: "Sarkaghat",
    category: "hospital",
    title: "PGI Chandigarh to Sarkaghat Taxi",
    hindiTitle: "PGI चंडीगढ़ से सरकाघाट टैक्सी व रिटर्न कैब",
    distanceKm: 205,
    durationHrs: "4.5 – 5.5 hrs",
    highlights: [
      "Direct PGIMER Chandigarh gate pickup for families returning to Sarkaghat, Dharampur, Gopalpur & Baldwara",
      "Same-day round-trip or empty-return seats available daily",
      "Trusted local Sarkaghat–Mandi yellow-plate drivers — 0% commission",
    ],
    relatedDistricts: ["Mandi", "Hamirpur", "Bilaspur"],
  },
];

export const TAXI_ROUTE_GUIDES: TaxiRouteGuide[] =
  ROUTE_SEEDS.map(buildRouteGuide);

export function getRouteGuideBySlug(slug: string): TaxiRouteGuide | undefined {
  return TAXI_ROUTE_GUIDES.find((r) => r.slug === slug);
}
