"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeartHandshake, MessageSquare, X } from "lucide-react";
import "./TermsDeclinedModal.css";

interface TermsDeclinedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TermsDeclinedModal({
  isOpen,
  onClose,
}: TermsDeclinedModalProps) {
  const router = useRouter();

  const handleDismissToHome = useCallback(() => {
    onClose();
    router.push("/");
  }, [onClose, router]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismissToHome();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleDismissToHome]);

  if (!isOpen) return null;

  return (
    <div
      className="tdm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tdm-heading-hi"
      onClick={handleDismissToHome}
    >
      <div className="tdm-card" onClick={(e) => e.stopPropagation()}>
        <div className="tdm-top-accent" />

        <button
          type="button"
          onClick={handleDismissToHome}
          className="tdm-close-icon"
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className="tdm-header">
          <span className="tdm-icon-badge" aria-hidden="true">
            <HeartHandshake size={24} />
          </span>
          <h2 id="tdm-heading-hi" className="tdm-title-hi">
            आपके कीमती समय के लिए धन्यवाद
          </h2>
          <p className="tdm-title-en">Thank You for Your Interest</p>
        </div>

        <div className="tdm-body">
          <div className="tdm-lang-block is-hi">
            <p>
              हमें अपना कीमती समय देने के लिए धन्यवाद। हम आपके निर्णय का सम्मान
              करते हैं। चूंकि आप हमारी टर्म एंड कंडीशंस (Terms &amp; Conditions)
              और प्राइवेसी पॉलिसी (Privacy Policy) से सहमत नहीं हैं, इसलिए हम
              आपको अभी इस प्लेटफॉर्म पर अकाउंट बनाने की अनुमति नहीं दे सकते। यदि
              आप किसी बात से असहमत हैं या अपना सुझाव देना चाहते हैं, तो कृपया
              नीचे दिए गए संपर्क (Contact Us) बटन पर क्लिक करके हमें लिखें कि आप
              सहमत क्यों नहीं हुए। धन्यवाद!
            </p>
          </div>

          <div className="tdm-lang-block is-en">
            <p>
              Thank you for taking the time to visit HP Taxi Hub. We respect
              your perspective and decision. Since you do not agree with our
              Terms &amp; Conditions and Privacy Policy, we are unable to permit
              account creation on this platform at this time. If you have
              concerns or would like to share why you disagreed, please reach
              out to us via our Contact page so we can hear your feedback. Thank
              you!
            </p>
          </div>
        </div>

        <div className="tdm-actions">
          <Link href="/contact" className="tdm-btn-primary" onClick={onClose}>
            <MessageSquare size={16} />
            <span>Contact Us / हमसे संपर्क करें</span>
          </Link>

          <button
            type="button"
            onClick={handleDismissToHome}
            className="tdm-btn-secondary"
          >
            <span>Close / बंद करें</span>
          </button>
        </div>
      </div>
    </div>
  );
}
