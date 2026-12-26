"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle, ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { FAQ_ITEMS } from "@/data/faqItems";
import "./FaqSection.css";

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
