"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Car,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  MessageCircle,
  PhoneCall,
  Route,
  ShieldCheck,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import PageBanner from "@/components/PageBanner/PageBanner";
import type { TaxiRouteGuide } from "@/data/routeGuides";
import type { Driver } from "@/data/drivers";
import {
  formatCabDate,
  formatCabTime,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./RouteGuide.css";

interface RouteGuideClientProps {
  route: TaxiRouteGuide;
  matchingDrivers: Driver[];
  matchingCabs: SupabaseDailyCabRow[];
  relatedRoutes: TaxiRouteGuide[];
}

export default function RouteGuideClient({
  route,
  matchingDrivers,
  matchingCabs,
  relatedRoutes,
}: RouteGuideClientProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const vehicleOptions = [
    {
      label: isHi ? "हैचबैक (ऑल्टो / स्विफ्ट)" : "Hatchback (Alto / Swift)",
      seats: "4 Seater",
    },
    {
      label: isHi ? "सेडान (डिज़ायर / एटिओस)" : "Sedan (Dzire / Etios)",
      seats: "4 Seater",
    },
    {
      label: isHi ? "SUV / MUV (अर्टिगा)" : "SUV / MUV (Ertiga)",
      seats: "6–7 Seater",
    },
    {
      label: isHi ? "इनोवा क्रिस्टा" : "Innova Crysta",
      seats: "6–7 Seater",
    },
    {
      label: isHi ? "टेम्पो ट्रैवलर" : "Tempo Traveller",
      seats: "12–17 Seater",
    },
  ];

  const buildDriverWaHref = (driver: Driver) => {
    const cleanPhone = driver.whatsapp || driver.phone;
    const msg = isHi
      ? `नमस्ते ${driver.name.hi} जी, मुझे hptaxihub.com पर ${route.from} से ${route.to} के लिए आपकी ${driver.vehicle.hi} टैक्सी की जानकारी चाहिए। क्या आप उपलब्ध हैं?`
      : `Namaste ${driver.name.en} ji, I found your contact on hptaxihub.com for ${route.from} to ${route.to}. Is your ${driver.vehicle.en} available?`;
    return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="page-wrapper">
      <Navbar />

      <main className="rg-main">
        <PageBanner
          align="left"
          badge={
            isHi
              ? "सत्यापित पीली नंबर प्लेट टैक्सी रूट • 0% कमीशन"
              : "Verified Yellow-Plate Taxi Route • 0% Commission"
          }
          title={isHi ? route.hindiTitle : route.title}
          subtitle={
            isHi
              ? `${route.from} से ${route.to} (~${route.distanceKm} किमी • ${route.durationHrs}) — सीधे स्थानीय हिमाचल टैक्सी ड्राइवर को कॉल या WhatsApp करें।`
              : `${route.from} to ${route.to} (~${route.distanceKm} km • ${route.durationHrs}) — Call or WhatsApp verified Himachal Pradesh yellow-plate drivers directly.`
          }
        >
          <div className="rg-banner-pills">
            <span className="rg-stat-pill">
              <Route size={15} />
              <span>~{route.distanceKm} km</span>
            </span>
            <span className="rg-stat-pill">
              <Clock size={15} />
              <span>{route.durationHrs}</span>
            </span>
            <span className="rg-stat-pill">
              <ShieldCheck size={15} />
              <span>{isHi ? "0% कमीशन" : "0% Commission"}</span>
            </span>
          </div>
        </PageBanner>

        <div className="container rg-container">
          {/* 1. Route Overview & Direct Negotiation Notice */}
          <section className="rg-two-col">
            <div className="rg-card">
              <h2 className="rg-h2">
                {isHi
                  ? `${route.from} से ${route.to} रूट और उपलब्ध गाड़ियाँ`
                  : `${route.from} to ${route.to} Route & Cab Options`}
              </h2>

              <div className="rg-direct-fare-banner">
                <Info size={16} />
                <span>
                  Fare is discussed and settled directly with the driver /
                  किराया सीधे ड्राइवर से तय करें।
                </span>
              </div>

              <div className="rg-table-wrap">
                <table className="rg-fare-table">
                  <thead>
                    <tr>
                      <th>{isHi ? "गाड़ी का प्रकार" : "Vehicle Category"}</th>
                      <th>{isHi ? "सीटें" : "Capacity"}</th>
                      <th>{isHi ? "बुकिंग माध्यम" : "Booking Mode"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicleOptions.map((row) => (
                      <tr key={row.label}>
                        <td>
                          <strong>{row.label}</strong>
                        </td>
                        <td>{row.seats}</td>
                        <td className="rg-fare-cell">
                          {isHi
                            ? "सीधा कॉल / WhatsApp"
                            : "Direct Call / WhatsApp"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rg-card rg-highlights-card">
              <h2 className="rg-h2">
                {isHi ? "इस रूट की मुख्य बातें" : "Route Highlights"}
              </h2>
              <ul className="rg-highlights-list">
                {route.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={17} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="rg-quick-ctas">
                <Link
                  href={`/drivers?district=${encodeURIComponent(
                    route.relatedDistricts[0] || ""
                  )}`}
                  className="rg-btn-primary"
                >
                  <span>
                    {isHi
                      ? "सभी सत्यापित ड्राइवर देखें"
                      : "Browse All Verified Drivers"}
                  </span>
                  <ArrowRight size={15} />
                </Link>
                <Link href="/daily-cabs" className="rg-btn-secondary">
                  <CalendarClock size={15} />
                  <span>
                    {isHi
                      ? "लाइव रिटर्न डेली कैब्स देखें"
                      : "Check Live Return Cabs"}
                  </span>
                </Link>
              </div>
            </div>
          </section>

          {/* 2. Live Matching Empty-Return Daily Cabs Strip */}
          {matchingCabs.length > 0 && (
            <section className="rg-section">
              <div className="rg-section-head">
                <div>
                  <h2 className="rg-h2">
                    {isHi
                      ? "इस रूट पर लाइव रिटर्न डेली कैब्स"
                      : "Live Empty-Return Daily Cabs on This Corridor"}
                  </h2>
                  <p className="rg-sub">
                    {isHi
                      ? "खाली लौट रही टैक्सी में सीट के लिए सीधे ड्राइवर से बात करें।"
                      : "Contact a returning Himachal driver directly for open one-way seats."}
                  </p>
                </div>
                <Link href="/daily-cabs" className="rg-view-all">
                  <span>{isHi ? "सभी डेली कैब्स" : "View All Daily Cabs"}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="rg-cabs-grid">
                {matchingCabs.map((cab) => {
                  const total = Math.max(1, Number(cab.total_seats) || 4);
                  const booked = Math.max(0, Number(cab.booked_seats) || 0);
                  const openSeats = Math.max(1, total - booked);
                  const cleanWa = (cab.whatsapp || cab.phone || "")
                    .replace(/\D/g, "")
                    .slice(-10);
                  const cabDate = formatCabDate(cab.travel_date);
                  const cabTime = formatCabTime(cab.travel_time);
                  const cabWaMsg = isHi
                    ? `नमस्ते ${cab.driver_name} जी, मैंने hptaxihub.com पर आपकी ${cab.from_location} से ${cab.to_location} (${cabDate}, ${cabTime}) की डेली कैब देखी। क्या सीट उपलब्ध है?`
                    : `Namaste ${cab.driver_name} ji, I saw your ${cab.from_location} to ${cab.to_location} Daily Cab (${cabDate} at ${cabTime}) on hptaxihub.com. Are seats available?`;

                  return (
                    <article key={String(cab.id)} className="rg-cab-card">
                      <div className="rg-cab-route">
                        <strong>{cab.from_location}</strong>
                        <ArrowRight size={14} />
                        <strong>{cab.to_location}</strong>
                      </div>
                      <div className="rg-cab-meta">
                        <span>
                          <CalendarClock size={13} /> {cabDate} • {cabTime}
                        </span>
                        <span className="rg-seat-pill">
                          {openSeats} {isHi ? "सीट खाली" : "seats open"}
                        </span>
                      </div>
                      <p className="rg-cab-driver">
                        <Car size={13} /> {cab.driver_name} • {cab.vehicle_name}
                      </p>
                      <div className="rg-cab-actions">
                        <a
                          href={`tel:+91${cleanWa}`}
                          className="rg-action-call"
                        >
                          <PhoneCall size={14} />
                          <span>{isHi ? "कॉल करें" : "Call"}</span>
                        </a>
                        <a
                          href={`https://wa.me/91${cleanWa}?text=${encodeURIComponent(
                            cabWaMsg
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rg-action-wa"
                        >
                          <MessageCircle size={14} />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* 3. Matching Verified Yellow-Plate Drivers */}
          <section className="rg-section">
            <div className="rg-section-head">
              <div>
                <h2 className="rg-h2">
                  {isHi
                    ? `${route.from} → ${route.to} के सत्यापित पीली प्लेट ड्राइवर`
                    : `Verified Yellow-Plate Drivers for ${route.from} → ${route.to}`}
                </h2>
                <p className="rg-sub">
                  {isHi
                    ? "सीधे ड्राइवर को कॉल या WhatsApp करें — कोई एजेंट या अतिरिक्त शुल्क नहीं।"
                    : "Call or WhatsApp local operators directly — zero middleman commission."}
                </p>
              </div>
              <Link href="/drivers" className="rg-view-all">
                <span>{isHi ? "सभी ड्राइवर देखें" : "All Drivers"}</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="rg-drivers-grid">
              {matchingDrivers.map((driver) => (
                <article key={String(driver.id)} className="rg-driver-card">
                  <div className="rg-driver-top">
                    <img
                      src={driver.photo}
                      alt={`${driver.name[lang]} — ${driver.vehicle[lang]} taxi in ${driver.district[lang]}`}
                      width={60}
                      height={60}
                      loading="lazy"
                      decoding="async"
                      className="rg-driver-avatar"
                    />
                    <div className="rg-driver-info">
                      <h3>{driver.name[lang]}</h3>
                      <p>
                        <MapPin size={13} /> {driver.location[lang]},{" "}
                        {driver.district[lang]}
                      </p>
                    </div>
                  </div>
                  <div className="rg-driver-specs">
                    <span>
                      <Car size={13} /> {driver.vehicle[lang]}
                    </span>
                    <span>
                      <Users size={13} /> {driver.seats} Seater
                    </span>
                  </div>
                  <div className="rg-cab-actions">
                    <a
                      href={`tel:${driver.phone}`}
                      className="rg-action-call"
                    >
                      <PhoneCall size={14} />
                      <span>{isHi ? "कॉल करें" : "Call"}</span>
                    </a>
                    <a
                      href={buildDriverWaHref(driver)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rg-action-wa"
                    >
                      <MessageCircle size={14} />
                      <span>WhatsApp</span>
                    </a>
                    <Link
                      href={`/drivers/${driver.id}`}
                      className="rg-action-profile"
                    >
                      <span>{isHi ? "प्रोफ़ाइल" : "Profile"}</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 4. Route FAQs */}
          <section className="rg-section rg-card">
            <h2 className="rg-h2">
              {isHi
                ? `${route.from} से ${route.to} टैक्सी FAQ`
                : `${route.from} to ${route.to} Taxi FAQs`}
            </h2>
            <div className="rg-faq-list">
              {route.faqs.map((faq) => (
                <div key={faq.q} className="rg-faq-item">
                  <h3>{faq.q}</h3>
                  <p>{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Related Popular Routes */}
          {relatedRoutes.length > 0 && (
            <section className="rg-section">
              <h2 className="rg-h2">
                {isHi
                  ? "अन्य लोकप्रिय हिमाचल टैक्सी रूट"
                  : "Related Himachal Taxi Routes"}
              </h2>
              <div className="rg-related-grid">
                {relatedRoutes.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/routes/${rel.slug}`}
                    className="rg-related-pill"
                  >
                    <span>{isHi ? rel.hindiTitle : rel.title}</span>
                    <ArrowRight size={14} />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
