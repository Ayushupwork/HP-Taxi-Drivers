"use client";

import { useState, useEffect } from "react";
import { Languages } from "lucide-react";
import { useLanguage, type Language } from "@/context/LanguageContext";
import "./WelcomeLanguageModal.css";

const LANG_CHOSEN_KEY = "hp_taxi_lang_chosen";

/**
 * First-visit Language Selection Welcome Modal.
 * Renders null on SSR so Googlebot & initial HTML are completely unaffected.
 * Opens once per browser until the visitor picks Hindi or English.
 */
export default function WelcomeLanguageModal() {
  const { setLang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const alreadyChosen = window.localStorage.getItem(LANG_CHOSEN_KEY);
      if (!alreadyChosen) {
        setIsOpen(true);
      }
    } catch {
      // Ignore storage access errors in private/restricted browsers
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleChooseLanguage = (chosen: Language) => {
    setLang(chosen);
    try {
      window.localStorage.setItem(LANG_CHOSEN_KEY, "true");
    } catch {
      // Ignore storage write errors
    }
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div
      className="wlm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wlm-heading-hi"
    >
      <div className="wlm-card">
        <div className="wlm-top-accent" />

        <div className="wlm-logo-wrap">
          <img
            src="/images/logo.webp"
            alt="HP Taxi Hub"
            width={84}
            height={74}
            decoding="async"
          />
        </div>

        <span className="wlm-pill">
          <Languages size={13} />
          <span>भाषा चुनें • Choose Language</span>
        </span>

        <div className="wlm-copy">
          <div className="wlm-lang-section is-hi" lang="hi">
            <h2 id="wlm-heading-hi" className="wlm-heading-hi">
              HP Taxi Hub में आपका स्वागत है
            </h2>
            <p className="wlm-sub-hi">
              आप इस वेबसाइट को हिंदी में पढ़ना चाहते हैं या इंग्लिश में?
            </p>
          </div>

          <div className="wlm-divider" aria-hidden="true" />

          <div className="wlm-lang-section is-en" lang="en">
            <p className="wlm-heading-en">Welcome to HP Taxi Hub</p>
            <p className="wlm-sub-en">
              Would you like to view this website in Hindi or English?
            </p>
          </div>
        </div>

        <div className="wlm-actions">
          <button
            type="button"
            onClick={() => handleChooseLanguage("hi")}
            className="wlm-btn wlm-btn-hindi"
          >
            <span className="wlm-btn-main">हिंदी (Hindi)</span>
            <span className="wlm-btn-sub">हिंदी में आगे बढ़ें</span>
          </button>

          <button
            type="button"
            onClick={() => handleChooseLanguage("en")}
            className="wlm-btn wlm-btn-english"
          >
            <span className="wlm-btn-main">English</span>
            <span className="wlm-btn-sub">Continue in English</span>
          </button>
        </div>
      </div>
    </div>
  );
}
