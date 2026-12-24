"use client";

import { useEffect, useRef } from "react";
import "./ScrollTaxi.css";

const STOP_POSITIONS = [0, 0.24, 0.5, 0.76, 1];

function TopDownMountainTaxiSvg({ uid }: { uid: string }) {
  return (
    <svg
      width="26"
      height="48"
      viewBox="0 0 30 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${uid}-chassis`}
          x1="4"
          y1="5"
          x2="26"
          y2="50"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FEF08A" />
          <stop offset="0.45" stopColor="#FACC15" />
          <stop offset="1" stopColor="#EAB308" />
        </linearGradient>
        <linearGradient
          id={`${uid}-beam`}
          x1="15"
          y1="47"
          x2="15"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FEF08A" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FACC15" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Warm Headlight Beams */}
      <path d="M6.5 47L4 55.5H12L10.5 47H6.5Z" fill={`url(#${uid}-beam)`} />
      <path d="M19.5 47L18 55.5H26L23.5 47H19.5Z" fill={`url(#${uid}-beam)`} />

      {/* Wheels */}
      <rect x="2.2" y="11" width="2.4" height="8" rx="1.2" fill="#0F172A" />
      <rect x="25.4" y="11" width="2.4" height="8" rx="1.2" fill="#0F172A" />
      <rect x="2.2" y="35" width="2.4" height="8" rx="1.2" fill="#0F172A" />
      <rect x="25.4" y="35" width="2.4" height="8" rx="1.2" fill="#0F172A" />

      {/* Sculpted Taxi Body */}
      <rect
        x="4.2"
        y="4.5"
        width="21.6"
        height="44"
        rx="8.5"
        fill={`url(#${uid}-chassis)`}
        stroke="#0F172A"
        strokeWidth="1.6"
      />

      {/* Side Mirrors */}
      <path d="M4.2 31.5L1.6 33V34.5L4.2 33.6V31.5Z" fill="#0F172A" />
      <path d="M25.8 31.5L28.4 33V34.5L25.8 33.6V31.5Z" fill="#0F172A" />

      {/* Glass Cabin */}
      <path
        d="M8 12.2C8 10.3 10.4 9.2 15 9.2C19.6 9.2 22 10.3 22 12.2L22.6 36.2C22.6 38 19.6 39.4 15 39.4C10.4 39.4 7.4 38 7.4 36.2L8 12.2Z"
        fill="#0F172A"
      />

      {/* Cabin Roof */}
      <rect x="9.2" y="16" width="11.6" height="14.5" rx="3" fill="#FEF9C3" />

      {/* Taxi Checkered Roof Sign */}
      <rect x="10.8" y="21" width="8.4" height="4.2" rx="1.5" fill="#0F172A" />
      <rect x="12" y="22.3" width="1.6" height="1.6" rx="0.4" fill="#FACC15" />
      <rect x="14.2" y="22.3" width="1.6" height="1.6" rx="0.4" fill="#FFFFFF" />
      <rect x="16.4" y="22.3" width="1.6" height="1.6" rx="0.4" fill="#FACC15" />

      {/* Taillights */}
      <rect x="7.4" y="5.1" width="4.4" height="1.7" rx="0.85" fill="#EF4444" />
      <rect x="18.2" y="5.1" width="4.4" height="1.7" rx="0.85" fill="#EF4444" />

      {/* LED Headlights */}
      <rect x="7" y="46.2" width="4.8" height="1.8" rx="0.9" fill="#FFFFFF" />
      <rect x="18.2" y="46.2" width="4.8" height="1.8" rx="0.9" fill="#FFFFFF" />
    </svg>
  );
}

