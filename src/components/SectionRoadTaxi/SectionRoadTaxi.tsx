"use client";

import { useEffect, useId, useRef } from "react";
import "./SectionRoadTaxi.css";

interface SectionRoadTaxiProps {
  reverse?: boolean;
  onYellow?: boolean;
}

export default function SectionRoadTaxi({
  reverse = false,
  onYellow = false,
}: SectionRoadTaxiProps) {
  const beamGradId = useId();
  const stripRef = useRef<HTMLDivElement | null>(null);
  const taxiRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const updatePosition = () => {
      const stripEl = stripRef.current;
      const taxiEl = taxiRef.current;
      if (!stripEl || !taxiEl) return;

      const sectionEl = stripEl.closest("section") ?? stripEl;
      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const totalSpan = vh + rect.height;
      const raw = totalSpan > 0 ? (vh - rect.top) / totalSpan : 0;
      const prog = Math.min(1, Math.max(0, raw));

      const xPct = reverse ? 86 - prog * 80 : 4 + prog * 82;
      taxiEl.style.left = `${xPct.toFixed(2)}%`;
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updatePosition);
    };

    updatePosition();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [reverse]);

  return (
    <div
      ref={stripRef}
      className={`section-road-strip ${onYellow ? "section-road-on-yellow" : ""}`}
      aria-hidden="true"
    >
      <div className="section-road-asphalt">
        <div className="section-road-dashes" />
        <div className="section-scroll-taxi" ref={taxiRef}>
          <svg
            width="86"
            height="38"
            viewBox="0 0 116 50"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={
              reverse ? "section-road-taxi-svg is-flipped" : "section-road-taxi-svg"
            }
          >
            <path
              d="M105 29L116 24V38L105 34V29Z"
              fill={`url(#${beamGradId})`}
              opacity="0.85"
            />
            <rect x="45" y="4" width="20" height="7" rx="2.5" fill="#0F172A" />
            <rect x="48.5" y="6.2" width="3.5" height="2.6" rx="0.6" fill="#FACC15" />
            <rect x="53.5" y="6.2" width="3.5" height="2.6" rx="0.6" fill="#FFFFFF" />
            <rect x="58.5" y="6.2" width="3.5" height="2.6" rx="0.6" fill="#FACC15" />

            <path
              d="M10 34L17 21C20 15 26 11 36 11H69C79 11 86 15 92 22L103 26C107 27.5 109 30 109 34V39C109 40.5 107.8 41.5 106 41.5H11C9.2 41.5 8 40.2 8 38.5V36C8 34.8 8.8 34.2 10 34Z"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="2"
            />

            <path d="M25 22L31 15H52V23H23.5L25 22Z" fill="#0F172A" />
            <path
              d="M56 15H70C76 15 81 17.5 85.5 22L86.5 23H56V15Z"
              fill="#0F172A"
            />

            <rect x="34" y="28" width="5" height="3.5" fill="#0F172A" />
            <rect x="39" y="31.5" width="5" height="3.5" fill="#0F172A" />
            <rect x="44" y="28" width="5" height="3.5" fill="#0F172A" />
            <rect x="49" y="31.5" width="5" height="3.5" fill="#0F172A" />
            <rect x="54" y="28" width="5" height="3.5" fill="#0F172A" />
            <rect x="59" y="31.5" width="5" height="3.5" fill="#0F172A" />

            <rect x="103" y="29" width="5" height="4" rx="1.5" fill="#FFFFFF" />
            <rect x="8.5" y="28.5" width="3.5" height="5" rx="1.2" fill="#EF4444" />

            <circle cx="28" cy="41" r="8" fill="#0F172A" />
            <circle cx="28" cy="41" r="3.6" fill="#F8FAFC" />
            <circle cx="86" cy="41" r="8" fill="#0F172A" />
            <circle cx="86" cy="41" r="3.6" fill="#F8FAFC" />

            <defs>
              <linearGradient
                id={beamGradId}
                x1="105"
                y1="31"
                x2="116"
                y2="31"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#FEF08A" />
                <stop offset="1" stopColor="#FEF08A" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );
}
