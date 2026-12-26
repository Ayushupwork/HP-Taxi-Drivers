"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  Car,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Navigation,
  Repeat,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import ScrollTaxi from "@/components/ScrollTaxi/ScrollTaxi";
import PageBanner from "@/components/PageBanner/PageBanner";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import {
  HP_FARE_HUBS,
  POPULAR_PRESET_ROUTES,
  computeHimachalFareEstimate,
  type TripCategory,
  type VehicleCategory,
} from "@/data/hpFareRoutes";
import { useLanguage } from "@/context/LanguageContext";
import "./FareCalculator.css";

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function FareCalculatorClient() {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [fromId, setFromId] = useState<string>("shimla");
  const [toId, setToId] = useState<string>("chandigarh");
  const [vehicle, setVehicle] = useState<VehicleCategory>("sedan");
  const [tripType, setTripType] = useState<TripCategory>("one_way");

  const handleSwapLocations = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const handleOriginChange = (nextFrom: string) => {
    if (nextFrom === toId) {
      setToId(fromId);
    }
    setFromId(nextFrom);
  };

  const handleDestinationChange = (nextTo: string) => {
    if (nextTo === fromId) {
      setFromId(toId);
    }
    setToId(nextTo);
  };

  const estimate = useMemo(
    () => computeHimachalFareEstimate(fromId, toId, vehicle, tripType),
    [fromId, toId, vehicle, tripType]
  );

  const originHub =
    HP_FARE_HUBS.find((h) => h.id === fromId) || HP_FARE_HUBS[0];
  const originDriverLink = `/drivers?search=${encodeURIComponent(
    estimate ? estimate.driverSearchQuery : originHub.driverSearchTerm
  )}`;

  return (
    <div className="fc-page-wrap">
      <ScrollTaxi />
      <Navbar />

      <PageBanner
        badge={
          isHi
            ? "हिमाचल पहाड़ी टैक्सी किराया अनुमानक"
            : "Himachal Hill-Taxi Rate Guide"
        }
        badgeIcon={<Calculator size={14} />}
        title={
          isHi
            ? "अनुमानित टैक्सी किराया कैलकुलेटर"
            : "Himachal Taxi Fare Estimator"
        }
        subtitle={
          isHi
            ? "शिमला, मनाली, मंडी, धर्मशाला, सरकाघाट, चंडीगढ़ एयरपोर्ट, पीजीआई, एम्स बिलासपुर और दिल्ली रूट का अनुमानित पहाड़ी टैक्सी किराया देखें — 0% कमीशन, ड्राइवर से सीधी बात।"
            : "Check realistic Himachal commercial hill-taxi fare ranges across major towns, airports, and hospitals. 0% commission — connect and finalize directly with verified local drivers."
        }
      />

      <main className="fc-main-section">
        <div className="container">
          {/* Quick Popular Corridor Pills */}
          <div className="fc-presets-bar">
            <span className="fc-presets-label">
              <Sparkles size={14} />
              <span>{isHi ? "लोकप्रिय रूट:" : "Popular Routes:"}</span>
            </span>
            <div className="fc-presets-list">
              {POPULAR_PRESET_ROUTES.map((preset) => {
                const isActive =
                  preset.fromId === fromId && preset.toId === toId;
                return (
                  <button
                    key={`${preset.fromId}-${preset.toId}`}
                    type="button"
                    onClick={() => {
                      setFromId(preset.fromId);
                      setToId(preset.toId);
                    }}
                    className={`fc-preset-chip ${isActive ? "is-active" : ""}`}
                  >
                    <span>{isHi ? preset.labelHi : preset.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main 2-Column Estimator Grid */}
          <div className="fc-grid">
            {/* Left Column: Controls Card */}
            <section
              className="fc-controls-card"
              aria-label={
                isHi ? "किराया कैलकुलेटर विकल्प" : "Fare estimator controls"
              }
            >
              <div className="fc-card-head">
                <span className="fc-step-badge">
                  {isHi ? "1. अपनी यात्रा चुनें" : "1. Configure Your Trip"}
                </span>
                <h2>
                  {isHi
                    ? "पिकअप, मंज़िल और गाड़ी चुनें"
                    : "Select Route & Vehicle Type"}
                </h2>
              </div>

              {/* Origin & Destination Selectors */}
              <div className="fc-route-selectors">
                <div className="fc-field">
                  <label htmlFor="fc-origin-select">
                    <MapPin size={15} />
                    <span>
                      {isHi ? "कहाँ से (पिकअप शहर)" : "Origin (Pickup City)"}
                    </span>
                  </label>
                  <select
                    id="fc-origin-select"
                    value={fromId}
                    onChange={(e) => handleOriginChange(e.target.value)}
                  >
                    {HP_FARE_HUBS.map((hub) => (
                      <option key={hub.id} value={hub.id}>
                        {isHi ? hub.nameHi : hub.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="fc-swap-wrap">
                  <button
                    type="button"
                    onClick={handleSwapLocations}
                    className="fc-swap-btn"
                    title={
                      isHi ? "पिकअप और मंज़िल बदलें" : "Swap Origin & Destination"
                    }
                    aria-label={
                      isHi ? "पिकअप और मंज़िल बदलें" : "Swap Origin & Destination"
                    }
                  >
                    <ArrowLeftRight size={16} />
                  </button>
                </div>

                <div className="fc-field">
                  <label htmlFor="fc-dest-select">
                    <Navigation size={15} />
                    <span>
                      {isHi
                        ? "कहाँ तक (मंज़िल / एयरपोर्ट / अस्पताल)"
                        : "Destination (Drop City / Airport / Hospital)"}
                    </span>
                  </label>
                  <select
                    id="fc-dest-select"
                    value={toId}
                    onChange={(e) => handleDestinationChange(e.target.value)}
                  >
                    {HP_FARE_HUBS.map((hub) => (
                      <option key={hub.id} value={hub.id}>
                        {isHi ? hub.nameHi : hub.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Vehicle Type Selector */}
              <div className="fc-toggle-group">
                <span className="fc-group-label">
                  <Car size={15} />
                  <span>{isHi ? "गाड़ी का प्रकार चुनें" : "Vehicle Type"}</span>
                </span>
                <div className="fc-vehicle-cards">
                  <button
                    type="button"
                    onClick={() => setVehicle("sedan")}
                    className={`fc-option-card ${
                      vehicle === "sedan" ? "is-selected" : ""
                    }`}
                  >
                    <div className="fc-option-top">
                      <strong>
                        {isHi ? "हैचबैक / सेडान" : "Hatchback / Sedan"}
                      </strong>
                      <span className="fc-seat-pill">
                        <Users size={12} />
                        <span>{isHi ? "4 सीटर" : "4 Seater"}</span>
                      </span>
                    </div>
                    <p>
                      {isHi
                        ? "ऑल्टो, वैगनआर, स्विफ्ट डिज़ायर, ऑरा, इटियोस"
                        : "Alto, WagonR, Swift Dzire, Aura, Etios"}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVehicle("suv")}
                    className={`fc-option-card ${
                      vehicle === "suv" ? "is-selected" : ""
                    }`}
                  >
                    <div className="fc-option-top">
                      <strong>
                        {isHi
                          ? "6–7 सीटर अर्टिगा / इनोवा"
                          : "6–7 Seater Ertiga / Innova"}
                      </strong>
                      <span className="fc-seat-pill">
                        <Users size={12} />
                        <span>{isHi ? "6–7 सीटर" : "6–7 Seater"}</span>
                      </span>
                    </div>
                    <p>
                      {isHi
                        ? "मारुति अर्टिगा, इनोवा क्रिस्टा, किआ कैरेंस, तवेरा"
                        : "Maruti Ertiga, Innova Crysta, Kia Carens, SUV"}
                    </p>
                  </button>
                </div>
              </div>

              {/* Trip Type Selector */}
              <div className="fc-toggle-group">
                <span className="fc-group-label">
                  <Repeat size={15} />
                  <span>{isHi ? "यात्रा का प्रकार" : "Trip Type"}</span>
                </span>
                <div className="fc-trip-pills">
                  <button
                    type="button"
                    onClick={() => setTripType("one_way")}
                    className={`fc-trip-pill ${
                      tripType === "one_way" ? "is-selected" : ""
                    }`}
                  >
                    <strong>{isHi ? "वन-वे ड्रॉप" : "One-Way Drop"}</strong>
                    <span>
                      {isHi
                        ? "एक तरफ़ छोड़ने का किराया"
                        : "Single drop to destination"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTripType("round_trip")}
                    className={`fc-trip-pill ${
                      tripType === "round_trip" ? "is-selected" : ""
                    }`}
                  >
                    <strong>
                      {isHi ? "राउंड-ट्रिप (आना-जाना)" : "Round-Trip (Return)"}
                    </strong>
                    <span>
                      {isHi
                        ? "उसी दिन या अगले दिन वापसी"
                        : "Same / next-day return journey"}
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* Right Column: Live Estimate Result Card */}
            <section
              className="fc-result-card"
              aria-live="polite"
              aria-label={
                isHi ? "अनुमानित किराया परिणाम" : "Estimated fare result"
              }
            >
              {estimate ? (
                <>
                  <div className="fc-result-topbar">
                    <span className="fc-zero-comm-pill">
                      <ShieldCheck size={14} />
                      <span>
                        {isHi
                          ? "0% कमीशन • पीली प्लेट पहाड़ी रेट"
                          : "0% Commission • HP Yellow-Plate Rate"}
                      </span>
                    </span>
                    <span className="fc-trip-mode-tag">
                      {tripType === "round_trip"
                        ? isHi
                          ? "आना-जाना (Round-Trip)"
                          : "Round-Trip"
                        : isHi
                        ? "वन-वे (One-Way)"
                        : "One-Way"}
                    </span>
                  </div>

                  {/* Route Title */}
                  <div className="fc-result-route">
                    <div className="fc-result-cities">
                      <span>
                        {isHi
                          ? estimate.fromHub.nameHi
                          : estimate.fromHub.nameEn}
                      </span>
                      <ArrowRight size={18} className="fc-route-arrow" />
                      <span>
                        {isHi ? estimate.toHub.nameHi : estimate.toHub.nameEn}
                      </span>
                    </div>
                    <p className="fc-result-via">
                      {isHi ? estimate.viaHi : estimate.viaEn}
                    </p>
                  </div>

                  {/* Big Fare Display Box */}
                  <div className="fc-price-highlight-box">
                    <span className="fc-price-eyebrow">
                      {isHi
                        ? "अनुमानित पहाड़ी टैक्सी किराया सीमा"
                        : "Approximate HP Commercial Hill-Rate Range"}
                    </span>
                    <div className="fc-price-value">
                      {formatInr(estimate.minFare)} –{" "}
                      {formatInr(estimate.maxFare)}
                    </div>
                    <span className="fc-price-vehicle-sub">
                      {vehicle === "suv"
                        ? isHi
                          ? "6–7 सीटर अर्टिगा / इनोवा (ईंधन व ड्राइवर भत्ता सहित)"
                          : "6–7 Seater Ertiga / Innova (Fuel & Hill Driver Included)"
                        : isHi
                        ? "4 सीटर हैचबैक / सेडान (ईंधन व ड्राइवर भत्ता सहित)"
                        : "4-Seater Hatchback / Sedan (Fuel & Hill Driver Included)"}
                    </span>
                  </div>

                  {/* Distance & Duration Stats */}
                  <div className="fc-stats-row">
                    <div className="fc-stat-box">
                      <Navigation size={16} />
                      <div>
                        <span>
                          {isHi ? "अनुमानित दूरी" : "Approx. Distance"}
                        </span>
                        <strong>
                          ~{estimate.distanceKm}{" "}
                          {isHi
                            ? tripType === "round_trip"
                              ? "किमी (कुल)"
                              : "किमी"
                            : tripType === "round_trip"
                            ? "km (total)"
                            : "km"}
                        </strong>
                      </div>
                    </div>

                    <div className="fc-stat-box">
                      <Clock size={16} />
                      <div>
                        <span>
                          {isHi
                            ? "एक तरफ़ का समय"
                            : "One-Way Travel Time"}
                        </span>
                        <strong>
                          {isHi ? estimate.durationHi : estimate.durationEn}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Empty-Return Daily Cab Savings Callout + Disclaimer */}
                  <div className="fc-disclaimer-box">
                    <div className="fc-disclaimer-icon">
                      <Info size={18} />
                    </div>
                    <div className="fc-disclaimer-content">
                      <p className="fc-disclaimer-main">
                        {isHi
                          ? "केवल अनुमानित किराया — 0% कमीशन, अंतिम किराया सीधे ड्राइवर से बात करके तय करें। खाली वापसी वाली 'डेली कैब्स' (Empty-Return Daily Cabs) इससे 30–40% तक सस्ती मिल सकती हैं!"
                          : "Approximate estimate only — 0% commission, finalize directly with driver. Empty-return Daily Cabs can be 30–40% cheaper!"}
                      </p>
                      {tripType === "one_way" && (
                        <span className="fc-daily-cab-saving-pill">
                          <Sparkles size={13} />
                          <span>
                            {isHi
                              ? `डेली कैब खाली वापसी अनुमान: ~${formatInr(
                                  estimate.dailyCabApproxMin
                                )} – ${formatInr(estimate.dailyCabApproxMax)}`
                              : `Empty-Return Daily Cab Range: ~${formatInr(
                                  estimate.dailyCabApproxMin
                                )} – ${formatInr(estimate.dailyCabApproxMax)}`}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Direct Action CTAs */}
                  <div className="fc-cta-actions">
                    <Link href={originDriverLink} className="fc-btn-primary">
                      <Car size={17} />
                      <span>
                        {isHi
                          ? `${
                              estimate.fromHub.isHimachalHub
                                ? estimate.fromHub.nameHi.split(" ")[0]
                                : estimate.toHub.nameHi.split(" ")[0]
                            } के सत्यापित ड्राइवर देखें`
                          : `Find Verified ${estimate.driverSearchQuery} Drivers`}
                      </span>
                      <ArrowRight size={16} />
                    </Link>

                    <Link href="/daily-cabs" className="fc-btn-secondary">
                      <Sparkles size={16} />
                      <span>
                        {isHi
                          ? "डेली कैब्स चेक करें (30–40% बचत)"
                          : "Check Empty-Return Daily Cabs"}
                      </span>
                    </Link>
                  </div>
                </>
              ) : null}
            </section>
          </div>

          {/* Transparent Hill-Taxi Pricing Factors Strip */}
          <section className="fc-factors-card">
            <h3>
              {isHi
                ? "हिमाचल में पहाड़ी टैक्सी किराया किन बातों पर निर्भर करता है?"
                : "What Affects Hill-Taxi Fares in Himachal Pradesh?"}
            </h3>
            <div className="fc-factors-grid">
              <div className="fc-factor-item">
                <CheckCircle2 size={17} />
                <div>
                  <strong>
                    {isHi
                      ? "पहाड़ी चढ़ाई और खाली वापसी"
                      : "Steep Hill Climb & Empty Return"}
                  </strong>
                  <p>
                    {isHi
                      ? "मैदानी शहरों के मुकाबले पहाड़ी रास्तों पर ईंधन अधिक लगता है और वन-वे ड्रॉप में ड्राइवर को अक्सर खाली वापस लौटना पड़ता है।"
                      : "Mountain gradients consume more fuel than plains, and one-way airport/hospital drops usually include the driver's return fuel."}
                  </p>
                </div>
              </div>

              <div className="fc-factor-item">
                <CheckCircle2 size={17} />
                <div>
                  <strong>
                    {isHi
                      ? "टोल टैक्स, स्टेट टैक्स व पार्किंग"
                      : "Toll Plazas, State Entry & Parking"}
                  </strong>
                  <p>
                    {isHi
                      ? "फ़ोर-लेन टोल, एयरपोर्ट पार्किंग या बाहरी राज्य एंट्री टैक्स अलग हैं या किराये में शामिल — कॉल पर पहले ही स्पष्ट कर लें।"
                      : "Confirm directly with the driver on call whether NH-44/Four-Lane tolls, airport parking, and state taxes are included."}
                  </p>
                </div>
              </div>

              <div className="fc-factor-item">
                <CheckCircle2 size={17} />
                <div>
                  <strong>
                    {isHi
                      ? "बर्फ़बारी व पीक टूरिस्ट सीज़न"
                      : "Snow Season & Night Pickups"}
                  </strong>
                  <p>
                    {isHi
                      ? "अटल टनल/मनाली बर्फ़बारी, देर रात एयरपोर्ट पिकअप या गाँव के कच्चे लिंक रोड के अनुसार किराये में थोड़ा अंतर हो सकता है।"
                      : "Heavy snowfall zones (Atal Tunnel/Solang), late-night airport pickups, or interior village link roads can slightly adjust final rates."}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <SectionRoadTaxi />
      </main>

      <Footer />
    </div>
  );
}
