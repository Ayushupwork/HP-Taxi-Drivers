"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Car,
  CheckCircle2,
  CloudRain,
  Compass,
  HeartPulse,
  LifeBuoy,
  Mountain,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import { useLanguage } from "@/context/LanguageContext";
import "./TravelHelp.css";

interface EmergencyContactCard {
  number: string;
  dialHref: string;
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  accent: "red" | "amber" | "green" | "blue";
}

const EMERGENCY_CONTACTS: EmergencyContactCard[] = [
  {
    number: "112",
    dialHref: "tel:112",
    badgeEn: "24×7 National SOS",
    badgeHi: "24×7 राष्ट्रीय आपातकाल",
    titleEn: "Police, Fire & Immediate Rescue",
    titleHi: "पुलिस, फायर एवं तत्काल बचाव सेवा",
    descEn:
      "Single toll-free emergency number across all 12 districts of Himachal Pradesh for police assistance, road accidents, or mountain rescue.",
    descHi:
      "हिमाचल प्रदेश के सभी 12 ज़िलों में पुलिस सहायता, सड़क दुर्घटना या पहाड़ी रेस्क्यू के लिए एकमात्र टोल-फ्री आपातकालीन नंबर।",
    accent: "red",
  },
  {
    number: "108",
    dialHref: "tel:108",
    badgeEn: "Free Medical Ambulance",
    badgeHi: "निःशुल्क एम्बुलेंस सेवा",
    titleEn: "Medical & Trauma Ambulance",
    titleHi: "मेडिकल एवं ट्रॉमा एम्बुलेंस",
    descEn:
      "24×7 emergency ambulance service across Himachal highways, CHCs, district hospitals, AIIMS Bilaspur, and IGMC Shimla.",
    descHi:
      "हिमाचल हाईवे, ज़िला अस्पतालों, एम्स बिलासपुर और आईजीएमसी शिमला के लिए 24×7 निःशुल्क आपातकालीन एम्बुलेंस सेवा।",
    accent: "green",
  },
  {
    number: "1077",
    dialHref: "tel:1077",
    badgeEn: "District Disaster Control",
    badgeHi: "ज़िला आपदा नियंत्रण कक्ष",
    titleEn: "Landslide, Snow & Disaster Helpline",
    titleHi: "भूस्खलन, बर्फ़बारी एवं आपदा हेल्पलाइन",
    descEn:
      "Connects directly to your nearest HP District Disaster Management Authority (DDMA) control room for roadblock, flood, or snow alerts. (State Control: 1070)",
    descHi:
      "सड़क बंद होने, भूस्खलन, बाढ़ या भारी बर्फ़बारी की जानकारी व सहायता के लिए सीधा ज़िला आपदा नियंत्रण कक्ष नंबर। (राज्य कंट्रोल: 1070)",
    accent: "amber",
  },
  {
    number: "1033",
    dialHref: "tel:1033",
    badgeEn: "NHAI Highway Patrol",
    badgeHi: "एनएचएआई हाईवे सहायता",
    titleEn: "National Highway Breakdown & Crane",
    titleHi: "नेशनल हाईवे ब्रेकडाउन एवं क्रेन सहायता",
    descEn:
      "24×7 National Highways helpline for vehicle breakdown, towing, or highway patrol on Kiratpur–Manali NH-3, Shimla NH-5, and Pathankot NH-154.",
    descHi:
      "कीरतपुर–मनाली NH-3, शिमला NH-5 और पठानकोट NH-154 फ़ोर-लेन/हाईवे पर गाड़ी खराब होने या क्रेन सहायता के लिए 24×7 हेल्पलाइन।",
    accent: "blue",
  },
];

interface CorridorAdvisory {
  id: string;
  tagEn: string;
  tagHi: string;
  titleEn: string;
  titleHi: string;
  routeEn: string;
  routeHi: string;
  pointsEn: string[];
  pointsHi: string[];
}

