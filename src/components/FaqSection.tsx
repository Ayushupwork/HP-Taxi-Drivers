"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle, ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import "./FaqSection.css";

export interface FaqItem {
  id: string;
  tag: {
    en: string;
    hi: string;
  };
  question: {
    en: string;
    hi: string;
  };
  answer: {
    en: string;
    hi: string;
  };
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "free-for-drivers",
    tag: {
      en: "For Drivers",
      hi: "ड्राइवर भाइयों के लिए",
    },
    question: {
      en: "Is HP Taxi Drivers free for taxi drivers?",
      hi: "क्या एचपी टैक्सी ड्राइवर्स ड्राइवर भाइयों के लिए फ्री है?",
    },
    answer: {
      en: "Yes! Right now, the platform is 100% free for the first 3 to 6 months so more Himachal Pradesh taxi drivers can join, list their verified yellow-plate vehicles, and get direct customer calls without paying any commission.",
      hi: "हाँ, बिल्कुल! अभी शुरुआती 3 से 6 महीनों के लिए यह प्लेटफ़ॉर्म हिमाचल के सभी टैक्सी ड्राइवर भाइयों के लिए 100% मुफ़्त है, ताकि अधिक से अधिक ड्राइवर भाई बिना किसी शुल्क या कमीशन के अपनी पीली नंबर प्लेट गाड़ी जोड़ सकें और सीधे सवारी के कॉल पा सकें।",
    },
  },
  {
    id: "zero-commission",
    tag: {
      en: "0% Commission",
      hi: "0% कमीशन",
    },
    question: {
      en: "Is there any booking commission?",
      hi: "क्या कोई बुकिंग कमीशन है?",
    },
    answer: {
      en: "No — 0% commission. Riders call or WhatsApp drivers directly from their profile card and decide the trip fare mutually with zero middlemen or hidden app charges.",
      hi: "नहीं — यहाँ 0% कमीशन है। सवारी सीधे ड्राइवर के नंबर पर कॉल या व्हाट्सएप करती है और आपसी बातचीत से सीधा किराया तय होता है, बीच में कोई एजेंट या ऐप शुल्क नहीं है।",
    },
  },
  {
    id: "daily-cabs",
    tag: {
      en: "Daily Cabs",
      hi: "डेली कैब्स",
    },
    question: {
      en: "What is Daily Cabs?",
      hi: "डेली कैब्स का क्या मतलब है?",
    },
    answer: {
      en: "Drivers returning empty from trips (such as Delhi, Chandigarh, Manali, Shimla, or Dharamshala) can list their available seats in Daily Cabs so passengers travelling along the same route can connect directly and travel comfortably.",
      hi: "जब कोई टैक्सी दिल्ली, चंडीगढ़, मनाली, शिमला या किसी अन्य शहर में सवारी छोड़कर खाली वापस अपने शहर लौट रही होती है, तो ड्राइवर अपनी उपलब्ध सीटों की जानकारी डेली कैब्स में लिस्ट कर सकते हैं ताकि उसी रास्ते के यात्री आराम से सफ़र कर सकें।",
    },
  },
  {
    id: "how-to-add-taxi",
    tag: {
      en: "Quick Setup",
      hi: "आसान रजिस्ट्रेशन",
    },
    question: {
      en: "How do I add my taxi?",
      hi: "मैं अपनी गाड़ी कैसे जोड़ूँ?",
    },
    answer: {
      en: "Sign up for a free driver account, enter your full name, phone/WhatsApp number, location, and vehicle details, and upload just 1 profile photo plus 1 clear front photo of your yellow-plate taxi.",
      hi: "अपना मुफ़्त ड्राइवर अकाउंट बनाएं, अपना नाम, फ़ोन व व्हाट्सएप नंबर, शहर/ज़िला और गाड़ी की जानकारी भरें, तथा केवल 1 अपनी प्रोफ़ाइल फ़ोटो और 1 पीली नंबर प्लेट दिखती हुई गाड़ी की सामने की साफ़ फ़ोटो अपलोड करें।",
    },
  },
  {
    id: "passenger-verification",
    tag: {
      en: "For Passengers",
      hi: "यात्रियों के लिए",
    },
    question: {
      en: "How do passengers verify a taxi?",
      hi: "सवारी टैक्सी की जाँच कैसे करे?",
    },
    answer: {
      en: "Check the verified yellow commercial number plate badge and inspect the real car front photo on the driver's profile page, then confirm pickup timing and route details directly on a phone call.",
      hi: "ड्राइवर के प्रोफ़ाइल पेज पर सत्यापित पीली कमर्शियल नंबर प्लेट बैज और गाड़ी की असली सामने की फ़ोटो जांचें, और सीधे फ़ोन कॉल पर पिकअप समय व रूट की पूरी जानकारी पक्की कर लें।",
    },
  },
];

