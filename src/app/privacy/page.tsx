"use client";

import Link from "next/link";
import { ShieldCheck, Mail, PhoneCall } from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import { useLanguage } from "@/context/LanguageContext";
import "./Privacy.css";

export default function PrivacyPage() {
  const { lang, t } = useLanguage();
  const isHi = lang === "hi";

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />
      <main className="privacy-main">
        <PageBanner
          badge={t.privacyPage.badge}
          title={t.privacyPage.title}
          subtitle={t.privacyPage.updated}
        />

        <div className="container privacy-body-wrap">
          <div className="privacy-card">
            <p className="privacy-intro">{t.privacyPage.intro}</p>

            <div className="privacy-sections">
              {t.privacyPage.sections.map((sec) => (
                <section key={sec.heading} className="privacy-section-item">
                  <h2>{sec.heading}</h2>
                  <p>{sec.body}</p>
                </section>
              ))}
            </div>

            <aside className="privacy-rights-box">
              <div className="privacy-rights-head">
                <ShieldCheck size={18} />
                <h3>
                  {isHi
                    ? "डेटा अपडेट या हटाने के लिए संपर्क करें"
                    : "Request Data Correction or Permanent Deletion"}
                </h3>
              </div>
              <p>
                {isHi
                  ? "यदि आप अपनी टैक्सी लिस्टिंग, फ़ोटो या पूछताछ विवरण को अपडेट या स्थायी रूप से हटाना चाहते हैं, तो नीचे दिए माध्यमों से संपर्क करें:"
                  : "To update or permanently delete your driver listing, uploaded photos, or inquiry details, contact us anytime:"}
              </p>
              <div className="privacy-rights-links">
                <Link href="/contact" className="privacy-rights-btn">
                  {isHi ? "संपर्क फ़ॉर्म खोलें" : "Open Contact Page"}
                </Link>
                <a href="mailto:ayushupwork09@gmail.com">
                  <Mail size={14} />
                  <span>ayushupwork09@gmail.com</span>
                </a>
                <a href="tel:+918219743301">
                  <PhoneCall size={14} />
                  <span>+91-8219743301</span>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
