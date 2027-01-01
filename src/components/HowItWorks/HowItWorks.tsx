"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  MapPin,
  Navigation,
  PhoneCall,
  Search,
} from "lucide-react";
import SectionRoadTaxi from "@/components/SectionRoadTaxi/SectionRoadTaxi";
import { useLanguage } from "@/context/LanguageContext";
import "./HowItWorks.css";

export default function HowItWorks() {
  const { t } = useLanguage();
  const [visibleRows, setVisibleRows] = useState<boolean[]>([
    false,
    false,
    false,
  ]);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    rowRefs.current.forEach((el, idx) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setVisibleRows((prev) => {
                if (prev[idx]) return prev;
                const next = [...prev];
                next[idx] = true;
                return next;
              });
            }
          });
        },
        {
          threshold: 0.2,
          rootMargin: "0px 0px -50px 0px",
        }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  return (
    <section id="how-it-works" className="how-section">
      <div className="container">
        <div className="section-head-center">
          <span className="eyebrow-tag">
            <Navigation size={14} />
            <span>{t.howItWorks.eyebrow}</span>
          </span>
          <h2 className="section-h2">{t.howItWorks.title}</h2>
          <p className="section-sub">{t.howItWorks.desc}</p>
        </div>

        <div className="how-rows-stack">
          {t.howItWorks.steps.map((step, idx) => {
            const isFlipped = idx === 1;
            const isVisible = visibleRows[idx];

            return (
              <div key={step.num} className="how-row-block">
                <div
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  className={`how-story-row ${
                    isFlipped ? "is-flipped" : ""
                  } ${isVisible ? "is-revealed" : ""}`}
                >
                  {/* VISUAL SIDE */}
                  <div className="how-visual-col">
                    <div className="how-visual-card">
                      <div className="how-visual-window-dots">
                        <span />
                        <span />
                        <span />
                      </div>

                      {idx === 0 && (
                        <div className="how-scene-search">
                          <p className="scene-label">
                            {t.howItWorks.visual1Label}
                          </p>
                          <div className="scene-search-input-mock">
                            <Search size={18} className="scene-search-icon" />
                            <span className="scene-typed-city">
                              {t.howItWorks.visual1Input}
                            </span>
                            <span className="scene-caret" />
                          </div>
                          <div className="scene-district-radar">
                            <div className="scene-radar-pin active">
                              <MapPin size={15} />
                              <span>{t.howItWorks.visual1Tag1}</span>
                            </div>
                            <div className="scene-radar-pin">
                              <MapPin size={15} />
                              <span>{t.howItWorks.visual1Tag2}</span>
                            </div>
                            <div className="scene-radar-pin">
                              <MapPin size={15} />
                              <span>{t.howItWorks.visual1Tag3}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {idx === 1 && (
                        <div className="how-scene-choose">
                          <p className="scene-label">
                            {t.howItWorks.visual2Header}
                          </p>

                          <div className="scene-driver-option selected">
                            <div className="scene-driver-avatar">
                              <Car size={18} />
                            </div>
                            <div className="scene-driver-text">
                              <strong>{t.howItWorks.visual2Driver2}</strong>
                              <span>{t.howItWorks.visual2Car2}</span>
                            </div>
                            <div className="scene-driver-right">
                              <span className="scene-match-tag">
                                {t.howItWorks.visual2Selected}
                              </span>
                            </div>
                          </div>

                          <div className="scene-driver-option secondary">
                            <div className="scene-driver-avatar muted">
                              <Car size={17} />
                            </div>
                            <div className="scene-driver-text">
                              <strong>{t.howItWorks.visual2Driver1}</strong>
                              <span>{t.howItWorks.visual2Car1}</span>
                            </div>
                            <div className="scene-driver-right">
                              <span className="scene-match-tag">
                                {t.topDrivers.verifiedBadge}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {idx === 2 && (
                        <div className="how-scene-travel">
                          <div className="scene-call-banner">
                            <div className="scene-call-icon-ring">
                              <PhoneCall size={17} />
                            </div>
                            <div>
                              <strong>{t.howItWorks.visual3Status}</strong>
                              <span>{t.howItWorks.visual3ZeroFee}</span>
                            </div>
                          </div>

                          <div className="scene-highway-box">
                            <div className="scene-highway-endpoints">
                              <span>
                                <MapPin size={13} /> {t.howItWorks.visual3From}
                              </span>
                              <span>
                                <MapPin size={13} /> {t.howItWorks.visual3To}
                              </span>
                            </div>
                            <div className="scene-highway-road">
                              <div className="scene-highway-stripes" />
                              <div className="scene-highway-taxi">
                                <Car size={18} />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* TEXT STORYTELLING SIDE */}
                  <div className="how-content-col">
                    <div className="how-step-badge-row">
                      <span className="how-step-pill">
                        {t.howItWorks.stepPrefix} {step.num}
                      </span>
                      <span className="how-step-ghost-num">{step.num}</span>
                    </div>

                    <h3 className="how-step-title">{step.title}</h3>
                    <p className="how-step-desc">{step.desc}</p>

                    <ul className="how-step-points">
                      {step.points.map((pt) => (
                        <li key={pt}>
                          <CheckCircle2 size={18} />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    {idx === 2 && (
                      <div className="how-final-cta-wrap">
                        <Link href="/drivers" className="navy-pill-cta">
                          <span>{t.howItWorks.ctaBtn}</span>
                          <ArrowRight size={17} />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {idx < 2 && (
                  <div
                    className={`how-dotted-connector ${
                      isVisible ? "is-drawn" : ""
                    }`}
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 600 90"
                      fill="none"
                      className="how-connector-svg"
                    >
                      {idx === 0 ? (
                        <path
                          d="M 150 6 C 150 52, 450 38, 450 84"
                          stroke="#0f172a"
                          strokeWidth="2.5"
                          strokeDasharray="8 8"
                          strokeLinecap="round"
                        />
                      ) : (
                        <path
                          d="M 450 6 C 450 52, 150 38, 150 84"
                          stroke="#0f172a"
                          strokeWidth="2.5"
                          strokeDasharray="8 8"
                          strokeLinecap="round"
                        />
                      )}
                    </svg>
                    <span className="how-connector-node">
                      <Car size={15} />
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <SectionRoadTaxi onYellow />
    </section>
  );
}
