"use client";

import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import { useLanguage } from "@/context/LanguageContext";
import "./Terms.css";

export default function TermsPage() {
  const { t } = useLanguage();

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />
      <main className="terms-main">
        <PageBanner
          badge={t.termsPage.badge}
          title={t.termsPage.title}
          subtitle={t.termsPage.updated}
        />

        <div className="container terms-body-wrap">
          <div className="terms-card">
            <p className="terms-intro">{t.termsPage.intro}</p>

            <div className="terms-sections">
              {t.termsPage.sections.map((sec) => (
                <section key={sec.heading} className="terms-section-item">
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
