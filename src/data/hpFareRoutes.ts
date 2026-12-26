// 100% Static Himachal Pradesh Commercial Hill-Taxi Route & Fare Matrix (Zero Supabase DB calls)

export type VehicleCategory = "sedan" | "suv";
export type TripCategory = "one_way" | "round_trip";
export type CorridorTag = "hospital" | "airport" | "tourist" | "intercity";

export interface HpFareHub {
  id: string;
  nameEn: string;
  nameHi: string;
  driverSearchTerm: string;
  isHimachalHub: boolean;
  lat: number;
  lng: number;
}

export interface HpFareCorridor {
  id: string;
  fromId: string;
  toId: string;
  distanceKm: number;
  durationEn: string;
  durationHi: string;
  viaEn: string;
  viaHi: string;
  tag: CorridorTag;
  sedanOneWay: [number, number];
  suvOneWay: [number, number];
}

export interface ComputedFareEstimate {
  fromHub: HpFareHub;
  toHub: HpFareHub;
  distanceKm: number;
  durationEn: string;
  durationHi: string;
  viaEn: string;
  viaHi: string;
  minFare: number;
  maxFare: number;
  dailyCabApproxMin: number;
  dailyCabApproxMax: number;
  isExactCorridor: boolean;
  driverSearchQuery: string;
}

export const HP_FARE_HUBS: HpFareHub[] = [
  {
    id: "shimla",
    nameEn: "Shimla",
    nameHi: "शिमला",
    driverSearchTerm: "Shimla",
    isHimachalHub: true,
    lat: 31.1048,
    lng: 77.1734,
  },
  {
    id: "manali",
    nameEn: "Manali",
    nameHi: "मनाली",
    driverSearchTerm: "Manali",
    isHimachalHub: true,
    lat: 32.2432,
    lng: 77.1892,
  },
  {
    id: "mandi",
    nameEn: "Mandi",
    nameHi: "मंडी",
    driverSearchTerm: "Mandi",
    isHimachalHub: true,
    lat: 31.7087,
    lng: 76.932,
  },
  {
    id: "dharamshala",
    nameEn: "Dharamshala / McLeodganj",
    nameHi: "धर्मशाला / मैक्लोडगंज",
    driverSearchTerm: "Dharamshala",
    isHimachalHub: true,
    lat: 32.219,
    lng: 76.3234,
  },
  {
    id: "sarkaghat",
    nameEn: "Sarkaghat (Mandi)",
    nameHi: "सरकाघाट (मंडी)",
    driverSearchTerm: "Sarkaghat",
    isHimachalHub: true,
    lat: 31.6989,
    lng: 76.7336,
  },
  {
    id: "kullu",
    nameEn: "Kullu",
    nameHi: "कुल्लू",
    driverSearchTerm: "Kullu",
    isHimachalHub: true,
    lat: 31.9579,
    lng: 77.1095,
  },
  {
    id: "kangra",
    nameEn: "Kangra",
    nameHi: "कांगड़ा",
    driverSearchTerm: "Kangra",
    isHimachalHub: true,
    lat: 32.0998,
    lng: 76.2691,
  },
  {
    id: "hamirpur",
    nameEn: "Hamirpur",
    nameHi: "हमीरपुर",
    driverSearchTerm: "Hamirpur",
    isHimachalHub: true,
    lat: 31.6862,
    lng: 76.5213,
  },
  {
    id: "bilaspur",
    nameEn: "Bilaspur",
    nameHi: "बिलासपुर",
    driverSearchTerm: "Bilaspur",
    isHimachalHub: true,
    lat: 31.3397,
    lng: 76.7608,
  },
  {
    id: "una",
    nameEn: "Una",
    nameHi: "ऊना",
    driverSearchTerm: "Una",
    isHimachalHub: true,
    lat: 31.4685,
    lng: 76.2708,
  },
  {
    id: "solan",
    nameEn: "Solan",
    nameHi: "सोलन",
    driverSearchTerm: "Solan",
    isHimachalHub: true,
    lat: 30.9045,
    lng: 77.0967,
  },
  {
    id: "chamba",
    nameEn: "Chamba / Dalhousie",
    nameHi: "चंबा / डलहौज़ी",
    driverSearchTerm: "Chamba",
    isHimachalHub: true,
    lat: 32.5534,
    lng: 76.1258,
  },
  {
    id: "atal_tunnel",
    nameEn: "Atal Tunnel / Solang / Sissu",
    nameHi: "अटल टनल / सोलंग / सिस्सू",
    driverSearchTerm: "Manali",
    isHimachalHub: true,
    lat: 32.4023,
    lng: 77.1436,
  },
  {
    id: "bhuntar",
    nameEn: "Bhuntar (Kullu-Manali Airport)",
    nameHi: "भुंतर (कुल्लू-मनाली एयरपोर्ट)",
    driverSearchTerm: "Kullu",
    isHimachalHub: true,
    lat: 31.882,
    lng: 77.1541,
  },
  {
    id: "gaggal",
    nameEn: "Gaggal (Kangra Airport)",
    nameHi: "गग्गल (कांगड़ा एयरपोर्ट)",
    driverSearchTerm: "Kangra",
    isHimachalHub: true,
    lat: 32.1651,
    lng: 76.2634,
  },
  {
    id: "aiims_bilaspur",
    nameEn: "AIIMS Bilaspur (Kothipura)",
    nameHi: "एम्स बिलासपुर (कोठीपुरा)",
    driverSearchTerm: "Bilaspur",
    isHimachalHub: true,
    lat: 31.2981,
    lng: 76.7916,
  },
  {
    id: "pgi_chandigarh",
    nameEn: "PGI Chandigarh (Hospital)",
    nameHi: "पीजीआई चंडीगढ़ (अस्पताल)",
    driverSearchTerm: "Shimla",
    isHimachalHub: false,
    lat: 30.7649,
    lng: 76.775,
  },
  {
    id: "chandigarh",
    nameEn: "Chandigarh / Mohali Airport",
    nameHi: "चंडीगढ़ / मोहाली एयरपोर्ट",
    driverSearchTerm: "Shimla",
    isHimachalHub: false,
    lat: 30.7333,
    lng: 76.7794,
  },
  {
    id: "delhi",
    nameEn: "New Delhi / IGI Airport",
    nameHi: "नई दिल्ली / आईजीआई एयरपोर्ट",
    driverSearchTerm: "Shimla",
    isHimachalHub: false,
    lat: 28.6139,
    lng: 77.209,
  },
  {
    id: "pathankot",
    nameEn: "Pathankot Cantt Station",
    nameHi: "पठानकोट कैंट रेलवे स्टेशन",
    driverSearchTerm: "Kangra",
    isHimachalHub: false,
    lat: 32.2643,
    lng: 75.6421,
  },
  {
    id: "kalka",
    nameEn: "Kalka Railway Station",
    nameHi: "कालका रेलवे स्टेशन",
    driverSearchTerm: "Solan",
    isHimachalHub: false,
    lat: 30.8382,
    lng: 76.9355,
  },
];

