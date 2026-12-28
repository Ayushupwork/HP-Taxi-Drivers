"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ArrowRight,
  Calendar,
  Car,
  Check,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  PhoneCall,
  X,
} from "lucide-react";
import { generateQrMatrix } from "@/lib/qrCode";
import {
  formatCabDate,
  formatCabTime,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./DailyCabShareCard.css";

export interface DailyCabShareCardProps {
  cab: SupabaseDailyCabRow;
  onClose: () => void;
}

const PRODUCTION_DAILY_CABS_URL = "https://hptaxihub.com/daily-cabs";

function isMobileTouchDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
}

function sanitizePhone(raw?: string | null): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export default function DailyCabShareCard({
  cab,
  onClose,
}: DailyCabShareCardProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const totalSeats = Math.max(1, Number(cab.total_seats) || 4);
  const bookedSeats = Math.max(
    0,
    Math.min(totalSeats, Number(cab.booked_seats) || 0)
  );
  const emptySeats = Math.max(1, totalSeats - bookedSeats);

  const fromCity = (cab.from_location || "Origin").trim();
  const toCity = (cab.to_location || "Destination").trim();
  const dateDisplay = formatCabDate(cab.travel_date);
  const timeDisplay = formatCabTime(cab.travel_time);
  const plateUpper =
    (cab.taxi_number || "HP TAXI").trim().toUpperCase() || "HP TAXI";
  const vehicleName = (cab.vehicle_name || "Commercial Taxi").trim();
  const driverName = (cab.driver_name || "Verified Driver").trim();
  const cleanPhone =
    sanitizePhone(cab.whatsapp) || sanitizePhone(cab.phone) || "";

  const qrMatrix = useMemo(
    () => generateQrMatrix(PRODUCTION_DAILY_CABS_URL),
    []
  );
  const qrQuietZone = 2;
  const qrTotalModules = qrMatrix.length + qrQuietZone * 2;

  const shortWhatsAppCaption = isHi
    ? `🚕 खाली वापसी / डेली कैब उपलब्ध!\n📍 रूट: ${fromCity} ➔ ${toCity}\n📅 तारीख व समय: ${dateDisplay} • ${timeDisplay}\n💺 खाली सीटें: ${emptySeats} सीट उपलब्ध\n🚘 गाड़ी: ${vehicleName} (IND ${plateUpper})\n📞 ड्राइवर (${driverName}): +91-${cleanPhone}\n🔗 सीधे देखें: ${PRODUCTION_DAILY_CABS_URL}`
    : `🚕 Daily Cab / Empty Return Available!\n📍 Route: ${fromCity} ➔ ${toCity}\n📅 Date & Time: ${dateDisplay} • ${timeDisplay}\n💺 Seats Empty: ${emptySeats} Available\n🚘 Vehicle: ${vehicleName} (IND ${plateUpper})\n📞 Driver (${driverName}): +91-${cleanPhone}\n🔗 View live on: ${PRODUCTION_DAILY_CABS_URL}`;

  const whatsappFallbackHref = `https://wa.me/?text=${encodeURIComponent(
    shortWhatsAppCaption
  )}`;

  const copyCaptionSilently = async (text: string): Promise<boolean> => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyCaption = async () => {
    const ok = await copyCaptionSilently(shortWhatsAppCaption);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  /**
   * Generates a crisp 1080x760 Retina PNG poster in memory (0 bytes Supabase Storage)
   * optimized for WhatsApp Status & Himachal Taxi Union Groups.
   */
  const buildDailyCabPosterPngFile = async (): Promise<File | null> => {
    if (typeof document === "undefined") return null;

    const W = 1080;
    const H = 760;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.save();
    drawRoundedRect(ctx, 0, 0, W, H, 32);
    ctx.clip();

    // 1. Crisp Warm-White Card Surface
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#ffffff");
    bgGrad.addColorStop(0.65, "#fffef7");
    bgGrad.addColorStop(1, "#fefce8");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Top Dark Navy Branding Header Strip
    const topBarH = 74;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, W, topBarH);

    // Yellow Header Pill Badge (`hptaxihub.com`)
    drawRoundedRect(ctx, 40, 17, 340, 40, 20);
    ctx.fillStyle = "#facc15";
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 18px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🚕  hptaxihub.com • DAILY CAB", 210, 38);

    ctx.fillStyle = "#fde047";
    ctx.font = "800 18px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("EMPTY RETURN / AVAILABLE SEATS", W - 40, 38);

    // 3. Prominent Origin -> Destination Route Showcase Box
    const routeBoxX = 40;
    const routeBoxY = 104;
    const routeBoxW = W - 80;
    const routeBoxH = 196;
    drawRoundedRect(ctx, routeBoxX, routeBoxY, routeBoxW, routeBoxH, 24);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "800 16px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("FROM (ORIGIN)", routeBoxX + 34, routeBoxY + 38);
    ctx.textAlign = "right";
    ctx.fillText("TO (DESTINATION)", routeBoxX + routeBoxW - 34, routeBoxY + 38);

    // Bold Origin & Destination Cities
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 44px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(fromCity.slice(0, 17), routeBoxX + 34, routeBoxY + 92);

    ctx.fillStyle = "#facc15";
    ctx.textAlign = "right";
    ctx.fillText(toCity.slice(0, 17), routeBoxX + routeBoxW - 34, routeBoxY + 92);

    // Dashed Highway Track Inside Route Box
    const trackY = routeBoxY + 150;
    const trackX1 = routeBoxX + 46;
    const trackX2 = routeBoxX + routeBoxW - 46;
    ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(trackX1, trackY);
    ctx.lineTo(trackX2, trackY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Start Green Dot & End Yellow Pin Dot + Center Arrow Badge
    ctx.beginPath();
    ctx.arc(trackX1, trackY, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#22c55e";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(trackX2, trackY, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#facc15";
    ctx.fill();

    const midX = (trackX1 + trackX2) / 2;
    drawRoundedRect(ctx, midX - 85, trackY - 19, 170, 38, 19);
    ctx.fillStyle = "#facc15";
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 17px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DIRECT CAB  ➔", midX, trackY + 1);

    // 4. Date & Time + Emerald "X Seats Empty" Row
    const statsY = 326;
    // Date & Time Pill
    drawRoundedRect(ctx, 40, statsY, 630, 82, 18);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 26px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      `📅 ${dateDisplay}   •   ⏰ ${timeDisplay}`,
      66,
      statsY + 42
    );

    // X Seats Empty Emerald Highlight Box
    drawRoundedRect(ctx, 692, statsY, 348, 82, 18);
    ctx.fillStyle = "#dcfce7";
    ctx.fill();
    ctx.strokeStyle = "#16a34a";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#14532d";
    ctx.font = "900 28px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `🟢 ${emptySeats} ${emptySeats === 1 ? "SEAT" : "SEATS"} EMPTY`,
      692 + 174,
      statsY + 42
    );

    // 5. Bottom Left: Vehicle, Yellow Commercial Plate (`IND <number>`) & Driver Phone
    const infoBoxY = 432;
    const infoBoxW = 720;
    const infoBoxH = 228;
    drawRoundedRect(ctx, 40, infoBoxY, infoBoxW, infoBoxH, 22);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Yellow Number Plate Badge (`IND <number>`)
    ctx.font = "900 25px ui-monospace, Menlo, Consolas, monospace";
    const plateTextW = ctx.measureText(plateUpper).width;
    const plateBoxW = Math.min(370, Math.max(230, plateTextW + 96));
    const plateBoxH = 54;
    const plateX = 66;
    const plateY = infoBoxY + 26;

    const plateGrad = ctx.createLinearGradient(
      plateX,
      plateY,
      plateX,
      plateY + plateBoxH
    );
    plateGrad.addColorStop(0, "#fef08a");
    plateGrad.addColorStop(0.55, "#facc15");
    plateGrad.addColorStop(1, "#eab308");
    drawRoundedRect(ctx, plateX, plateY, plateBoxW, plateBoxH, 11);
    ctx.fillStyle = plateGrad;
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.stroke();

    drawRoundedRect(ctx, plateX + 10, plateY + 11, 46, 32, 6);
    ctx.fillStyle = "#1d4ed8";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("IND", plateX + 33, plateY + 27);

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 24px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(
      plateUpper,
      plateX + 56 + (plateBoxW - 66) / 2,
      plateY + plateBoxH / 2 + 1
    );

    // Vehicle Model right beside plate
    ctx.textAlign = "left";
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 27px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `🚘 ${vehicleName.slice(0, 20)}`,
      plateX + plateBoxW + 22,
      plateY + plateBoxH / 2 + 1
    );

    // Driver Name & Direct Contact
    ctx.fillStyle = "#334155";
    ctx.font = "800 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `👤 Driver: ${driverName.slice(0, 26)}`,
      66,
      infoBoxY + 124
    );

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 29px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      cleanPhone ? `📞 Call / WhatsApp: +91-${cleanPhone}` : "📞 Direct Call on hptaxihub.com",
      66,
      infoBoxY + 178
    );

    // 6. Bottom Right: Scannable Mini QR Box (`hptaxihub.com/daily-cabs`)
    const qrBoxX = 782;
    const qrBoxY = infoBoxY;
    const qrBoxW = 258;
    const qrBoxH = 228;
    drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 22);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const qrArea = 156;
    const cellPx = Math.floor(qrArea / qrTotalModules);
    const gridPx = cellPx * qrTotalModules;
    const qrStartX = qrBoxX + Math.floor((qrBoxW - gridPx) / 2);
    const qrStartY = qrBoxY + 18;

    ctx.fillStyle = "#0f172a";
    for (let r = 0; r < qrMatrix.length; r++) {
      for (let c = 0; c < qrMatrix[r].length; c++) {
        if (qrMatrix[r][c]) {
          ctx.fillRect(
            qrStartX + (c + qrQuietZone) * cellPx,
            qrStartY + (r + qrQuietZone) * cellPx,
            cellPx,
            cellPx
          );
        }
      }
    }

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 16px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "Scan • hptaxihub.com",
      qrBoxX + qrBoxW / 2,
      qrBoxY + qrBoxH - 22
    );

    // 7. Bottom Footer Strip
    const footerH = 68;
    const footerY = H - footerH;
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(0, footerY, W, footerH);
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, footerY);
    ctx.lineTo(W, footerY);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 20px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "Direct Driver Call  •  0% Commission  •  Book Live at hptaxihub.com/daily-cabs",
      W / 2,
      footerY + footerH / 2 + 1
    );

    // 8. Top Overlay Anti-Crop Diagonal Watermark (`HP Taxi Hub • hptaxihub.com`)
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate((-24 * Math.PI) / 180);
    ctx.fillStyle = "rgba(11, 18, 32, 0.13)";
    ctx.font = "800 24px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let r = -4; r <= 4; r++) {
      const offsetX = r % 2 === 0 ? 0 : 210;
      for (let c = -2; c <= 2; c++) {
        ctx.fillText("HP Taxi Hub • hptaxihub.com", c * 420 + offsetX, r * 115);
      }
    }
    ctx.restore();

    ctx.restore();

    // Crisp Outer Border
    drawRoundedRect(ctx, 2, 2, W - 4, H - 4, 31);
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 4;
    ctx.stroke();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png")
    );
    if (!blob) return null;

    const safeRouteSlug = `${fromCity}-${toCity}`
      .replace(/[^A-Za-z0-9-]+/g, "")
      .toLowerCase()
      .slice(0, 28);
    return new File(
      [blob],
      `hptaxihub-cab-${safeRouteSlug || "trip"}.png`,
      {
        type: "image/png",
        lastModified: Date.now(),
      }
    );
  };

  const handleShareOnWhatsApp = async () => {
    if (sharing) return;
    setSharing(true);
    setShareNote(null);

    try {
      const posterFile = await buildDailyCabPosterPngFile();
      const nav =
        typeof navigator !== "undefined"
          ? (navigator as Navigator & {
              canShare?: (data?: ShareData) => boolean;
            })
          : null;

      if (
        posterFile &&
        nav &&
        typeof nav.share === "function" &&
        typeof nav.canShare === "function" &&
        nav.canShare({ files: [posterFile] })
      ) {
        const isMobile = isMobileTouchDevice();
        try {
          if (isMobile) {
            await nav.share({
              files: [posterFile],
              text: shortWhatsAppCaption,
            });
          } else {
            await copyCaptionSilently(shortWhatsAppCaption);
            await nav.share({
              files: [posterFile],
            });
            setShareNote(
              isHi
                ? "ट्रिप पोस्टर शेयर के लिए तैयार! (ट्रिप मैसेज क्लिपबोर्ड में भी कॉपी कर दिया गया है।)"
                : "Trip poster shared! Your WhatsApp caption was also copied to clipboard."
            );
          }
          return;
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === "AbortError") {
            return;
          }
          if (isMobile) {
            try {
              await nav.share({ files: [posterFile] });
              return;
            } catch (retryErr) {
              if (
                retryErr instanceof Error &&
                retryErr.name === "AbortError"
              ) {
                return;
              }
            }
          }
        }
      }

      setShareNote(
        isHi
          ? "WhatsApp पर ट्रिप संदेश खोला गया है (मोबाइल फ़ोन से शेयर करने पर पोस्टर फ़ोटो सीधे WhatsApp Status व ग्रुप में जाएगी)।"
          : "Opened WhatsApp with your trip caption (share from a mobile phone to attach the PNG poster directly to Status or Groups)."
      );
      if (typeof window !== "undefined") {
        window.open(whatsappFallbackHref, "_blank", "noopener,noreferrer");
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      className="dcsc-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={
        isHi ? "डेली कैब WhatsApp ट्रिप पोस्टर" : "Daily Cab WhatsApp Trip Poster"
      }
      onClick={onClose}
    >
      <div className="dcsc-modal" onClick={(e) => e.stopPropagation()}>
        <div className="dcsc-modal-head">
          <div>
            <h3>
              {isHi
                ? "WhatsApp Status व यूनियन ग्रुप पोस्टर"
                : "WhatsApp Status & Union Group Poster"}
            </h3>
            <p>
              {isHi
                ? "एक क्लिक में अपनी खाली सीटों का पोस्टर WhatsApp Status या टैक्सी ग्रुप में शेयर करें"
                : "Share this trip poster on your WhatsApp Status or Taxi Union groups"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="dcsc-close-btn"
            aria-label="Close poster modal"
          >
            <X size={19} />
          </button>
        </div>

        {/* Live Visual Preview of the Daily Cab Poster */}
        <div className="dcsc-poster-preview">
          <div className="dcsc-poster-watermark" aria-hidden="true" />
          <div className="dcsc-poster-topbar">
            <span className="dcsc-poster-site-pill">
              🚕 hptaxihub.com • DAILY CAB
            </span>
            <span className="dcsc-poster-sub">
              {isHi ? "खाली वापसी सीटें" : "EMPTY RETURN"}
            </span>
          </div>

          <div className="dcsc-poster-route-box">
            <div className="dcsc-poster-cities">
              <div className="dcsc-poster-city">
                <small>{isHi ? "कहाँ से" : "FROM"}</small>
                <strong>{fromCity}</strong>
              </div>

              <span className="dcsc-poster-arrow">
                <ArrowRight size={18} />
              </span>

              <div className="dcsc-poster-city is-right">
                <small>{isHi ? "कहाँ तक" : "TO"}</small>
                <strong className="is-yellow">{toCity}</strong>
              </div>
            </div>
          </div>

          <div className="dcsc-poster-mid-row">
            <div className="dcsc-poster-datetime">
              <span>
                <Calendar size={14} /> {dateDisplay}
              </span>
              <span>
                <Clock size={14} /> {timeDisplay}
              </span>
            </div>

            <span className="dcsc-poster-seats-pill">
              <span className="dcsc-live-dot" />
              <span>
                {isHi
                  ? `${emptySeats} सीट खाली`
                  : `${emptySeats} ${
                      emptySeats === 1 ? "Seat" : "Seats"
                    } Empty`}
              </span>
            </span>
          </div>

          <div className="dcsc-poster-vehicle-box">
            <div className="dcsc-poster-plate-row">
              <span className="dcsc-yellow-plate">
                <span className="dcsc-plate-ind">IND</span>
                <strong>{plateUpper}</strong>
              </span>
              <span className="dcsc-vehicle-name">
                <Car size={15} />
                <strong>{vehicleName}</strong>
              </span>
            </div>

            <div className="dcsc-poster-driver-row">
              <span>
                {isHi ? "ड्राइवर:" : "Driver:"} <strong>{driverName}</strong>
              </span>
              {cleanPhone && (
                <span className="dcsc-driver-phone">
                  <PhoneCall size={13} /> +91-{cleanPhone}
                </span>
              )}
            </div>
          </div>

          <div className="dcsc-poster-footer">
            Direct Call • 0% Commission • hptaxihub.com/daily-cabs
          </div>
        </div>

        {/* Short Caption Box */}
        <div className="dcsc-caption-box">
          <span className="dcsc-caption-lbl">
            {isHi ? "WhatsApp संदेश (Caption):" : "WhatsApp Caption:"}
          </span>
          <p>{shortWhatsAppCaption}</p>
        </div>

        {shareNote && <p className="dcsc-share-note">{shareNote}</p>}

        {/* Action Buttons */}
        <div className="dcsc-actions">
          <button
            type="button"
            disabled={sharing}
            onClick={() => void handleShareOnWhatsApp()}
            className="dcsc-btn-whatsapp"
          >
            {sharing ? (
              <Loader2 size={17} className="dcsc-spin" />
            ) : (
              <MessageCircle size={17} />
            )}
            <span>
              {sharing
                ? isHi
                  ? "पोस्टर तैयार हो रहा है..."
                  : "Preparing Poster..."
                : isHi
                ? "WhatsApp पर पोस्टर शेयर करें"
                : "Share on WhatsApp"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyCaption()}
            className="dcsc-btn-copy"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>
              {copied
                ? isHi
                  ? "कॉपी हो गया!"
                  : "Copied!"
                : isHi
                ? "मैसेज कॉपी करें"
                : "Copy Caption"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