export default function ScrollTaxi() {
  const leftTrackRef = useRef<HTMLDivElement | null>(null);
  const leftProgressRef = useRef<HTMLDivElement | null>(null);
  const rightProgressRef = useRef<HTMLDivElement | null>(null);
  const leftCabWrapRef = useRef<HTMLDivElement | null>(null);
  const rightCabWrapRef = useRef<HTMLDivElement | null>(null);
  const leftCabInnerRef = useRef<HTMLDivElement | null>(null);
  const rightCabInnerRef = useRef<HTMLDivElement | null>(null);
  const leftStopsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const rightStopsRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;
    let isAnimating = false;
    let targetProgress = 0;
    let currentProgress = 0;

    const applyVisuals = (prog: number) => {
      const trackEl = leftTrackRef.current;
      if (!trackEl) return;

      const trackHeight = trackEl.clientHeight;
      const cabHeight = 48;
      const maxTravel = Math.max(0, trackHeight - cabHeight);

      // Left taxi: top (0%) -> bottom (100%) as scroll progress goes 0 -> 1
      const leftProg = prog;
      const leftYPx = leftProg * maxTravel;

      // Right taxi: bottom (100%) -> top (0%) as scroll progress goes 0 -> 1
      const rightProg = 1 - prog;
      const rightYPx = rightProg * maxTravel;

      // Subtle mountain-curve wave sway (-2.2px to +2.2px)
      const curveSway = Math.sin(prog * Math.PI * 4) * 2.2;
      const pct = `${(prog * 100).toFixed(2)}%`;

      if (leftProgressRef.current) leftProgressRef.current.style.height = pct;
      if (rightProgressRef.current) rightProgressRef.current.style.height = pct;

      if (leftCabWrapRef.current) {
        leftCabWrapRef.current.style.transform = `translate3d(calc(-50% + ${curveSway.toFixed(
          2
        )}px), ${leftYPx.toFixed(2)}px, 0)`;
      }
      if (rightCabWrapRef.current) {
        rightCabWrapRef.current.style.transform = `translate3d(calc(-50% - ${curveSway.toFixed(
          2
        )}px), ${rightYPx.toFixed(2)}px, 0)`;
      }

      const tiltDeg = Math.cos(prog * Math.PI * 4) * 3.5;

      // Left taxi faces downward (0deg); Right taxi faces upward (180deg)
      if (leftCabInnerRef.current) {
        leftCabInnerRef.current.style.transform = `rotate(${(
          -tiltDeg
        ).toFixed(1)}deg)`;
      }
      if (rightCabInnerRef.current) {
        rightCabInnerRef.current.style.transform = `rotate(${(
          180 - tiltDeg
        ).toFixed(1)}deg)`;
      }

      STOP_POSITIONS.forEach((ratio, idx) => {
        const leftActive = leftProg >= ratio - 0.02;
        const rightActive = rightProg <= ratio + 0.02;
        leftStopsRef.current[idx]?.classList.toggle("is-active", leftActive);
        rightStopsRef.current[idx]?.classList.toggle("is-active", rightActive);
      });
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.0004) {
        currentProgress += diff * 0.14;
        applyVisuals(currentProgress);
        rafId = requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        applyVisuals(currentProgress);
        isAnimating = false;
      }
    };

    const handleScrollOrResize = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;

      targetProgress =
        docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (!isAnimating) {
        isAnimating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const initScroll = window.scrollY || 0;
    const initDoc =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    currentProgress = initDoc > 0 ? Math.min(1, Math.max(0, initScroll / initDoc)) : 0;
    targetProgress = currentProgress;
    applyVisuals(currentProgress);

    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  return (
    <>
      <div className="scroll-highway scroll-highway-left" aria-hidden="true">
        <div className="scroll-highway-road" ref={leftTrackRef}>
          <div className="scroll-highway-dashes" />
          <div className="scroll-highway-fill" ref={leftProgressRef} />
          {STOP_POSITIONS.map((pos, idx) => (
            <span
              key={`l-${idx}`}
              ref={(el) => {
                leftStopsRef.current[idx] = el;
              }}
              className="scroll-highway-pip"
              style={{ top: `${pos * 100}%` }}
            />
          ))}
          <div className="scroll-highway-cab" ref={leftCabWrapRef}>
            <div className="scroll-highway-cab-rotator" ref={leftCabInnerRef}>
              <TopDownMountainTaxiSvg uid="left-mountain-cab" />
            </div>
          </div>
        </div>
      </div>

      <div className="scroll-highway scroll-highway-right" aria-hidden="true">
        <div className="scroll-highway-road">
          <div className="scroll-highway-dashes" />
          <div className="scroll-highway-fill" ref={rightProgressRef} />
          {STOP_POSITIONS.map((pos, idx) => (
            <span
              key={`r-${idx}`}
              ref={(el) => {
                rightStopsRef.current[idx] = el;
              }}
              className="scroll-highway-pip"
              style={{ top: `${pos * 100}%` }}
            />
          ))}
          <div className="scroll-highway-cab" ref={rightCabWrapRef}>
            <div className="scroll-highway-cab-rotator" ref={rightCabInnerRef}>
              <TopDownMountainTaxiSvg uid="right-mountain-cab" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