const CORRIDOR_ADVISORIES: CorridorAdvisory[] = [
  {
    id: "atal-tunnel-rohtang",
    tagEn: "High-Altitude Tunnel & Snow Zone",
    tagHi: "उच्च हिमालयी टनल एवं स्नो ज़ोन",
    titleEn: "Atal Tunnel, Rohtang & Lahaul Corridor",
    titleHi: "अटल टनल, रोहतांग एवं लाहौल कॉरिडोर",
    routeEn: "Manali → Palchan → Solang → Atal Tunnel (3,000m+) → Sissu / Keylong",
    routeHi: "मनाली → पलचान → सोलंग → अटल टनल (10,000+ फ़ीट) → सिस्सू / केलांग",
    pointsEn: [
      "During fresh winter snowfall, Kullu & Lahaul-Spiti Police frequently restrict non-4×4 or outside vehicles beyond Solang/Palchan; experienced local HP yellow-plate drivers receive real-time police checkpost updates.",
      "Inside the 9.02 km Atal Tunnel: strictly maintain 40–60 km/h speed limit, keep headlights on low beam, never overtake, and never stop inside the tunnel for photos.",
      "Rohtang Pass (3,978m) requires a valid NGT online permit during summer/autumn and remains closed in heavy winter months.",
    ],
    pointsHi: [
      "ताज़ा बर्फ़बारी के दौरान कुल्लू और लाहौल-स्पीति पुलिस अक्सर सोलंग/पलचान से आगे बाहरी गाड़ियों को रोक देती है; अनुभवी लोकल एचपी पीली-प्लेट ड्राइवरों के पास पुलिस चेकपोस्ट का लाइव अपडेट रहता है।",
      "9.02 किमी लंबी अटल टनल के अंदर 40–60 किमी/घंटा की गति सीमा रखें, लो-बीम हेडलाइट जलाएं, ओवरटेक न करें और फ़ोटो के लिए टनल में गाड़ी कभी न रोकें।",
      "रोहतांग पास जाने के लिए गर्मियों में ऑनलाइन NGT परमिट अनिवार्य होता है और सर्दियों में भारी बर्फ़ के कारण पास बंद रहता है।",
    ],
  },
  {
    id: "mandi-kullu-nh3",
    tagEn: "Gorge & Monsoon Alert",
    tagHi: "पहाड़ी घाटी एवं मानसून अलर्ट",
    titleEn: "Mandi–Pandoh–Aut–Kullu Highway (NH-3)",
    titleHi: "मंडी–पंडोह–औट–कुल्लू नेशनल हाईवे (NH-3)",
    routeEn: "Kiratpur Expressway → Mandi → Pandoh Dam → Aut Tunnel → Kullu",
    routeHi: "कीरतपुर एक्सप्रेसवे → मंडी → पंडोह डैम → औट टनल → कुल्लू",
    pointsEn: [
      "In peak monsoon (July–September), heavy rain can trigger shooting stones or single-lane traffic between Mandi, Pandoh, and Aut.",
      "Before starting early-morning airport drops to Chandigarh or Bhuntar, confirm live road clearance via 1077 District Control or your local Mandi/Kullu taxi driver.",
      "Avoid night halts directly beneath steep cut-rock slopes along the Beas River gorge.",
    ],
    pointsHi: [
      "जुलाई से सितंबर (मानसून) में भारी बारिश के दौरान मंडी, पंडोह और औट के बीच पत्थर गिरने या वन-वे ट्रैफ़िक की स्थिति बन सकती है।",
      "चंडीगढ़ या भुंतर एयरपोर्ट की फ्लाइट पकड़ने से पहले 1077 कंट्रोल रूम या अपने लोकल मंडी/कुल्लू टैक्सी ड्राइवर से सड़क की ताज़ा स्थिति ज़रूर पूछ लें।",
      "बारिश में ब्यास नदी घाटी की खड़ी चट्टानों के ठीक नीचे गाड़ी कभी पार्क न करें।",
    ],
  },
  {
    id: "shimla-kinnaur-nh5",
    tagEn: "Black-Ice & Ridge Highway",
    tagHi: "ब्लैक-आइस एवं ऊँची पहाड़ी सड़क",
    titleEn: "Shimla–Kufri–Narkanda–Kinnaur (NH-5)",
    titleHi: "शिमला–कुफ़री–नारकंडा–किन्नौर (NH-5)",
    routeEn: "Parwanoo → Solan → Shimla → Kufri → Narkanda → Rampur / Kalpa",
    routeHi: "परवाणू → सोलन → शिमला → कुफ़री → नारकंडा → रामपुर / कल्पा",
    pointsEn: [
      "In December–February, shady stretches near Kufri, Fagu, and Narkanda form invisible 'black ice' early in the morning (before 9:30 AM) and after sunset.",
      "Dense mountain fog is common between Dharampur, Barog, and Taradevi — hiring a local hill-experienced commercial driver is far safer than self-driving plains cars.",
      "For Kinnaur & Spiti trips, carry warm layers, motion-sickness tablets, and BSNL/Jio/Airtel postpaid SIMs for remote valleys.",
    ],
    pointsHi: [
      "दिसंबर से फ़रवरी के बीच कुफ़री, फागू और नारकंडा के छायादार मोड़ों पर सुबह 9:30 बजे से पहले और शाम ढलने के बाद फिसलन भरी 'ब्लैक आइस' जम जाती है।",
      "धर्मपुर, बड़ोग और तारादेवी के बीच घना कोहरा रहता है — मैदानी गाड़ी खुद चलाने के बजाय अनुभवी लोकल पहाड़ी ड्राइवर के साथ यात्रा करना कहीं अधिक सुरक्षित है।",
      "किन्नौर और स्पीति यात्रा के लिए गर्म कपड़े, ज़रूरी दवाइयां और पोस्टपेड मोबाइल नेटवर्क साथ रखें।",
    ],
  },
];

