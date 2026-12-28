"use client";

import Link from "next/link";
import { ShieldAlert, Mail, PhoneCall } from "lucide-react";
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

            {/* Always-visible Bilingual Hindi Summary Box for local clarity */}
            <aside
              className="terms-hindi-summary"
              aria-label="हिंदी सारांश — महत्वपूर्ण सूचना"
            >
              <div className="terms-hindi-summary-head">
                <ShieldAlert size={18} />
                <h2>हिंदी सारांश / Hindi Summary (महत्वपूर्ण सूचना)</h2>
              </div>
              <ul className="terms-hindi-summary-list">
                <li>
                  <strong>केवल संपर्क माध्यम (डायरेक्टरी):</strong> HP Taxi Hub
                  सिर्फ़ यात्रियों और स्वतंत्र पीली नंबर प्लेट टैक्सी ड्राइवरों को
                  एक जगह जोड़ने का माध्यम है। हम कोई टैक्सी कंपनी नहीं हैं और 0%
                  कमीशन लेते हैं।
                </li>
                <li>
                  <strong>आपसी निर्णय:</strong> टैक्सी बुक करना या न करना यात्री
                  की मर्ज़ी है, और सवारी ले जाना या न ले जाना ड्राइवर की मर्ज़ी
                  है — इसमें वेबसाइट की कोई भूमिका नहीं है।
                </li>
                <li>
                  <strong>सीधा किराया व भुगतान:</strong> किराया, एडवांस, टोल और
                  पेमेंट सीधे यात्री और ड्राइवर के बीच तय होता है। HP Taxi Hub कोई
                  पैसे नहीं लेता या रिफ़ंड नहीं करता।
                </li>
                <li>
                  <strong>कोई ज़िम्मेदारी नहीं (Zero Liability):</strong> यात्रा
                  से पहले, दौरान या बाद में किसी भी विवाद, देरी, दुर्घटना, सामान
                  खोने या असुविधा के लिए HP Taxi Hub, इसके मालिक या टीम की कोई
                  ज़िम्मेदारी नहीं होगी।
                </li>
                <li>
                  <strong>शुरुआती लॉन्च ऑफ़र व भविष्य के शुल्क:</strong> अभी
                  ड्राइवर रजिस्ट्रेशन और लिस्टिंग शुरुआती लॉन्च ऑफ़र के तहत
                  नि:शुल्क है। भविष्य में पूर्व सूचना के साथ लिस्टिंग शुल्क या
                  सब्सक्रिप्शन प्लान लागू करने का अधिकार HP Taxi Hub के पास
                  सुरक्षित है।
                </li>
              </ul>
            </aside>

            <div className="terms-sections">
              {t.termsPage.sections.map((sec) => (
                <section key={sec.heading} className="terms-section-item">
                  <h2>{sec.heading}</h2>
                  <p>{sec.body}</p>
                </section>
              ))}
            </div>

            <div className="terms-footer-note">
              <p>
                Questions about these Terms? Visit our{" "}
                <Link href="/contact">Contact Us</Link> page, read our{" "}
                <Link href="/privacy">Privacy Policy</Link>, or reach out
                directly:
              </p>
              <div className="terms-contact-links">
                <a href="mailto:ayushupwork09@gmail.com">
                  <Mail size={14} />
                  <span>ayushupwork09@gmail.com</span>
                </a>
                <a href="tel:+918219743301">
                  <PhoneCall size={14} />
                  <span>+91-8219743301</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
