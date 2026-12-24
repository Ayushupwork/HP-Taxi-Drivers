"use client";

import { CalendarClock, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import { useLanguage } from "@/context/LanguageContext";
import "./DailyCabs.css";

export default function DailyCabsPage() {
  const { t } = useLanguage();

  return (
    <div className="page-wrapper">
      <Navbar />
      <ScrollTaxi />

      <main className="daily-cabs-main">
        <PageBanner
          badge={t.dailyCabsPage.badge}
          badgeIcon={<CalendarClock size={14} />}
          title={t.dailyCabsPage.title}
          subtitle={t.dailyCabsPage.subtitle}
        />

        {/* Single Centered Coming Soon Section */}
        <section className="daily-cabs-coming-soon">
          <div className="container">
            <div className="coming-soon-card">
              <div className="coming-soon-icon">
                <Sparkles size={26} />
              </div>
              <h2 className="coming-soon-heading">
                {t.dailyCabsPage.comingSoonTitle}
              </h2>
              <p className="coming-soon-note">
                {t.dailyCabsPage.comingSoonNote}
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
