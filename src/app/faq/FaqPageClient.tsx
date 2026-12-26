"use client";

import Link from "next/link";
import {
  HelpCircle,
  Car,
  Sparkles,
  UserPlus,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import FaqSection from "@/components/FaqSection";
import { useLanguage } from "@/context/LanguageContext";
import "./FaqPage.css";

export default function FaqPageClient() {
  const { lang } = useLanguage();

  return (
    <div className="faq-page-wrap">
      <ScrollTaxi />
      <Navbar />

      <PageBanner
        badge={
          lang === "hi"
            ? "सहायता एवं सामान्य प्रश्न"
            : "Help Center & Common Questions"
        }
        badgeIcon={<HelpCircle size={14} />}
        title={
          lang === "hi"
            ? "अक्सर पूछे जाने वाले सवाल"
            : "Frequently Asked Questions"
        }
        subtitle={
          lang === "hi"
            ? "एचपी टैक्सी ड्राइवर्स पर मुफ़्त ड्राइवर अकाउंट, 0% कमीशन, डेली कैब्स और सत्यापित पीली प्लेट टैक्सी बुकिंग की पूरी जानकारी।"
            : "Everything drivers and passengers need to know about HP Taxi Drivers — free registration for the first 3 to 6 months, 0% commission, Daily Cabs, and yellow-plate verification."
        }
      />

      <main>
        <FaqSection hideHeader />

        <section className="faq-page-quick-cards-section">
          <div className="container">
            <div className="faq-page-quick-grid">
              <div className="faq-quick-card">
                <span className="faq-quick-icon">
                  <Car size={20} />
                </span>
                <h3>
                  {lang === "hi"
                    ? "सत्यापित लोकल ड्राइवर खोजें"
                    : "Find Verified Local Drivers"}
                </h3>
                <p>
                  {lang === "hi"
                    ? "हिमाचल के सभी 12 ज़िलों के पीली नंबर प्लेट टैक्सी ड्राइवरों से सीधे कॉल या व्हाट्सएप पर बात करें।"
                    : "Browse verified yellow-plate taxi drivers across all 12 districts of Himachal Pradesh and call directly."}
                </p>
                <Link href="/drivers" className="faq-quick-link">
                  <span>
                    {lang === "hi"
                      ? "सभी ड्राइवर देखें"
                      : "Browse Taxi Directory"}
                  </span>
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="faq-quick-card">
                <span className="faq-quick-icon">
                  <Sparkles size={20} />
                </span>
                <h3>
                  {lang === "hi"
                    ? "डेली कैब्स में खाली सीटें देखें"
                    : "Check Daily Cabs Seats"}
                </h3>
                <p>
                  {lang === "hi"
                    ? "दिल्ली, चंडीगढ़, मनाली या शिमला से वापस लौट रही गाड़ियों की उपलब्ध सीटों की लाइव सूची देखें।"
                    : "View live empty-return cab trips listed by Himachal drivers returning from Delhi, Chandigarh, Manali, and Shimla."}
                </p>
                <Link href="/daily-cabs" className="faq-quick-link">
                  <span>
                    {lang === "hi" ? "डेली कैब्स खोलें" : "View Daily Cabs"}
                  </span>
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="faq-quick-card">
                <span className="faq-quick-icon">
                  <UserPlus size={20} />
                </span>
                <h3>
                  {lang === "hi"
                    ? "अपनी टैक्सी मुफ़्त रजिस्टर करें"
                    : "Add Your Taxi for Free"}
                </h3>
                <p>
                  {lang === "hi"
                    ? "शुरुआती 3 से 6 महीनों के लिए सभी ड्राइवर भाइयों के लिए रजिस्ट्रेशन 100% मुफ़्त है — केवल 2 फ़ोटो अपलोड करें।"
                    : "100% free for the first 3 to 6 months. Upload 1 profile photo + 1 front yellow-plate photo in 2 minutes."}
                </p>
                <Link href="/signup" className="faq-quick-link">
                  <span>
                    {lang === "hi"
                      ? "ड्राइवर अकाउंट बनाएं"
                      : "Create Driver Account"}
                  </span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