export const HP_FARE_CORRIDORS: HpFareCorridor[] = [
  // Shimla Corridors
  {
    id: "shimla-chandigarh",
    fromId: "shimla",
    toId: "chandigarh",
    distanceKm: 115,
    durationEn: "3.5 – 4 hrs",
    durationHi: "3.5 – 4 घंटे",
    viaEn: "Via Solan & Parwanoo NH-5",
    viaHi: "सोलन एवं परवाणू NH-5 मार्ग",
    tag: "airport",
    sedanOneWay: [2600, 3200],
    suvOneWay: [3600, 4500],
  },
  {
    id: "shimla-pgi",
    fromId: "shimla",
    toId: "pgi_chandigarh",
    distanceKm: 112,
    durationEn: "3.2 – 3.8 hrs",
    durationHi: "3.2 – 3.8 घंटे",
    viaEn: "Via Solan & Kalka-Chandigarh Highway",
    viaHi: "सोलन एवं कालका-चंडीगढ़ हाईवे",
    tag: "hospital",
    sedanOneWay: [2500, 3100],
    suvOneWay: [3500, 4400],
  },
  {
    id: "shimla-delhi",
    fromId: "shimla",
    toId: "delhi",
    distanceKm: 350,
    durationEn: "7.5 – 8.5 hrs",
    durationHi: "7.5 – 8.5 घंटे",
    viaEn: "Via Chandigarh, Ambala & NH-44",
    viaHi: "चंडीगढ़, अंबाला एवं NH-44 मार्ग",
    tag: "airport",
    sedanOneWay: [6200, 7500],
    suvOneWay: [8500, 10500],
  },
  {
    id: "shimla-kalka",
    fromId: "shimla",
    toId: "kalka",
    distanceKm: 88,
    durationEn: "2.5 – 3 hrs",
    durationHi: "2.5 – 3 घंटे",
    viaEn: "Via Solan & Dharampur NH-5",
    viaHi: "सोलन एवं धर्मपुर NH-5 मार्ग",
    tag: "airport",
    sedanOneWay: [2100, 2600],
    suvOneWay: [2900, 3600],
  },
  {
    id: "shimla-manali",
    fromId: "shimla",
    toId: "manali",
    distanceKm: 248,
    durationEn: "6.5 – 7.5 hrs",
    durationHi: "6.5 – 7.5 घंटे",
    viaEn: "Via Bilaspur, Mandi & Kullu Valley",
    viaHi: "बिलासपुर, मंडी एवं कुल्लू घाटी मार्ग",
    tag: "tourist",
    sedanOneWay: [5000, 6200],
    suvOneWay: [6800, 8400],
  },

  // Mandi Corridors
  {
    id: "mandi-chandigarh",
    fromId: "mandi",
    toId: "chandigarh",
    distanceKm: 185,
    durationEn: "4 – 4.5 hrs",
    durationHi: "4 – 4.5 घंटे",
    viaEn: "Via Kiratpur–Nerchowk 4-Lane Expressway",
    viaHi: "कीरतपुर–नेरचौक 4-लेन एक्सप्रेसवे",
    tag: "airport",
    sedanOneWay: [3500, 4300],
    suvOneWay: [4800, 6000],
  },
  {
    id: "mandi-pgi",
    fromId: "mandi",
    toId: "pgi_chandigarh",
    distanceKm: 180,
    durationEn: "3.8 – 4.3 hrs",
    durationHi: "3.8 – 4.3 घंटे",
    viaEn: "Via Nerchowk–Kiratpur 4-Lane Highway",
    viaHi: "नेरचौक–कीरतपुर 4-लेन हाईवे",
    tag: "hospital",
    sedanOneWay: [3400, 4200],
    suvOneWay: [4700, 5800],
  },
  {
    id: "mandi-aiims",
    fromId: "mandi",
    toId: "aiims_bilaspur",
    distanceKm: 68,
    durationEn: "1.5 – 2 hrs",
    durationHi: "1.5 – 2 घंटे",
    viaEn: "Via Sundernagar 4-Lane Highway",
    viaHi: "सुंदरनगर 4-लेन हाईवे मार्ग",
    tag: "hospital",
    sedanOneWay: [1600, 2100],
    suvOneWay: [2300, 3000],
  },
  {
    id: "mandi-delhi",
    fromId: "mandi",
    toId: "delhi",
    distanceKm: 430,
    durationEn: "8 – 9 hrs",
    durationHi: "8 – 9 घंटे",
    viaEn: "Via Kiratpur Expressway, Chandigarh & NH-44",
    viaHi: "कीरतपुर एक्सप्रेसवे, चंडीगढ़ एवं NH-44",
    tag: "airport",
    sedanOneWay: [7500, 9000],
    suvOneWay: [10200, 12500],
  },

  // Manali & Kullu Corridors
  {
    id: "manali-bhuntar",
    fromId: "manali",
    toId: "bhuntar",
    distanceKm: 52,
    durationEn: "1.5 – 2 hrs",
    durationHi: "1.5 – 2 घंटे",
    viaEn: "Via Kullu & Naggar/NH-3 Beas Highway",
    viaHi: "कुल्लू एवं ब्यास नदी NH-3 हाईवे",
    tag: "airport",
    sedanOneWay: [1600, 2100],
    suvOneWay: [2300, 3000],
  },
  {
    id: "manali-atal-tunnel",
    fromId: "manali",
    toId: "atal_tunnel",
    distanceKm: 36,
    durationEn: "1.2 – 1.5 hrs",
    durationHi: "1.2 – 1.5 घंटे",
    viaEn: "Via Palchan, Solang Valley & South Portal",
    viaHi: "पलचान, सोलंग वैली एवं अटल टनल साउथ पोर्टल",
    tag: "tourist",
    sedanOneWay: [1800, 2400],
    suvOneWay: [2600, 3500],
  },
  {
    id: "manali-chandigarh",
    fromId: "manali",
    toId: "chandigarh",
    distanceKm: 275,
    durationEn: "6 – 7 hrs",
    durationHi: "6 – 7 घंटे",
    viaEn: "Via Aut Tunnel, Mandi & Kiratpur 4-Lane",
    viaHi: "औट टनल, मंडी एवं कीरतपुर 4-लेन मार्ग",
    tag: "airport",
    sedanOneWay: [5200, 6400],
    suvOneWay: [7200, 8800],
  },
  {
    id: "manali-delhi",
    fromId: "manali",
    toId: "delhi",
    distanceKm: 525,
    durationEn: "10 – 11.5 hrs",
    durationHi: "10 – 11.5 घंटे",
    viaEn: "Via Kullu, Mandi, Kiratpur & Panipat NH-44",
    viaHi: "कुल्लू, मंडी, कीरतपुर एवं पानीपत NH-44",
    tag: "airport",
    sedanOneWay: [9200, 11200],
    suvOneWay: [12800, 15500],
  },
  {
    id: "kullu-bhuntar",
    fromId: "kullu",
    toId: "bhuntar",
    distanceKm: 11,
    durationEn: "20 – 25 mins",
    durationHi: "20 – 25 मिनट",
    viaEn: "Direct Kullu–Bhuntar Airport Road",
    viaHi: "कुल्लू–भुंतर एयरपोर्ट सीधा मार्ग",
    tag: "airport",
    sedanOneWay: [550, 800],
    suvOneWay: [850, 1150],
  },
  {
    id: "kullu-chandigarh",
    fromId: "kullu",
    toId: "chandigarh",
    distanceKm: 235,
    durationEn: "5 – 5.8 hrs",
    durationHi: "5 – 5.8 घंटे",
    viaEn: "Via Pandoh, Mandi & Kiratpur 4-Lane",
    viaHi: "पंडोह, मंडी एवं कीरतपुर 4-लेन मार्ग",
    tag: "airport",
    sedanOneWay: [4400, 5400],
    suvOneWay: [6100, 7500],
  },

  // Dharamshala & Kangra Corridors
  {
    id: "dharamshala-gaggal",
    fromId: "dharamshala",
    toId: "gaggal",
    distanceKm: 16,
    durationEn: "30 – 45 mins",
    durationHi: "30 – 45 मिनट",
    viaEn: "Direct Dharamshala–Gaggal Airport Road",
    viaHi: "धर्मशाला–गग्गल एयरपोर्ट सीधा मार्ग",
    tag: "airport",
    sedanOneWay: [750, 1000],
    suvOneWay: [1100, 1450],
  },
  {
    id: "dharamshala-pathankot",
    fromId: "dharamshala",
    toId: "pathankot",
    distanceKm: 88,
    durationEn: "2.5 – 3 hrs",
    durationHi: "2.5 – 3 घंटे",
    viaEn: "Via Shahpur & Nurpur NH-154",
    viaHi: "शाहपुर एवं नूरपुर NH-154 मार्ग",
    tag: "airport",
    sedanOneWay: [2200, 2700],
    suvOneWay: [3000, 3800],
  },
  {
    id: "dharamshala-chandigarh",
    fromId: "dharamshala",
    toId: "chandigarh",
    distanceKm: 245,
    durationEn: "5 – 5.5 hrs",
    durationHi: "5 – 5.5 घंटे",
    viaEn: "Via Kangra, Amb, Una & Anandpur Sahib",
    viaHi: "कांगड़ा, अंब, ऊना एवं आनंदपुर साहिब",
    tag: "airport",
    sedanOneWay: [4500, 5500],
    suvOneWay: [6200, 7600],
  },
  {
    id: "dharamshala-delhi",
    fromId: "dharamshala",
    toId: "delhi",
    distanceKm: 485,
    durationEn: "9 – 10 hrs",
    durationHi: "9 – 10 घंटे",
    viaEn: "Via Una, Chandigarh & Ambala NH-44",
    viaHi: "ऊना, चंडीगढ़ एवं अंबाला NH-44",
    tag: "airport",
    sedanOneWay: [8400, 10200],
    suvOneWay: [11500, 14000],
  },
  {
    id: "kangra-gaggal",
    fromId: "kangra",
    toId: "gaggal",
    distanceKm: 12,
    durationEn: "20 – 30 mins",
    durationHi: "20 – 30 मिनट",
    viaEn: "Via Kangra Bypass–Gaggal Chowk",
    viaHi: "कांगड़ा बाईपास–गग्गल चौक मार्ग",
    tag: "airport",
    sedanOneWay: [550, 800],
    suvOneWay: [850, 1150],
  },
  {
    id: "kangra-pgi",
    fromId: "kangra",
    toId: "pgi_chandigarh",
    distanceKm: 225,
    durationEn: "4.5 – 5.2 hrs",
    durationHi: "4.5 – 5.2 घंटे",
    viaEn: "Via Jwalamukhi, Nadaun, Una & Rupnagar",
    viaHi: "ज्वालामुखी, नादौन, ऊना एवं रूपनगर",
    tag: "hospital",
    sedanOneWay: [4200, 5100],
    suvOneWay: [5800, 7000],
  },
  {
    id: "kangra-pathankot",
    fromId: "kangra",
    toId: "pathankot",
    distanceKm: 86,
    durationEn: "2.2 – 2.8 hrs",
    durationHi: "2.2 – 2.8 घंटे",
    viaEn: "Via Gaggal, Kotla & Nurpur NH-154",
    viaHi: "गग्गल, कोटला एवं नूरपुर NH-154",
    tag: "airport",
    sedanOneWay: [2100, 2600],
    suvOneWay: [2900, 3600],
  },

  // Sarkaghat Corridors
  {
    id: "sarkaghat-chandigarh",
    fromId: "sarkaghat",
    toId: "chandigarh",
    distanceKm: 195,
    durationEn: "4.2 – 4.8 hrs",
    durationHi: "4.2 – 4.8 घंटे",
    viaEn: "Via Jahu/Bhota, Bilaspur & Kiratpur 4-Lane",
    viaHi: "जाहू/भोटा, बिलासपुर एवं कीरतपुर 4-लेन",
    tag: "airport",
    sedanOneWay: [3600, 4400],
    suvOneWay: [4900, 6100],
  },
  {
    id: "sarkaghat-pgi",
    fromId: "sarkaghat",
    toId: "pgi_chandigarh",
    distanceKm: 190,
    durationEn: "4 – 4.5 hrs",
    durationHi: "4 – 4.5 घंटे",
    viaEn: "Via Ghumarwin, Kiratpur Expressway & New Chandigarh",
    viaHi: "घुमारवीं, कीरतपुर एक्सप्रेसवे एवं न्यू चंडीगढ़",
    tag: "hospital",
    sedanOneWay: [3500, 4200],
    suvOneWay: [4800, 5900],
  },
  {
    id: "sarkaghat-aiims",
    fromId: "sarkaghat",
    toId: "aiims_bilaspur",
    distanceKm: 78,
    durationEn: "2 – 2.4 hrs",
    durationHi: "2 – 2.4 घंटे",
    viaEn: "Via Jahu, Ghumarwin & Bilaspur NH-205",
    viaHi: "जाहू, घुमारवीं एवं बिलासपुर NH-205",
    tag: "hospital",
    sedanOneWay: [1800, 2300],
    suvOneWay: [2500, 3200],
  },
  {
    id: "sarkaghat-mandi",
    fromId: "sarkaghat",
    toId: "mandi",
    distanceKm: 56,
    durationEn: "1.5 – 2 hrs",
    durationHi: "1.5 – 2 घंटे",
    viaEn: "Via Kalkhar / Rewalsar Hill Road",
    viaHi: "कलखर / रिवालसर पहाड़ी मार्ग",
    tag: "intercity",
    sedanOneWay: [1400, 1800],
    suvOneWay: [2000, 2600],
  },
  {
    id: "sarkaghat-delhi",
    fromId: "sarkaghat",
    toId: "delhi",
    distanceKm: 440,
    durationEn: "8.2 – 9.2 hrs",
    durationHi: "8.2 – 9.2 घंटे",
    viaEn: "Via Kiratpur 4-Lane, Chandigarh & Panipat",
    viaHi: "कीरतपुर 4-लेन, चंडीगढ़ एवं पानीपत",
    tag: "airport",
    sedanOneWay: [7600, 9200],
    suvOneWay: [10400, 12600],
  },

  // Hamirpur, Bilaspur, Una, Solan & Chamba Corridors
  {
    id: "hamirpur-pgi",
    fromId: "hamirpur",
    toId: "pgi_chandigarh",
    distanceKm: 198,
    durationEn: "4 – 4.5 hrs",
    durationHi: "4 – 4.5 घंटे",
    viaEn: "Via Bhota, Una/Kiratpur & New Chandigarh",
    viaHi: "भोटा, ऊना/कीरतपुर एवं न्यू चंडीगढ़",
    tag: "hospital",
    sedanOneWay: [3700, 4500],
    suvOneWay: [5000, 6200],
  },
  {
    id: "hamirpur-aiims",
    fromId: "hamirpur",
    toId: "aiims_bilaspur",
    distanceKm: 72,
    durationEn: "1.8 – 2.2 hrs",
    durationHi: "1.8 – 2.2 घंटे",
    viaEn: "Via Bhota, Ghumarwin & Bilaspur",
    viaHi: "भोटा, घुमारवीं एवं बिलासपुर मार्ग",
    tag: "hospital",
    sedanOneWay: [1700, 2200],
    suvOneWay: [2400, 3000],
  },
  {
    id: "hamirpur-chandigarh",
    fromId: "hamirpur",
    toId: "chandigarh",
    distanceKm: 205,
    durationEn: "4.2 – 4.8 hrs",
    durationHi: "4.2 – 4.8 घंटे",
    viaEn: "Via Una, Anandpur Sahib & Mohali",
    viaHi: "ऊना, आनंदपुर साहिब एवं मोहाली",
    tag: "airport",
    sedanOneWay: [3800, 4600],
    suvOneWay: [5200, 6400],
  },
  {
    id: "bilaspur-aiims",
    fromId: "bilaspur",
    toId: "aiims_bilaspur",
    distanceKm: 12,
    durationEn: "20 – 25 mins",
    durationHi: "20 – 25 मिनट",
    viaEn: "Direct Kothipura AIIMS Campus Road",
    viaHi: "कोठीपुरा एम्स कैंपस सीधा मार्ग",
    tag: "hospital",
    sedanOneWay: [500, 750],
    suvOneWay: [800, 1100],
  },
  {
    id: "bilaspur-pgi",
    fromId: "bilaspur",
    toId: "pgi_chandigarh",
    distanceKm: 135,
    durationEn: "2.6 – 3.1 hrs",
    durationHi: "2.6 – 3.1 घंटे",
    viaEn: "Via Swarghat / Kiratpur 4-Lane Expressway",
    viaHi: "स्वारघाट / कीरतपुर 4-लेन एक्सप्रेसवे",
    tag: "hospital",
    sedanOneWay: [2700, 3300],
    suvOneWay: [3700, 4600],
  },
  {
    id: "bilaspur-chandigarh",
    fromId: "bilaspur",
    toId: "chandigarh",
    distanceKm: 142,
    durationEn: "2.8 – 3.2 hrs",
    durationHi: "2.8 – 3.2 घंटे",
    viaEn: "Via Kiratpur 4-Lane & Rupnagar",
    viaHi: "कीरतपुर 4-लेन एवं रूपनगर मार्ग",
    tag: "airport",
    sedanOneWay: [2800, 3500],
    suvOneWay: [3900, 4800],
  },
  {
    id: "una-pgi",
    fromId: "una",
    toId: "pgi_chandigarh",
    distanceKm: 118,
    durationEn: "2.2 – 2.6 hrs",
    durationHi: "2.2 – 2.6 घंटे",
    viaEn: "Via Nangal, Anandpur Sahib & Kurali",
    viaHi: "नंगल, आनंदपुर साहिब एवं कुराली",
    tag: "hospital",
    sedanOneWay: [2300, 2900],
    suvOneWay: [3200, 4000],
  },
  {
    id: "una-chandigarh",
    fromId: "una",
    toId: "chandigarh",
    distanceKm: 126,
    durationEn: "2.4 – 2.8 hrs",
    durationHi: "2.4 – 2.8 घंटे",
    viaEn: "Via Nangal, Rupnagar & Kharar Highway",
    viaHi: "नंगल, रूपनगर एवं खरड़ हाईवे",
    tag: "airport",
    sedanOneWay: [2500, 3100],
    suvOneWay: [3400, 4200],
  },
  {
    id: "solan-chandigarh",
    fromId: "solan",
    toId: "chandigarh",
    distanceKm: 68,
    durationEn: "1.8 – 2.2 hrs",
    durationHi: "1.8 – 2.2 घंटे",
    viaEn: "Via Dharampur, Parwanoo & Pinjore Bypass",
    viaHi: "धर्मपुर, परवाणू एवं पिंजौर बाईपास",
    tag: "airport",
    sedanOneWay: [1700, 2200],
    suvOneWay: [2400, 3100],
  },
  {
    id: "solan-kalka",
    fromId: "solan",
    toId: "kalka",
    distanceKm: 42,
    durationEn: "1.1 – 1.5 hrs",
    durationHi: "1.1 – 1.5 घंटे",
    viaEn: "Via Dharampur & Parwanoo NH-5",
    viaHi: "धर्मपुर एवं परवाणू NH-5 मार्ग",
    tag: "airport",
    sedanOneWay: [1200, 1600],
    suvOneWay: [1700, 2200],
  },
  {
    id: "chamba-pathankot",
    fromId: "chamba",
    toId: "pathankot",
    distanceKm: 118,
    durationEn: "3.2 – 3.8 hrs",
    durationHi: "3.2 – 3.8 घंटे",
    viaEn: "Via Banikhet, Dunera & Chakki Bank",
    viaHi: "बनीखेत, दुनेरा एवं चक्की बैंक मार्ग",
    tag: "airport",
    sedanOneWay: [2800, 3500],
    suvOneWay: [3800, 4800],
  },
  {
    id: "chamba-gaggal",
    fromId: "chamba",
    toId: "gaggal",
    distanceKm: 132,
    durationEn: "3.8 – 4.4 hrs",
    durationHi: "3.8 – 4.4 घंटे",
    viaEn: "Via Jot /Lahru, Nurpur & Shahpur",
    viaHi: "जोत / लाहड़ू, नूरपुर एवं शाहपुर मार्ग",
    tag: "airport",
    sedanOneWay: [3200, 4000],
    suvOneWay: [4400, 5500],
  },
];

