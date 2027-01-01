"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Car, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import "./FleetShowcase.css";

interface FleetItem {
  id: string;
  image: string;
  query: string;
  name: { en: string; hi: string };
  models: { en: string; hi: string };
  seats: { en: string; hi: string };
  bestFor: { en: string; hi: string };
  alt: { en: string; hi: string };
}

const FLEET_ITEMS: FleetItem[] = [
  {
    id: "hatchback",
    image: "/images/fleet/hatchback.webp",
    query: "Alto",
    name: { en: "Hatchback", hi: "हैचबैक (Hatchback)" },
    models: { en: "Alto / WagonR", hi: "ऑल्टो / वैगनआर" },
    seats: { en: "4+1 Seats", hi: "4+1 सीट" },
    bestFor: {
      en: "Best for narrow village roads & short trips",
      hi: "सँकरी गाँव की सड़कों और छोटे लोकल सफ़र के लिए बेस्ट",
    },
    alt: {
      en: "Himachal Pradesh yellow-plate Hatchback taxi (Alto / WagonR)",
      hi: "हिमाचल प्रदेश पीली प्लेट हैचबैक टैक्सी (ऑल्टो / वैगनआर)",
    },
  },
  {
    id: "sedan",
    image: "/images/fleet/sedan.webp",
    query: "Dzire",
    name: { en: "Sedan", hi: "सेडान (Sedan)" },
    models: { en: "Dzire / Etios", hi: "डिज़ायर / इटियोस" },
    seats: { en: "4+1 Seats", hi: "4+1 सीट" },
    bestFor: {
      en: "Best for Chandigarh & Delhi highway comfort",
      hi: "चंडीगढ़ और दिल्ली हाईवे के आरामदायक सफ़र के लिए बेस्ट",
    },
    alt: {
      en: "Himachal Pradesh yellow-plate Sedan taxi (Swift Dzire / Etios)",
      hi: "हिमाचल प्रदेश पीली प्लेट सेडान टैक्सी (डिज़ायर / इटियोस)",
    },
  },
  {
    id: "suv",
    image: "/images/fleet/suv.webp",
    query: "Innova",
    name: { en: "SUV", hi: "एसयूवी (SUV)" },
    models: { en: "Innova / Crysta", hi: "इनोवा / क्रिस्टा" },
    seats: { en: "6+1 Seats", hi: "6+1 सीट" },
    bestFor: {
      en: "Best for family tours & Manali / Shimla hills",
      hi: "फैमिली टूर और मनाली / शिमला पहाड़ी यात्रा के लिए बेस्ट",
    },
    alt: {
      en: "Himachal Pradesh yellow-plate SUV tourist taxi (Toyota Innova Crysta)",
      hi: "हिमाचल प्रदेश पीली प्लेट एसयूवी टूरिस्ट टैक्सी (इनोवा क्रिस्टा)",
    },
  },
  {
    id: "tempo-traveller",
    image: "/images/fleet/tempo-traveller.webp",
    query: "Tempo",
    name: { en: "Tempo Traveller", hi: "टेम्पो ट्रैवलर" },
    models: { en: "Force Traveller", hi: "फ़ोर्स ट्रैवलर" },
    seats: { en: "12+1 / 17+1 Seats", hi: "12+1 / 17+1 सीट" },
    bestFor: {
      en: "Best for group yatras & wedding bookings",
      hi: "ग्रुप यात्रा, तीर्थ दर्शन और शादी-ब्याह बुकिंग के लिए बेस्ट",
    },
    alt: {
      en: "Himachal Pradesh yellow-plate Tempo Traveller group tourist vehicle",
      hi: "हिमाचल प्रदेश पीली प्लेट टेम्पो ट्रैवलर ग्रुप टूरिस्ट वाहन",
    },
  },
];

export default function FleetShowcase() {
  const { lang } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  const slideFleet = (dir: -1 | 1) => {
    const el = sliderRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.86);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="fleet"
      ref={sectionRef}
      className={`fleet-section ${revealed ? "is-revealed" : ""}`}
    >
      <div className="fleet-container">
        <div className="fleet-head">
          <span className="fleet-eyebrow">
            <Car size={14} />
            <span>
              {lang === "hi"
                ? "हर ज़रूरत के लिए पीली प्लेट गाड़ियाँ"
                : "YELLOW-PLATE MOUNTAIN FLEET"}
            </span>
          </span>
          <h2 className="fleet-title">
            {lang === "hi"
              ? "HP Taxi Hub पर उपलब्ध गाड़ियाँ"
              : "Vehicles Available on Taxi Hub"}
          </h2>
          <p className="fleet-subtitle">
            {lang === "hi"
              ? "गाँव के लोकल सफ़र से लेकर परिवार के हिल टूर और ग्रुप यात्रा तक — अपनी पसंद की गाड़ी चुनें और सीधे ड्राइवर को कॉल करें।"
              : "From narrow village pickups to Chandigarh highway drops and group tours — choose your vehicle class and call the owner directly."}
          </p>
        </div>

        <div ref={sliderRef} className="fleet-grid">
          {FLEET_ITEMS.map((item, idx) => (
            <article
              key={item.id}
              className="fleet-card"
              style={{ transitionDelay: `${idx * 90}ms` }}
            >
              <div className="fleet-img-wrap">
                <img
                  src={item.image}
                  alt={item.alt[lang]}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="fleet-img"
                />
                <span className="fleet-seat-badge">
                  <Users size={12} />
                  <span>{item.seats[lang]}</span>
                </span>
              </div>

              <div className="fleet-body">
                <div className="fleet-name-row">
                  <h3 className="fleet-card-title">{item.name[lang]}</h3>
                  <span className="fleet-models">{item.models[lang]}</span>
                </div>

                <p className="fleet-desc">{item.bestFor[lang]}</p>

                <Link
                  href={`/drivers?q=${encodeURIComponent(item.query)}`}
                  className="fleet-cta"
                >
                  <span>
                    {lang === "hi" ? "ड्राइवर देखें" : "View Drivers"}
                  </span>
                  <ArrowRight size={15} className="fleet-cta-arrow" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Mobile-Only Slider Navigation Arrows (< 768px) */}
        <div className="fleet-mobile-nav">
          <button
            type="button"
            onClick={() => slideFleet(-1)}
            className="fleet-nav-btn"
            aria-label={lang === "hi" ? "पिछली गाड़ी" : "Previous vehicle"}
          >
            <ChevronLeft size={18} />
          </button>
          <span className="fleet-mobile-hint">
            {lang === "hi" ? "स्वाइप करें" : "Swipe to explore"}
          </span>
          <button
            type="button"
            onClick={() => slideFleet(1)}
            className="fleet-nav-btn"
            aria-label={lang === "hi" ? "अगली गाड़ी" : "Next vehicle"}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
