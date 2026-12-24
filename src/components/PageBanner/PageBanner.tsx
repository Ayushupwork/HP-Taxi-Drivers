"use client";

import React, { useId } from "react";
import "./PageBanner.css";

interface PageBannerProps {
  badge?: string;
  badgeIcon?: React.ReactNode;
  title?: string;
  subtitle?: string;
  align?: "center" | "left";
  children?: React.ReactNode;
}

export default function PageBanner({
  badge,
  badgeIcon,
  title,
  subtitle,
  align = "center",
  children,
}: PageBannerProps) {
  const beamId = useId();

  return (
    <section
      className={`pahadi-page-banner ${
        align === "left" ? "pahadi-banner-left" : "pahadi-banner-center"
      }`}
    >
      <div className="pahadi-sun-halo" aria-hidden="true" />

      <div className="container pahadi-banner-content">
        {(badge || title || subtitle) && (
          <div className="pahadi-banner-heading-group">
            {badge && (
              <span className="pahadi-banner-badge">
                {badgeIcon ?? <span className="pahadi-badge-dot" />}
                <span>{badge}</span>
              </span>
            )}
            {title && <h1 className="pahadi-banner-title">{title}</h1>}
            {subtitle && <p className="pahadi-banner-subtitle">{subtitle}</p>}
          </div>
        )}

        {children}
      </div>

      {/* Layered Snow-Capped Dhauladhar Mountains & Driving Taxi Road */}
      <div className="pahadi-mountain-stage" aria-hidden="true">
        {/* Layer 1: Distant Misty Ridges */}
        <svg
          className="pahadi-mtn-layer pahadi-mtn-far"
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
        >
          <path
            d="M0,165 L140,85 L270,138 L430,48 L590,132 L760,38 L930,128 L1110,46 L1280,126 L1395,72 L1440,104 L1440,200 L0,200 Z"
            fill="rgba(15, 23, 42, 0.14)"
          />
        </svg>

        {/* Layer 2: Snow-Capped Dhauladhar Peaks */}
        <svg
          className="pahadi-mtn-layer pahadi-mtn-mid"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
        >
          <path
            d="M0,188 L155,88 L290,156 L475,40 L665,152 L855,28 L1055,150 L1235,52 L1440,168 L1440,220 L0,220 Z"
            fill="#1E293B"
          />
          {/* Shaded 3D Right Facets */}
          <path d="M155,88 L290,156 L195,220 L155,220 Z" fill="#0F172A" />
          <path d="M475,40 L665,152 L525,220 L475,220 Z" fill="#0F172A" />
          <path d="M855,28 L1055,150 L905,220 L855,220 Z" fill="#0F172A" />
          <path d="M1235,52 L1440,168 L1275,220 L1235,220 Z" fill="#0F172A" />

          {/* Crisp Snow Caps */}
          <path
            d="M155,88 L116,115 L136,112 L148,122 L155,113 L168,124 L180,114 L196,117 Z"
            fill="#FFFFFF"
          />
          <path
            d="M155,88 L155,113 L168,124 L180,114 L196,117 Z"
            fill="#CBD5E1"
          />

          <path
            d="M475,40 L414,80 L439,76 L457,91 L475,78 L496,94 L515,80 L540,84 Z"
            fill="#FFFFFF"
          />
          <path
            d="M475,40 L475,78 L496,94 L515,80 L540,84 Z"
            fill="#CBD5E1"
          />

          <path
            d="M855,28 L784,74 L813,69 L834,88 L855,72 L879,90 L902,74 L931,79 Z"
            fill="#FFFFFF"
          />
          <path
            d="M855,28 L855,72 L879,90 L902,74 L931,79 Z"
            fill="#CBD5E1"
          />

          <path
            d="M1235,52 L1178,88 L1203,84 L1219,98 L1235,85 L1254,99 L1272,87 L1296,91 Z"
            fill="#FFFFFF"
          />
          <path
            d="M1235,52 L1235,85 L1254,99 L1272,87 L1296,91 Z"
            fill="#CBD5E1"
          />
        </svg>

        {/* Layer 3: Pine Foothills */}
        <svg
          className="pahadi-mtn-layer pahadi-mtn-near"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,84 C220,46 390,98 630,64 C870,32 1115,96 1440,56 L1440,120 L0,120 Z"
            fill="#0F172A"
          />
        </svg>

        {/* Mountain Road Strip + Smoothly Driving Yellow Taxi */}
        <div className="pahadi-banner-highway">
          <div className="pahadi-highway-edge-top" />
          <div className="pahadi-highway-dashes" />
          <div className="pahadi-taxi-track">
            <div className="pahadi-taxi-mover">
              <div className="pahadi-taxi-bounce">
                <svg
                  width="80"
                  height="35"
                  viewBox="0 0 116 50"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="pahadi-taxi-svg"
                >
                  <path
                    d="M105 29L116 24V38L105 34V29Z"
                    fill={`url(#${beamId})`}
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
                      id={beamId}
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
          <div className="pahadi-highway-edge-bottom" />
        </div>
      </div>
    </section>
  );
}