interface FaqSectionProps {
  compact?: boolean;
  hideHeader?: boolean;
}

export default function FaqSection({
  compact = false,
  hideHeader = false,
}: FaqSectionProps) {
  const { lang } = useLanguage();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      className={`faq-section ${compact ? "faq-section-compact" : "faq-section-full"}`}
      aria-labelledby="faq-section-heading"
    >
      <div className="container">
        {!hideHeader && (
          <div className="faq-header">
            <span className="faq-eyebrow">
              <HelpCircle size={15} />
              <span>
                {lang === "hi"
                  ? "ड्राइवर और सवारी — सामान्य प्रश्न"
                  : "Drivers & Passengers — Common Questions"}
              </span>
            </span>
            <h2 id="faq-section-heading" className="faq-title">
              {lang === "hi"
                ? "अक्सर पूछे जाने वाले सवाल"
                : "Frequently Asked Questions"}
            </h2>
            <p className="faq-subtitle">
              {lang === "hi"
                ? "मुफ़्त ड्राइवर रजिस्ट्रेशन, 0% कमीशन, डेली कैब्स और सीधी टैक्सी बुकिंग से जुड़े हर सवाल का साफ़ जवाब।"
                : "Clear, honest answers about free driver registration, 0% commission, Daily Cabs, and direct local taxi booking."}
            </p>
          </div>
        )}

        <div className="faq-free-highlight-strip">
          <Sparkles size={17} className="faq-free-highlight-icon" />
          <p>
            {lang === "hi"
              ? "विशेष सूचना: शुरुआती 3 से 6 महीनों के लिए हिमाचल के सभी टैक्सी ड्राइवर भाइयों के लिए अकाउंट बनाना और गाड़ी जोड़ना 100% मुफ़्त है।"
              : "Driver Launch Offer: Joining HP Taxi Drivers is 100% free for all Himachal taxi drivers for the first 3 to 6 months — zero joining fee, zero commission."}
          </p>
        </div>

        <div className="faq-accordion-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`faq-item-card ${isOpen ? "is-open" : ""}`}
              >
                <button
                  type="button"
                  className="faq-question-btn"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                >
                  <span className="faq-q-number">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="faq-q-text-wrap">
                    <span className="faq-q-tag">{item.tag[lang]}</span>
                    <span className="faq-q-title">{item.question[lang]}</span>
                  </div>
                  <span className="faq-chevron-box" aria-hidden="true">
                    <ChevronDown size={18} />
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={`faq-panel-${item.id}`}
                    className="faq-answer-panel"
                    role="region"
                  >
                    <p className="faq-answer-text">{item.answer[lang]}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {compact && (
          <div className="faq-compact-footer">
            <Link href="/faq" className="faq-more-link">
              <span>
                {lang === "hi"
                  ? "सभी सामान्य प्रश्न व गाइड पढ़ें"
                  : "Visit Dedicated FAQ Page"}
              </span>
              <ArrowRight size={16} />
            </Link>
            <Link href="/blog" className="faq-guides-link">
              <span>
                {lang === "hi"
                  ? "हिमाचल शहर टैक्सी गाइड देखें"
                  : "Explore Himachal City Taxi Guides"}
              </span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