export default function TravelHelpClient() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const snowChecklist = isHi
    ? [
        "बर्फ़ीले रास्तों (मनाली, कुफ़री, नारकंडा, डलहौज़ी) में खुद ड्राइव करने के बजाय अनुभवी लोकल पीली-प्लेट ड्राइवर चुनें।",
        "सुबह बहुत जल्दी (ब्लैक-आइस के समय) या देर रात के बजाय दिन की धूप में पहाड़ी सफ़र शुरू करें।",
        "गाड़ी में पीने का पानी, हल्का सूखा नाश्ता, गर्म जैकेट/कंबल और फुल चार्ज पावरबैंक रखें।",
        "ऊँची घाटियों में मोबाइल नेटवर्क कम हो सकता है — थोड़ा नकद (Cash) और ड्राइवर का नंबर ऑफ़लाइन सेव रखें।",
      ]
    : [
        "Prefer an experienced local yellow-plate hill driver over self-driving on snow/ice roads (Manali, Kufri, Narkanda, Dalhousie).",
        "Plan high-altitude departures during daylight hours to avoid early-morning black ice and late-night freezing fog.",
        "Carry drinking water, dry snacks, extra warm layers, and a charged powerbank in case of snow-clearance delays.",
        "Keep emergency offline cash and save your driver's phone number locally before entering low-network mountain valleys.",
      ];

  const monsoonChecklist = isHi
    ? [
        "मानसून (जुलाई–सितंबर) में फ्लाइट या ट्रेन पकड़ने के लिए सामान्य से 2–3 घंटे अतिरिक्त बफ़र समय लेकर निकलें।",
        "तेज़ बारिश में नदी-नालों के किनारे और खड़ी पहाड़ी ढलानों के नीचे रुकने से बचें।",
        "यात्रा से पहले 1077 आपदा हेल्पलाइन या अपने लोकल हिमाचल ड्राइवर से वैकल्पिक लिंक रोड की जानकारी ले लें।",
        "गाड़ी आने पर पीली कमर्शियल नंबर प्लेट और वाइपर/टायर ग्रिप की स्थिति सुनिश्चित करें।",
      ]
    : [
        "Add a 2–3 hour safety buffer during monsoon months (July–September) when catching flights or trains in Chandigarh/Delhi/Pathankot.",
        "Never park or wait near swollen riverbanks (Beas/Sutlej) or directly under loose hillside rock cuts during heavy rain.",
        "Check alternate link-road availability via 1077 Disaster Helpline or your local Himachal taxi driver before departure.",
        "Always travel in a verified yellow-plate commercial taxi with proper hill tyres, wipers, and working fog lamps.",
      ];

  return (
    <div className="th-page-wrap">
      <ScrollTaxi />
      <Navbar />

      <PageBanner
        badge={
          isHi
            ? "हिमाचल आपातकालीन नंबर एवं हाईवे गाइड"
            : "Himachal Emergency & Highway Guide"
        }
        badgeIcon={<LifeBuoy size={14} />}
        title={
          isHi
            ? "एचपी आपातकालीन हेल्पलाइन एवं यात्रा सुरक्षा"
            : "HP Emergency & Highway Helpline Hub"
        }
        subtitle={
          isHi
            ? "हिमाचल प्रदेश में सुरक्षित पहाड़ी यात्रा के लिए आधिकारिक आपातकालीन नंबर (112, 108, 1077, 1033), अटल टनल व मंडी–कुल्लू हाईवे गाइड और बर्फ़बारी/मानसून सुरक्षा चेकलिस्ट।"
            : "Official 1-tap emergency helplines (112, 108, 1077, 1033), Atal Tunnel & Mandi–Kullu NH highway guidance, and essential snow/monsoon hill-travel safety tips."
        }
      />

      <main className="th-main-section">
        <div className="container">
          {/* 1. Official 1-Tap Emergency Helplines Grid */}
          <section className="th-section-block">
            <div className="th-section-header">
              <span className="th-eyebrow">
                <ShieldAlert size={14} />
                <span>
                  {isHi
                    ? "आधिकारिक टोल-फ्री आपातकालीन नंबर"
                    : "Official 24×7 Toll-Free Helplines"}
                </span>
              </span>
              <h2>
                {isHi
                  ? "एक टैप में आपातकालीन कॉल करें"
                  : "1-Tap Himachal Emergency Numbers"}
              </h2>
              <p>
                {isHi
                  ? "किसी भी सड़क आपातकाल, मेडिकल ज़रूरत या भूस्खलन/बर्फ़बारी की स्थिति में नीचे दिए सरकारी हेल्पलाइन नंबर पर तुरंत कॉल करें।"
                  : "Tap any card below from your mobile phone to dial Himachal Pradesh's official emergency response control rooms directly."}
              </p>
            </div>

            <div className="th-emergency-grid">
              {EMERGENCY_CONTACTS.map((item) => (
                <article
                  key={item.number}
                  className={`th-emergency-card is-${item.accent}`}
                >
                  <div className="th-emergency-top">
                    <span className="th-emergency-badge">
                      {isHi ? item.badgeHi : item.badgeEn}
                    </span>
                    <strong className="th-emergency-number">
                      {item.number}
                    </strong>
                  </div>

                  <h3>{isHi ? item.titleHi : item.titleEn}</h3>
                  <p>{isHi ? item.descHi : item.descEn}</p>

                  <a href={item.dialHref} className="th-dial-btn">
                    <PhoneCall size={16} />
                    <span>
                      {isHi
                        ? `${item.number} पर अभी कॉल करें`
                        : `Tap to Call ${item.number}`}
                    </span>
                  </a>
                </article>
              ))}
            </div>

            {/* Extra Helpful Secondary Helplines Strip */}
            <div className="th-secondary-helplines">
              <div className="th-sec-pill">
                <HeartPulse size={15} />
                <span>
                  {isHi
                    ? "राज्य आपदा कंट्रोल (शिमला): "
                    : "HP State Disaster Control: "}
                  <a href="tel:1070">1070</a>
                </span>
              </div>
              <div className="th-sec-pill">
                <ShieldCheck size={15} />
                <span>
                  {isHi ? "महिला सुरक्षा हेल्पलाइन: " : "Women Helpline: "}
                  <a href="tel:1091">1091</a>
                </span>
              </div>
              <div className="th-sec-pill">
                <Compass size={15} />
                <span>
                  {isHi
                    ? "हिमाचल पर्यटन सूचना: "
                    : "HP Tourism Info (Shimla): "}
                  <a href="tel:01772652561">0177-2652561</a>
                </span>
              </div>
            </div>
          </section>

          {/* 2. Major Himachal Highway & Tunnel Control Guidance */}
          <section className="th-section-block">
            <div className="th-section-header">
              <span className="th-eyebrow">
                <Mountain size={14} />
                <span>
                  {isHi
                    ? "प्रमुख हाईवे एवं टनल दिशानिर्देश"
                    : "Major Highway & Tunnel Guidance"}
                </span>
              </span>
              <h2>
                {isHi
                  ? "अटल टनल, रोहतांग एवं प्रमुख नेशनल हाईवे गाइड"
                  : "Atal Tunnel, Rohtang & Key NH Corridor Guide"}
              </h2>
            </div>

            <div className="th-corridors-grid">
              {CORRIDOR_ADVISORIES.map((corridor) => {
                const points = isHi ? corridor.pointsHi : corridor.pointsEn;
                return (
                  <article key={corridor.id} className="th-corridor-card">
                    <span className="th-corridor-tag">
                      {isHi ? corridor.tagHi : corridor.tagEn}
                    </span>
                    <h3>{isHi ? corridor.titleHi : corridor.titleEn}</h3>
                    <p className="th-corridor-route">
                      {isHi ? corridor.routeHi : corridor.routeEn}
                    </p>
                    <ul className="th-corridor-list">
                      {points.map((pt, idx) => (
                        <li key={idx}>
                          <AlertTriangle size={15} />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 3. Snow & Monsoon Travel Safety Checklist */}
          <section className="th-section-block">
            <div className="th-checklist-grid">
              {/* Winter / Snow Checklist */}
              <div className="th-checklist-card is-snow">
                <div className="th-checklist-head">
                  <span className="th-checklist-icon">
                    <Snowflake size={20} />
                  </span>
                  <div>
                    <span className="th-checklist-tag">
                      {isHi ? "सर्दियाँ (दिसंबर – मार्च)" : "Winter (Dec – Mar)"}
                    </span>
                    <h3>
                      {isHi
                        ? "बर्फ़बारी एवं ब्लैक-आइस सुरक्षा चेकलिस्ट"
                        : "Snow & Black-Ice Safety Checklist"}
                    </h3>
                  </div>
                </div>
                <ul className="th-check-items">
                  {snowChecklist.map((item, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={16} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Monsoon / Landslide Checklist */}
              <div className="th-checklist-card is-monsoon">
                <div className="th-checklist-head">
                  <span className="th-checklist-icon">
                    <CloudRain size={20} />
                  </span>
                  <div>
                    <span className="th-checklist-tag">
                      {isHi
                        ? "मानसून (जुलाई – सितंबर)"
                        : "Monsoon (Jul – Sep)"}
                    </span>
                    <h3>
                      {isHi
                        ? "बारिश एवं पहाड़ी सफ़र सुरक्षा चेकलिस्ट"
                        : "Monsoon & Mountain Road Checklist"}
                    </h3>
                  </div>
                </div>
                <ul className="th-check-items">
                  {monsoonChecklist.map((item, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={16} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Bottom Direct Local Driver CTA Strip */}
          <section className="th-bottom-cta-card">
            <div className="th-bottom-cta-copy">
              <h2>
                {isHi
                  ? "पहाड़ी रास्तों के अनुभवी लोकल पीली-प्लेट ड्राइवर के साथ सुरक्षित सफ़र करें"
                  : "Travel Safely with Experienced Local Yellow-Plate Himachal Drivers"}
              </h2>
              <p>
                {isHi
                  ? "हमारे सभी पंजीकृत ड्राइवर हिमाचल की सड़कों, मौसम और वैकल्पिक रास्तों से भली-भांति परिचित हैं — 0% कमीशन के साथ सीधे कॉल करें।"
                  : "Local Himachal drivers know mountain curves, snow conditions, and safe alternate routes better than anyone — call directly with 0% commission."}
              </p>
            </div>
            <div className="th-bottom-cta-btns">
              <Link href="/drivers" className="th-btn-yellow">
                <Car size={17} />
                <span>
                  {isHi
                    ? "सत्यापित ड्राइवर खोजें"
                    : "Browse Verified Drivers"}
                </span>
                <ArrowRight size={16} />
              </Link>
              <Link href="/fare-calculator" className="th-btn-outline">
                <Calculator size={16} />
                <span>
                  {isHi ? "अनुमानित किराया देखें" : "Check Fare Estimator"}
                </span>
              </Link>
            </div>
          </section>
        </div>

        <SectionRoadTaxi />
      </main>

      <Footer />
    </div>
  );
}