export interface PopularPresetRoute {
  labelEn: string;
  labelHi: string;
  fromId: string;
  toId: string;
  badgeEn: string;
  badgeHi: string;
}

export const POPULAR_PRESET_ROUTES: PopularPresetRoute[] = [
  {
    labelEn: "Shimla → Chandigarh",
    labelHi: "शिमला → चंडीगढ़",
    fromId: "shimla",
    toId: "chandigarh",
    badgeEn: "Airport / City",
    badgeHi: "एयरपोर्ट / शहर",
  },
  {
    labelEn: "Sarkaghat → PGI Chandigarh",
    labelHi: "सरकाघाट → पीजीआई चंडीगढ़",
    fromId: "sarkaghat",
    toId: "pgi_chandigarh",
    badgeEn: "Hospital Drop",
    badgeHi: "अस्पताल ड्रॉप",
  },
  {
    labelEn: "Manali → Atal Tunnel",
    labelHi: "मनाली → अटल टनल",
    fromId: "manali",
    toId: "atal_tunnel",
    badgeEn: "Snow / Sightseeing",
    badgeHi: "स्नो / टूरिस्ट",
  },
  {
    labelEn: "Mandi → Chandigarh",
    labelHi: "मंडी → चंडीगढ़",
    fromId: "mandi",
    toId: "chandigarh",
    badgeEn: "4-Lane Express",
    badgeHi: "4-लेन एक्सप्रेस",
  },
  {
    labelEn: "Dharamshala → Gaggal Airport",
    labelHi: "धर्मशाला → गग्गल एयरपोर्ट",
    fromId: "dharamshala",
    toId: "gaggal",
    badgeEn: "Airport Pickup",
    badgeHi: "एयरपोर्ट पिकअप",
  },
  {
    labelEn: "Hamirpur → AIIMS Bilaspur",
    labelHi: "हमीरपुर → एम्स बिलासपुर",
    fromId: "hamirpur",
    toId: "aiims_bilaspur",
    badgeEn: "Hospital Drop",
    badgeHi: "अस्पताल ड्रॉप",
  },
];

