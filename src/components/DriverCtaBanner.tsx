"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "./DriverCtaBanner.css";

export default function DriverCtaBanner() {
  return (
    <section
      className="driver-cta-banner-section"
      aria-label="Driver Registration Call to Action"
    >
      <div className="container">
        <div className="driver-cta-banner-box">
          <div className="driver-cta-banner-copy">
            <span className="driver-cta-banner-pill">
              <span aria-hidden="true">🚕</span>
              <span>Free Introductory Access (Launch Offer) • 0% Commission</span>
            </span>

            <h2 className="driver-cta-banner-title" lang="hi">
              पहाड़ों की शान, हिमाचल के टैक्सी ड्राइवर भाई!
            </h2>

            <p className="driver-cta-banner-subtext" lang="hi">
              सीमित समय का लॉन्च ऑफ़र — शुरुआती अवधि के लिए अभी रजिस्ट्रेशन
              नि:शुल्क है।
            </p>
          </div>

          <div className="driver-cta-banner-action">
            <Link href="/signup" className="driver-cta-banner-btn" lang="hi">
              <span>अभी रजिस्टर करें</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
