"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Car,
  Sparkles,
  UserPlus,
  Navigation,
  LifeBuoy,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import {
  CITY_TAXI_GUIDES,
  type CityTaxiGuide,
} from "@/data/taxiGuides";
import { useLanguage } from "@/context/LanguageContext";
import "../Blog.css";

interface BlogGuideClientProps {
  guide: CityTaxiGuide;
  relatedGuides: CityTaxiGuide[];
}

export default function BlogGuideClient({
  guide,
  relatedGuides,
}: BlogGuideClientProps) {
  const { lang } = useLanguage();
  const driversSearchUrl = `/drivers?search=${encodeURIComponent(
    guide.searchCity
  )}`;

  return (
    <div className="blog-page-wrap">
      <ScrollTaxi />
      <Navbar />

      <PageBanner
        badge={`${guide.district[lang]} • ${guide.regionTag[lang]}`}
        badgeIcon={<MapPin size={14} />}
        title={guide.heroTitle[lang]}
        subtitle={guide.heroSubtitle[lang]}
      >
        <div className="guide-hero-actions">
          <Link href={driversSearchUrl} className="guide-primary-cta">
            <Car size={18} />
            <span>
              {guide.category === "temple"
                ? lang === "hi"
                  ? `${guide.city.hi} यात्रा हेतु सत्यापित ड्राइवर देखें`
                  : `View Verified Drivers for ${guide.city.en}`
                : lang === "hi"
                ? `${guide.city.hi} के सत्यापित टैक्सी ड्राइवर देखें`
                : `View Verified ${guide.city.en} Taxi Drivers`}
            </span>
            <ArrowRight size={17} />
          </Link>

          <Link href="/daily-cabs" className="guide-secondary-cta">
            <Sparkles size={16} />
            <span>
              {lang === "hi"
                ? "वापसी खाली सीटें (डेली कैब्स)"
                : "Check Returning Daily Cabs"}
            </span>
          </Link>
        </div>
      </PageBanner>

      <main className="guide-detail-main">
        <div className="container">
          <div className="guide-breadcrumb-bar">
            <Link href="/blog" className="guide-back-link">
              <ArrowLeft size={15} />
              <span>
                {lang === "hi"
                  ? "सभी शहर टैक्सी गाइड पर वापस जाएं"
                  : "Back to All City Taxi Guides"}
              </span>
            </Link>

            <div className="guide-meta-pills">
              <span className="guide-meta-pill">
                <ShieldCheck size={14} />
                <span>
                  {lang === "hi"
                    ? "पीली कमर्शियल नंबर प्लेट"
                    : "Verified Yellow Plate"}
                </span>
              </span>
              <span className="guide-meta-pill">
                <Clock size={14} />
                <span>{guide.readTime[lang]}</span>
              </span>
              <Link href="/travel-help" className="guide-meta-pill">
                <LifeBuoy size={14} />
                <span>
                  {lang === "hi"
                    ? "हाईवे हेल्पलाइन (112/108/1077)"
                    : "Road Helpline (112/108/1077)"}
                </span>
              </Link>
            </div>
          </div>

          <div className="guide-content-layout">
            <article className="guide-article-card">
              <div className="guide-highlights-box">
                <h2 className="guide-highlights-title">
                  <ShieldCheck size={19} />
                  <span>
                    {lang === "hi"
                      ? `${guide.city.hi} लोकल टैक्सी बुकिंग की मुख्य विशेषताएं`
                      : `Key Highlights — Booking a Local Taxi in ${guide.city.en}`}
                  </span>
                </h2>
                <ul className="guide-highlights-list">
                  {guide.quickHighlights[lang].map((hl) => (
                    <li key={hl}>
                      <CheckCircle2 size={17} />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {guide.sections.map((sec) => (
                <section key={sec.heading.en} className="guide-section-block">
                  <h2>{sec.heading[lang]}</h2>
                  <p>{sec.body[lang]}</p>
                </section>
              ))}

              <div className="guide-routes-box">
                <h3>
                  <Navigation size={18} />
                  <span>
                    {lang === "hi"
                      ? `${guide.city.hi} से प्रमुख लोकल एवं बाहरी टैक्सी रूट`
                      : `Popular Local & Outstation Taxi Routes From ${guide.city.en}`}
                  </span>
                </h3>
                <ul className="guide-routes-grid">
                  {guide.popularRoutes[lang].map((route) => (
                    <li key={route}>{route}</li>
                  ))}
                </ul>
              </div>

              <div className="guide-inline-cta-banner">
                <div className="guide-inline-cta-copy">
                  <h3>
                    {lang === "hi"
                      ? `${guide.city.hi} में अभी टैक्सी चाहिए?`
                      : `Need a Trusted Taxi in ${guide.city.en} Right Now?`}
                  </h3>
                  <p>
                    {lang === "hi"
                      ? "0% कमीशन • सीधे गाड़ी मालिक को कॉल या व्हाट्सएप करें।"
                      : "0% commission • Call or WhatsApp verified local cab owners directly."}
                  </p>
                </div>

                <Link href={driversSearchUrl} className="guide-inline-cta-btn">
                  <span>
                    {guide.driverBtnLabel?.[lang] ??
                      (lang === "hi"
                        ? `${guide.searchCity} ड्राइवर खोजें`
                        : `Browse ${guide.searchCity} Drivers`)}
                  </span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>

            <aside className="guide-sidebar">
              <div className="guide-sidebar-card">
                <span className="guide-plate-pill">IND • HP COMMERCIAL</span>
                <h3>
                  {lang === "hi"
                    ? `${guide.city.hi} के सत्यापित ड्राइवर`
                    : `Verified ${guide.city.en} Cab Drivers`}
                </h3>
                <p>
                  {lang === "hi"
                    ? `${guide.city.hi} और आसपास के क्षेत्रों में सेवा देने वाले असली पीली नंबर प्लेट टैक्सी ड्राइवरों की प्रोफ़ाइल, गाड़ी की फ़ोटो और सीधा नंबर देखें।`
                    : `View real driver photos, yellow commercial number plates, seating capacity, and direct phone/WhatsApp contacts in ${guide.city.en}.`}
                </p>
                <Link
                  href={driversSearchUrl}
                  className="guide-sidebar-btn-yellow"
                >
                  <Car size={16} />
                  <span>
                    {guide.driverBtnLabel?.[lang] ??
                      (lang === "hi"
                        ? `${guide.city.hi} ड्राइवर सूची खोलें`
                        : `See ${guide.city.en} Drivers`)}
                  </span>
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="guide-sidebar-card guide-sidebar-card-dark">
                <h3>
                  {lang === "hi"
                    ? "डेली कैब्स (वापसी खाली सीटें)"
                    : "Daily Cabs (Empty Return Trips)"}
                </h3>
                <p>
                  {lang === "hi"
                    ? "दिल्ली, चंडीगढ़, मनाली या शिमला से खाली लौट रही टैक्सियों में उपलब्ध सीटें देखें और ड्राइवर से सीधे बात करके सफ़र तय करें।"
                    : "Travelling one-way? Check scheduled empty-return cabs posted by verified Himachal drivers along your route."}
                </p>
                <Link href="/daily-cabs" className="guide-sidebar-btn-yellow">
                  <Sparkles size={15} />
                  <span>
                    {lang === "hi" ? "डेली कैब्स देखें" : "Open Daily Cabs"}
                  </span>
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="guide-sidebar-card">
                <h3>
                  {lang === "hi"
                    ? `${guide.city.hi} के टैक्सी ड्राइवर भाई हैं?`
                    : `Are You a ${guide.city.en} Taxi Driver?`}
                </h3>
                <p>
                  {lang === "hi"
                    ? "सीमित समय के लॉन्च ऑफ़र के तहत अभी अपनी पीली नंबर प्लेट टैक्सी जोड़ना नि:शुल्क है। 2 मिनट में प्रोफ़ाइल बनाएं और सीधी सवारी के कॉल पाएं।"
                    : "Currently free to join under our introductory launch offer. List your yellow-plate taxi in 2 minutes and get direct passenger calls."}
                </p>
                <Link href="/signup" className="guide-sidebar-btn-navy">
                  <UserPlus size={15} />
                  <span>
                    {lang === "hi"
                      ? "+ अपनी टैक्सी जोड़ें (लॉन्च ऑफ़र)"
                      : "+ Add Your Taxi (Launch Offer)"}
                  </span>
                </Link>
              </div>
            </aside>
          </div>

          <section className="guide-related-section">
            <div className="guide-related-header">
              <h2>
                {lang === "hi"
                  ? "हिमाचल की अन्य प्रमुख टैक्सी गाइड"
                  : "More Himachal Taxi & Destination Guides"}
              </h2>
              <Link href="/blog" className="guide-related-all-link">
                <span>
                  {lang === "hi"
                    ? `सभी ${CITY_TAXI_GUIDES.length} गाइड देखें`
                    : `View All ${CITY_TAXI_GUIDES.length} Guides`}
                </span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="guide-related-grid">
              {relatedGuides.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/blog/${rel.slug}`}
                  className="guide-related-card"
                >
                  <span className="guide-related-district">
                    {rel.district[lang]}
                  </span>
                  <strong>
                    {rel.cardTitle?.[lang] ??
                      (lang === "hi"
                        ? `${rel.city.hi} में टैक्सी`
                        : `Taxi in ${rel.city.en}`)}
                  </strong>
                  <span className="guide-related-cta">
                    <span>
                      {lang === "hi" ? "गाइड पढ़ें" : "Read City Guide"}
                    </span>
                    <ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
