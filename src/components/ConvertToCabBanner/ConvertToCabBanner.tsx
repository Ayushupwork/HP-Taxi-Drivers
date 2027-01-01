"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Car, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import "./ConvertToCabBanner.css";

interface ConvertToCabBannerProps {
  /** When true (e.g., right after fresh signup), clears any prior dismissal in this session */
  forceShow?: boolean;
  /** Optional compact mode for narrower auth cards */
  compact?: boolean;
}

const DISMISS_STORAGE_KEY = "hp_taxi_convert_cab_banner_dismissed";

export default function ConvertToCabBanner({
  forceShow = false,
  compact = false,
}: ConvertToCabBannerProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (forceShow) {
        sessionStorage.removeItem(DISMISS_STORAGE_KEY);
        setDismissed(false);
        return;
      }
      if (sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1") {
        setDismissed(true);
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }, [forceShow]);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
  };

  return (
    <div
      className={`ctc-banner ${compact ? "is-compact" : ""}`}
      role="region"
      aria-label={
        isHi
          ? "टैक्सी को कैब में बदलें"
          : "Convert Your Taxi to Cab"
      }
    >
      <button
        type="button"
        onClick={handleDismiss}
        className="ctc-dismiss-btn"
        aria-label={isHi ? "बंद करें" : "Dismiss"}
        title={isHi ? "बंद करें" : "Dismiss"}
      >
        <X size={16} />
      </button>

      <div className="ctc-banner-body">
        <div className="ctc-icon-badge" aria-hidden="true">
          <Car size={22} />
        </div>

        <div className="ctc-copy">
          <h3 className="ctc-heading">
            {isHi
              ? "क्या आप टैक्सी ड्राइवर हैं? कैब में बदलें"
              : "Are you a Taxi Driver? Convert to Cab"}
          </h3>
          <p className="ctc-text">
            {isHi
              ? "अपनी गाड़ी टैक्सी हब पर जोड़ें और यात्रियों से सीधे कॉल पाएं — 0% कमीशन।"
              : "List your vehicle on Taxi Hub and start receiving direct calls from passengers — 0% commission."}
          </p>
        </div>

        <div className="ctc-action">
          <Link href="/register" className="ctc-cta-btn">
            <span>
              {isHi
                ? "अपनी टैक्सी को कैब में कन्वर्ट करें"
                : "Convert Your Taxi to Cab"}
            </span>
            <ArrowRight size={16} className="ctc-cta-arrow" />
          </Link>
        </div>
      </div>
    </div>
  );
}
