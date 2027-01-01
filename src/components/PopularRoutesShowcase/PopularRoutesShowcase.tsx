"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import "./PopularRoutesShowcase.css";

interface DistrictCard {
  id: string;
  image: string;
  query: string;
  name: { en: string; hi: string };
  alt: { en: string; hi: string };
}

const HP_DISTRICTS: DistrictCard[] = [
  {
    id: "mandi",
    image: "/images/districts/mandi.webp",
    query: "Mandi",
    name: { en: "Mandi", hi: "मंडी" },
    alt: {
      en: "Scenic Mandi district Himachal Pradesh temples and Beas river valley",
      hi: "मंडी ज़िला हिमाचल प्रदेश के सुंदर मंदिर और ब्यास घाटी",
    },
  },
  {
    id: "shimla",
    image: "/images/districts/shimla.webp",
    query: "Shimla",
    name: { en: "Shimla", hi: "शिमला" },
    alt: {
      en: "Shimla Ridge and Himalayan pine forests in Himachal Pradesh",
      hi: "शिमला रिज और हिमाचल प्रदेश के देवदार के जंगल",
    },
  },
  {
    id: "kullu",
    image: "/images/districts/kullu.webp",
    query: "Kullu",
    name: { en: "Kullu", hi: "कुल्लू" },
    alt: {
      en: "Kullu Valley snow peaks and Beas river in Himachal Pradesh",
      hi: "कुल्लू घाटी के बर्फीले पहाड़ और ब्यास नदी",
    },
  },
  {
    id: "kangra",
    image: "/images/districts/kangra.webp",
    query: "Kangra",
    name: { en: "Kangra", hi: "कांगड़ा" },
    alt: {
      en: "Kangra Valley tea gardens with Dhauladhar mountain range",
      hi: "कांगड़ा घाटी के चाय बागान और धौलाधार पर्वत श्रृंखला",
    },
  },
  {
    id: "hamirpur",
    image: "/images/districts/hamirpur.webp",
    query: "Hamirpur",
    name: { en: "Hamirpur", hi: "हमीरपुर" },
    alt: {
      en: "Green pine-forested hills of Hamirpur district Himachal Pradesh",
      hi: "हमीरपुर ज़िले की हरी-भरी पहाड़ियाँ और चीड़ के जंगल",
    },
  },
  {
    id: "bilaspur",
    image: "/images/districts/bilaspur.webp",
    query: "Bilaspur",
    name: { en: "Bilaspur", hi: "बिलासपुर" },
    alt: {
      en: "Govind Sagar Lake and hills of Bilaspur Himachal Pradesh",
      hi: "बिलासपुर की गोबिंद सागर झील और सुंदर पहाड़ियाँ",
    },
  },
  {
    id: "chamba",
    image: "/images/districts/chamba.webp",
    query: "Chamba",
    name: { en: "Chamba", hi: "चम्बा" },
    alt: {
      en: "Khajjiar meadows and Chamba Valley in Himachal Pradesh",
      hi: "चम्बा घाटी और खज्जियार के हरे मैदान",
    },
  },
  {
    id: "solan",
    image: "/images/districts/solan.webp",
    query: "Solan",
    name: { en: "Solan", hi: "सोलन" },
    alt: {
      en: "Solan and Kasauli pine hills in Himachal Pradesh",
      hi: "सोलन और कसौली की सुंदर पहाड़ियाँ",
    },
  },
  {
    id: "una",
    image: "/images/districts/una.webp",
    query: "Una",
    name: { en: "Una", hi: "ऊना" },
    alt: {
      en: "Shivalik foothills and scenic valley of Una Himachal Pradesh",
      hi: "ऊना ज़िले की शिवालिक पहाड़ियाँ और हरी घाटी",
    },
  },
  {
    id: "sirmaur",
    image: "/images/districts/sirmaur.webp",
    query: "Sirmaur",
    name: { en: "Sirmaur", hi: "सिरमौर" },
    alt: {
      en: "Renuka Lake and mountain ridges of Sirmaur Himachal Pradesh",
      hi: "सिरमौर की रेणुका झील और हरे-भरे पहाड़",
    },
  },
  {
    id: "kinnaur",
    image: "/images/districts/kinnaur.webp",
    query: "Kinnaur",
    name: { en: "Kinnaur", hi: "किन्नौर" },
    alt: {
      en: "Kinnaur Kailash peaks and apple valleys in Himachal Pradesh",
      hi: "किन्नौर कैलाश पर्वत और सेब के बागान",
    },
  },
  {
    id: "lahaul-spiti",
    image: "/images/districts/lahaul-spiti.webp",
    query: "Lahaul & Spiti",
    name: { en: "Lahaul & Spiti", hi: "लाहौल-स्पीति" },
    alt: {
      en: "Key Monastery and high-altitude Himalayan peaks of Lahaul and Spiti",
      hi: "लाहौल-स्पीति की की मोनेस्ट्री और ऊँचे हिमालयी पहाड़",
    },
  },
];

export default function PopularRoutesShowcase() {
  const { lang } = useLanguage();

  return (
    <section id="popular-routes" className="pr-section">
      {/* Subtle Low-Opacity Scenic Himalayan Backdrop Matching "Built for Himachal Pradesh" */}
      <img
        src="/images/who-are-bg.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pr-bg-texture"
      />
      <div className="pr-bg-veil" aria-hidden="true" />

      <div className="pr-container">
        <div className="pr-head">
          <span className="pr-eyebrow">
            <MapPin size={14} />
            <span>
              {lang === "hi"
                ? "हिमाचल के सभी 12 ज़िले"
                : "ALL 12 HIMACHAL DISTRICTS"}
            </span>
          </span>
          <h2 className="pr-title">
            {lang === "hi"
              ? "हिमाचल के सभी 12 ज़िलों में ड्राइवर खोजें"
              : "Find a Driver Across All 12 Districts"}
          </h2>
          <p className="pr-subtitle">
            {lang === "hi"
              ? "उस क्षेत्र में उपलब्ध स्थानीय टैक्सी ड्राइवर देखने के लिए किसी भी ज़िले पर क्लिक करें।"
              : "Tap any district below to find verified local taxi drivers operating in that area."}
          </p>
        </div>

        <div className="pr-grid">
          {HP_DISTRICTS.map((district) => (
            <Link
              key={district.id}
              href={`/drivers?q=${encodeURIComponent(district.query)}`}
              className="pr-card"
            >
              <img
                src={district.image}
                alt={district.alt[lang]}
                width={640}
                height={800}
                loading="lazy"
                decoding="async"
                className="pr-bg-img"
              />
              <div className="pr-gradient-overlay" aria-hidden="true" />

              <div className="pr-card-content">
                <h3 className="pr-card-title">{district.name[lang]}</h3>
                <span className="pr-card-cta">
                  <span>
                    {lang === "hi"
                      ? `${district.name.hi} से ड्राइवर खोजें`
                      : `Find a Driver from ${district.name.en}`}
                  </span>
                  <ArrowRight size={15} className="pr-cta-arrow" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="pr-bottom-cta-wrap">
          <Link href="/drivers" className="pr-view-all-btn">
            <span>
              {lang === "hi" ? "सभी ड्राइवर देखें" : "View All Drivers"}
            </span>
            <ArrowRight size={17} className="pr-view-all-arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
