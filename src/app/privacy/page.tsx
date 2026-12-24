"use client";

import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import { useLanguage } from "@/context/LanguageContext";
import "./Privacy.css";

export default function PrivacyPage() {
  const { t } = useLanguage();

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
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