function roundToNearest50(amount: number): number {
  return Math.round(amount / 50) * 50;
}

function haversineKm(a: HpFareHub, b: HpFareHub): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function computeHimachalFareEstimate(
  fromId: string,
  toId: string,
  vehicle: VehicleCategory,
  tripType: TripCategory
): ComputedFareEstimate | null {
  const fromHub = HP_FARE_HUBS.find((h) => h.id === fromId);
  const toHub = HP_FARE_HUBS.find((h) => h.id === toId);
  if (!fromHub || !toHub || fromHub.id === toHub.id) {
    return null;
  }

  // Bidirectional lookup in curated HP corridor matrix
  const exact = HP_FARE_CORRIDORS.find(
    (c) =>
      (c.fromId === fromId && c.toId === toId) ||
      (c.fromId === toId && c.toId === fromId)
  );

  let distanceKm = 0;
  let durationEn = "";
  let durationHi = "";
  let viaEn = "";
  let viaHi = "";
  let baseMin = 0;
  let baseMax = 0;
  let isExactCorridor = false;

  if (exact) {
    isExactCorridor = true;
    distanceKm = exact.distanceKm;
    durationEn = exact.durationEn;
    durationHi = exact.durationHi;
    viaEn = exact.viaEn;
    viaHi = exact.viaHi;
    const range = vehicle === "suv" ? exact.suvOneWay : exact.sedanOneWay;
    baseMin = range[0];
    baseMax = range[1];
  } else {
    // Mountain road winding multiplier (~1.42x straight-line air distance)
    const airKm = haversineKm(fromHub, toHub);
    distanceKm = Math.max(15, Math.round(airKm * 1.42));

    const avgHillSpeedKmh = distanceKm > 260 ? 44 : 36;
    const minHours = Math.max(0.5, distanceKm / (avgHillSpeedKmh + 5));
    const maxHours = Math.max(0.8, distanceKm / Math.max(24, avgHillSpeedKmh - 4));
    const fmtH = (val: number) => (Math.round(val * 2) / 2).toString();
    durationEn = `${fmtH(minHours)} – ${fmtH(maxHours)} hrs`;
    durationHi = `${fmtH(minHours)} – ${fmtH(maxHours)} घंटे`;
    viaEn = "Standard Himachal National / State Hill Highway";
    viaHi = "हिमाचल नेशनल / स्टेट पहाड़ी हाईवे मार्ग";

    // Realistic HP yellow-plate hill rate (includes empty hill return allowance on one-way drops)
    const perKmMin = vehicle === "suv" ? 26 : 19;
    const perKmMax = vehicle === "suv" ? 32 : 23.5;
    const minFloor = vehicle === "suv" ? 1100 : 750;
    baseMin = Math.max(minFloor, roundToNearest50(distanceKm * perKmMin));
    baseMax = Math.max(baseMin + 350, roundToNearest50(distanceKm * perKmMax));
  }

  // Round-trip multiplier (same-day / overnight return is cheaper per-km than 2 separate one-way drops)
  const tripMultiplierMin = tripType === "round_trip" ? 1.65 : 1;
  const tripMultiplierMax = tripType === "round_trip" ? 1.75 : 1;

  const minFare = roundToNearest50(baseMin * tripMultiplierMin);
  const maxFare = roundToNearest50(baseMax * tripMultiplierMax);

  // Empty-return Daily Cabs are typically 30–40% lower on one-way legs
  const dailyCabApproxMin = roundToNearest50(baseMin * 0.6);
  const dailyCabApproxMax = roundToNearest50(baseMax * 0.7);

  // Prefer Origin keyword when Origin is in Himachal; if starting outside HP (e.g. Chandigarh → Mandi), use the HP destination keyword
  const driverSearchQuery = fromHub.isHimachalHub
    ? fromHub.driverSearchTerm
    : toHub.driverSearchTerm;

  return {
    fromHub,
    toHub,
    distanceKm: tripType === "round_trip" ? distanceKm * 2 : distanceKm,
    durationEn,
    durationHi,
    viaEn,
    viaHi,
    minFare,
    maxFare,
    dailyCabApproxMin,
    dailyCabApproxMax,
    isExactCorridor,
    driverSearchQuery,
  };
}
