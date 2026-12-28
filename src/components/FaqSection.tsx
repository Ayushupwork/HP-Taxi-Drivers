"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, HelpCircle, ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { FAQ_ITEMS } from "@/data/faqItems";
import "./FaqSection.css";

interface FaqSectionProps {
  compact?: boolean;
  hideHeader?: boolean;
  variant?: "dark" | "light";
  maxItems?: number;
}

export default function FaqSection({
  compact = false,
  hideHeader = false,
  variant,
  maxItems,
}: FaqSectionProps) {
  const { lang } = useLanguage();
  const visibleItems =
    typeof maxItems === "number" && maxItems > 0
      ? FAQ_ITEMS.slice(0, maxItems)
      : FAQ_ITEMS;
  const [openId, setOpenId] = useState<string | null>(
    visibleItems[0]?.id ?? null
  );

  const resolvedVariant = variant ?? (compact ? "dark" : "light");
  const isDark = resolvedVariant === "dark";

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const renderAccordionList = () => (
    <div className="faq-accordion-list">
      {visibleItems.map((item, idx) => {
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
              <span className="faq-toggle-icon-box" aria-hidden="true">
                <Plus size={18} strokeWidth={2.5} />
              </span>
            </button>

            <div
              id={`faq-panel-${item.id}`}
              className="faq-answer-grid-wrap"
              role="region"
              aria-hidden={!isOpen}
            >
              <div className="faq-answer-overflow">
                <div className="faq-answer-panel">
                  <p className="faq-answer-text">{item.answer[lang]}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (isDark) {
    return (
      <section
        className="faq-section faq-section-dark"
        aria-labelledby="faq-section-heading"
      >
        <div className="faq-dark-glow-left" aria-hidden="true" />
        <div className="faq-dark-glow-right" aria-hidden="true" />

        <div className="container faq-dark-container">
          <div className="faq-dark-two-col">
            {/* Left Sticky Info Column */}
            <div className="faq-dark-info-col">
              <span className="faq-dark-pill">
                <HelpCircle size={14} />
                <span>
                  {lang === "hi"
                    ? "अक्सर पूछे जाने वाले सवाल"
                    : "FAQ • Quick Answers"}
                </span>
              </span>

              <h2 id="faq-section-heading" className="faq-dark-heading">
                {lang === "hi"
                  ? "क्या आपके मन में कोई सवाल है?"
                  : "Got Questions? We've Got Clear Answers."}
              </h2>

              <p className="faq-dark-subtitle">
                {lang === "hi"
                  ? "यहाँ 0% बुकिंग कमीशन है — सवारी सीधे ड्राइवर से बात करती है। सीमित समय के लॉन्च ऑफ़र के तहत अभी सभी हिमाचल टैक्सी ड्राइवर भाइयों के लिए रजिस्ट्रेशन नि:शुल्क है।"
                  : "Connect directly with verified Himachal taxi drivers at 0% booking commission — currently free to join under our limited-time introductory launch offer."}
              </p>

              <div className="faq-dark-trust-chips">
                <span className="faq-dark-chip">
                  <Sparkles size={13} />
                  <span>
                    {lang === "hi"
                      ? "सीमित समय का लॉन्च ऑफ़र"
                      : "Free Introductory Launch Offer"}
                  </span>
                </span>
                <span className="faq-dark-chip">
                  <ShieldCheck size={13} />
                  <span>
                    {lang === "hi" ? "0% बुकिंग कमीशन" : "0% Commission"}
                  </span>
                </span>
              </div>

              <div className="faq-dark-cta-row">
                <Link href="/faq" className="faq-dark-view-all-btn">
                  <span>
                    {lang === "hi"
                      ? "सभी सामान्य प्रश्न देखें"
                      : "View All FAQs"}
                  </span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* Right Animated Accordion Column */}
            <div className="faq-dark-accordion-col">{renderAccordionList()}</div>
          </div>
        </div>
      </section>
    );
  }

  /* Light Variant (Dedicated /faq Page) */
  return (
    <section
      className={`faq-section faq-section-light ${
        compact ? "faq-section-compact" : "faq-section-full"
      }`}
      aria-labelledby={hideHeader ? undefined : "faq-section-heading"}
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
                ? "लॉन्च ऑफ़र ड्राइवर रजिस्ट्रेशन, 0% कमीशन, डेली कैब्स और सीधी टैक्सी बुकिंग से जुड़े हर सवाल का साफ़ जवाब।"
                : "Clear, honest answers about our introductory driver launch offer, 0% commission, Daily Cabs, and direct local taxi booking."}
            </p>
          </div>
        )}

        <div className="faq-free-highlight-strip">
          <Sparkles size={17} className="faq-free-highlight-icon" />
          <p>
            {lang === "hi"
              ? "सीमित समय का लॉन्च ऑफ़र: शुरुआती अवधि के लिए हिमाचल के सभी टैक्सी ड्राइवर भाइयों के लिए अकाउंट बनाना और गाड़ी जोड़ना नि:शुल्क है (0% कमीशन)।"
              : "Free Introductory Access (Limited-Time Launch Offer): Driver registration and directory listing are currently free to join across Himachal Pradesh with 0% ride commission."}
          </p>
        </div>

        {renderAccordionList()}
      </div>
    </section>
  );
}
