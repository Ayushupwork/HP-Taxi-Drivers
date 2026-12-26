"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Car,
  Check,
  Copy,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Award,
} from "lucide-react";
import { generateQrMatrix } from "@/lib/qrCode";
import {
  isFoundingLaunchDriver,
  type SupabaseDriverRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import "./DigitalDriverCard.css";

export interface DigitalDriverCardProps {
  driver: SupabaseDriverRow;
  inModal?: boolean;
}

const PRODUCTION_SITE_ORIGIN = "https://hptaxidriver.com";
const QR_TOOLTIP_STORAGE_KEY = "hp_taxi_qr_tooltip_seen_v1";
const WATERMARK_ROWS = 7;
const WATERMARK_COLS = 5;

function resolveCleanPublicOrigin(): string {
  if (typeof window === "undefined" || !window.location?.origin) {
    return PRODUCTION_SITE_ORIGIN;
  }
  const host = (window.location.hostname || "").toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host.endsWith(".local")
  ) {
    return PRODUCTION_SITE_ORIGIN;
  }
  return window.location.origin.replace(/\/+$/, "");
}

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

function getInitials(name?: string | null): string {
  const cleaned = (name || "").trim();
  if (!cleaned) return "HP";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return Array.from(parts[0])[0]?.toUpperCase() || "HP";
  }
  const first = Array.from(parts[0])[0] || "";
  const last = Array.from(parts[parts.length - 1])[0] || "";
  return `${first}${last}`.toUpperCase();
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

async function loadSafeCanvasImage(
  url?: string | null
): Promise<HTMLImageElement | null> {
  const trimmed = (url || "").trim();
  if (!trimmed || typeof window === "undefined") return null;

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);
    const response = await fetch(trimmed, {
      mode: "cors",
      credentials: "omit",
      signal: controller.signal,
      cache: "no-cache",
    });
    window.clearTimeout(timeoutId);

    if (!response.ok) return null;
    const blob = await response.blob();
    const objUrl = URL.createObjectURL(blob);

    return await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.src = objUrl;
    });
  } catch {
    return null;
  }
}

function drawCoverImageInRoundedRect(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  alignTop = false
) {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) return;

  const scale = Math.max(w / srcW, h / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const drawX = x + (w - drawW) / 2;
  const drawY = alignTop ? y : y + (h - drawH) / 2;

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

export default function DigitalDriverCard({
  driver,
  inModal = false,
}: DigitalDriverCardProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [publicOrigin, setPublicOrigin] = useState<string>(
    PRODUCTION_SITE_ORIGIN
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [sharing, setSharing] = useState<boolean>(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState<boolean>(false);
  const [frontImgFailed, setFrontImgFailed] = useState<boolean>(false);

  // First-time animated QR tooltip state (auto-fades & hides after 6s)
  const [showQrHint, setShowQrHint] = useState<boolean>(false);
  const [qrHintFading, setQrHintFading] = useState<boolean>(false);

  useEffect(() => {
    setPublicOrigin(resolveCleanPublicOrigin());
  }, []);

  const dismissQrHint = useCallback(() => {
    setQrHintFading(true);
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(QR_TOOLTIP_STORAGE_KEY, "1");
      }
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => {
      setShowQrHint(false);
      setQrHintFading(false);
    }, 280);
  }, []);

  // Show QR arrow callout ONLY on first visit, then auto-fade after 6 seconds
  useEffect(() => {
    if (typeof window === "undefined") return;
    let alreadySeen = false;
    try {
      alreadySeen = Boolean(
        window.localStorage.getItem(QR_TOOLTIP_STORAGE_KEY)
      );
    } catch {
      alreadySeen = false;
    }
    if (alreadySeen) return;

    setShowQrHint(true);
    try {
      window.localStorage.setItem(QR_TOOLTIP_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }

    const fadeTimer = window.setTimeout(() => {
      setQrHintFading(true);
    }, 5650);

    const hideTimer = window.setTimeout(() => {
      setShowQrHint(false);
      setQrHintFading(false);
    }, 6000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    setAvatarFailed(false);
    setFrontImgFailed(false);
    setShareNote(null);
  }, [driver.id, driver.profile_photo_url, driver.front_photo_url]);

  const driverIdStr = String(driver.id);
  const profilePath = `/drivers/${encodeURIComponent(driverIdStr)}`;
  const profileUrl = `${publicOrigin}${profilePath}`;

  const driverName = (driver.full_name || "HP Taxi Driver").trim();
  const plateUpper = (driver.taxi_number || "HP TAXI").trim().toUpperCase();
  const vehicleName = (driver.vehicle_name || "Commercial Taxi").trim();
  const capacityText = (driver.capacity || "4 Seater").trim();
  const cleanLocation = [
    (driver.location || "").trim().replace(/,+$/, ""),
    (driver.district || "").trim(),
  ]
    .filter(Boolean)
    .join(", ");
  const cleanPhone = sanitizePhone(driver.phone);
  const profilePhotoUrl = (
    driver.profile_photo_url ||
    driver.profile_photo ||
    ""
  ).trim();
  const frontPhotoUrl = (
    driver.front_photo_url ||
    driver.front_photo ||
    ""
  ).trim();

  const qrMatrix = useMemo(() => generateQrMatrix(profileUrl), [profileUrl]);
  const qrQuietZone = 3;
  const qrTotalModules = qrMatrix.length + qrQuietZone * 2;

  const qrSvgPath = useMemo(() => {
    const cmds: string[] = [];
    for (let r = 0; r < qrMatrix.length; r++) {
      for (let c = 0; c < qrMatrix[r].length; c++) {
        if (qrMatrix[r][c]) {
          const x = c + qrQuietZone;
          const y = r + qrQuietZone;
          cmds.push(`M${x},${y}h1v1h-1z`);
        }
      }
    }
    return cmds.join("");
  }, [qrMatrix]);

  const initials = getInitials(driverName);

  // Short, clean, polite WhatsApp text with production hptaxidriver.com URL
  const shortShareText = `नमस्ते! मैं ${driverName} (${plateUpper}, ${vehicleName})। मेरी प्रोफ़ाइल देखें: ${profileUrl}`;
  const whatsappWebHref = `https://wa.me/?text=${encodeURIComponent(
    shortShareText
  )}`;

  const copyTextSilently = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const tempInput = document.createElement("textarea");
      tempInput.value = text;
      tempInput.style.position = "fixed";
      tempInput.style.opacity = "0";
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyTextSilently(profileUrl);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  /**
   * Renders a SINGLE crisp 2x Retina White Visiting Card PNG File (excluding action buttons
   * and excluding the temporary QR arrow tooltip) with all `hptaxidriver.com` branding & watermarks.
   */
  const buildWhiteVisitingCardPngFile = async (): Promise<File | null> => {
    if (typeof document === "undefined") return null;

    const W = 1120;
    const H = 660;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const [avatarImg, carFrontImg] = await Promise.all([
      loadSafeCanvasImage(profilePhotoUrl),
      loadSafeCanvasImage(frontPhotoUrl),
    ]);

    ctx.save();
    drawRoundedRect(ctx, 0, 0, W, H, 32);
    ctx.clip();

    // 1. Clean White to Soft Warm Cream Visiting Card Surface
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#ffffff");
    bgGrad.addColorStop(0.62, "#fffef8");
    bgGrad.addColorStop(1, "#fffbeb");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle Diagonal Repeating Watermark (`hptaxidriver.com`, opacity 0.045)
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate((-20 * Math.PI) / 180);
    ctx.fillStyle = "rgba(15, 23, 42, 0.045)";
    ctx.font = "800 25px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let ry = -450; ry <= 450; ry += 104) {
      for (let rx = -760; rx <= 760; rx += 305) {
        ctx.fillText("hptaxidriver.com", rx + (ry % 208 === 0 ? 85 : 0), ry);
      }
    }
    ctx.restore();

    // 3. Top Warm Golden Header Bar (`HP Taxi Drivers • Verified Taxi • hptaxidriver.com`)
    const topBarH = 62;
    const topGrad = ctx.createLinearGradient(0, 0, W, 0);
    topGrad.addColorStop(0, "#fef9c3");
    topGrad.addColorStop(0.5, "#fefce8");
    topGrad.addColorStop(1, "#fef3c7");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, topBarH);

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, topBarH);
    ctx.lineTo(W, topBarH);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 21px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      "HP Taxi Drivers  •  Verified Taxi  •  hptaxidriver.com",
      48,
      topBarH / 2 + 1
    );

    // 4. Sleek Left Vertical Yellow Accent Stripe
    const leftStripeGrad = ctx.createLinearGradient(0, 0, 0, H);
    leftStripeGrad.addColorStop(0, "#facc15");
    leftStripeGrad.addColorStop(0.5, "#eab308");
    leftStripeGrad.addColorStop(1, "#ca8a04");
    ctx.fillStyle = leftStripeGrad;
    ctx.fillRect(0, 0, 14, H);

    // 5. Left Column: Driver Photo, Dark Name, Location, Phone & Yellow Plate
    const padLeft = 48;
    const bodyTop = 96;
    const avatarW = 160;
    const avatarH = 178;

    drawRoundedRect(
      ctx,
      padLeft - 3,
      bodyTop - 3,
      avatarW + 6,
      avatarH + 6,
      25
    );
    ctx.fillStyle = "#eab308";
    ctx.fill();

    if (avatarImg) {
      drawCoverImageInRoundedRect(
        ctx,
        avatarImg,
        padLeft,
        bodyTop,
        avatarW,
        avatarH,
        22,
        true
      );
    } else {
      drawRoundedRect(ctx, padLeft, bodyTop, avatarW, avatarH, 22);
      ctx.fillStyle = "#fef9c3";
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 52px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initials, padLeft + avatarW / 2, bodyTop + avatarH / 2);
    }

    const infoX = padLeft + avatarW + 28;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    // Bold Dark Driver Name
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 39px system-ui, -apple-system, sans-serif";
    ctx.fillText(driverName.slice(0, 24), infoX, bodyTop + 2);

    let cursorY = bodyTop + 54;
    if (cleanLocation) {
      ctx.fillStyle = "#334155";
      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(`📍 ${cleanLocation}`, infoX, cursorY);
      cursorY += 33;
    }

    if (cleanPhone) {
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 23px system-ui, -apple-system, sans-serif";
      ctx.fillText(`📞 +91-${cleanPhone}`, infoX, cursorY);
      cursorY += 38;
    } else {
      cursorY += 10;
    }

    // Yellow Commercial Number Plate Badge (`IND <taxi_number>`)
    ctx.font = "900 25px ui-monospace, Menlo, Consolas, monospace";
    const plateTextW = ctx.measureText(plateUpper).width;
    const plateBoxW = Math.min(385, Math.max(225, plateTextW + 94));
    const plateBoxH = 52;

    const plateGrad = ctx.createLinearGradient(
      infoX,
      cursorY,
      infoX,
      cursorY + plateBoxH
    );
    plateGrad.addColorStop(0, "#fef08a");
    plateGrad.addColorStop(0.55, "#facc15");
    plateGrad.addColorStop(1, "#eab308");
    drawRoundedRect(ctx, infoX, cursorY, plateBoxW, plateBoxH, 11);
    ctx.fillStyle = plateGrad;
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.stroke();

    drawRoundedRect(ctx, infoX + 10, cursorY + 10, 44, 32, 6);
    ctx.fillStyle = "#1d4ed8";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("IND", infoX + 32, cursorY + 26);

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 24px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText(
      plateUpper,
      infoX + 54 + (plateBoxW - 64) / 2,
      cursorY + plateBoxH / 2 + 1
    );

    // Compact Vehicle Row (Car Front Photo + Vehicle Name & Capacity)
    const vehY = 318;
    const vehW = 666;
    const vehH = 148;
    drawRoundedRect(ctx, padLeft, vehY, vehW, vehH, 20);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.stroke();

    let vehTextX = padLeft + 22;
    if (carFrontImg) {
      const thumbW = 160;
      const thumbH = 114;
      const thumbX = padLeft + 17;
      const thumbY = vehY + 17;
      drawCoverImageInRoundedRect(
        ctx,
        carFrontImg,
        thumbX,
        thumbY,
        thumbW,
        thumbH,
        13,
        false
      );
      drawRoundedRect(ctx, thumbX, thumbY, thumbW, thumbH, 13);
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2;
      ctx.stroke();
      vehTextX = thumbX + thumbW + 22;
    }

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#a16207";
    ctx.font = "800 17px system-ui, -apple-system, sans-serif";
    ctx.fillText("VERIFIED COMMERCIAL YELLOW-PLATE TAXI", vehTextX, vehY + 28);

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 27px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `${vehicleName} • ${capacityText}`.slice(0, 32),
      vehTextX,
      vehY + 58
    );

    ctx.fillStyle = "#475569";
    ctx.font = "700 18px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      profileUrl.replace(/^https?:\/\//i, "").slice(0, 44),
      vehTextX,
      vehY + 101
    );

    // 6. Right Column: Clean White QR Code Box
    const qrBoxW = 314;
    const qrBoxH = 370;
    const qrBoxX = W - 40 - qrBoxW;
    const qrBoxY = 96;

    drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 22);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Above QR: `hptaxidriver.com`
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 20px system-ui, -apple-system, sans-serif";
    ctx.fillText("hptaxidriver.com", qrBoxX + qrBoxW / 2, qrBoxY + 28);

    const qrFrameSize = 258;
    const qrFrameX = qrBoxX + (qrBoxW - qrFrameSize) / 2;
    const qrFrameY = qrBoxY + 54;
    drawRoundedRect(ctx, qrFrameX, qrFrameY, qrFrameSize, qrFrameSize, 14);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.stroke();

    const cellPx = Math.floor((qrFrameSize - 18) / qrTotalModules);
    const gridPx = cellPx * qrTotalModules;
    const qrStartX = qrFrameX + Math.floor((qrFrameSize - gridPx) / 2);
    const qrStartY = qrFrameY + Math.floor((qrFrameSize - gridPx) / 2);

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

    // Below QR: `Verified QR • hptaxidriver.com`
    ctx.fillStyle = "#854d0e";
    ctx.font = "800 16.5px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      "Verified QR • hptaxidriver.com",
      qrBoxX + qrBoxW / 2,
      qrBoxY + qrBoxH - 25
    );

    // 7. Bottom Slim Footer Strip
    const footerH = 58;
    const footerY = H - footerH;
    ctx.fillStyle = "#fef9c3";
    ctx.fillRect(14, footerY, W - 14, footerH);

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, footerY);
    ctx.lineTo(W, footerY);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 19.5px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      "Direct Call  •  0% Commission  •  Powered by hptaxidriver.com",
      48,
      footerY + footerH / 2 + 1
    );

    ctx.restore();

    // Outer Crisp Golden Card Border
    drawRoundedRect(ctx, 2, 2, W - 4, H - 4, 31);
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 4;
    ctx.stroke();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png")
    );
    if (!blob) return null;

    const safeSlug =
      plateUpper.replace(/[^A-Z0-9]/g, "") || `driver-${driverIdStr}`;
    return new File([blob], `hptaxidriver-${safeSlug}.png`, {
      type: "image/png",
      lastModified: Date.now(),
    });
  };

  const handleShareOnWhatsApp = async () => {
    if (sharing) return;
    if (showQrHint) {
      dismissQrHint();
    }
    setSharing(true);
    setShareNote(null);

    try {
      const cardFile = await buildWhiteVisitingCardPngFile();
      const nav =
        typeof navigator !== "undefined"
          ? (navigator as Navigator & {
              canShare?: (data?: ShareData) => boolean;
            })
          : null;

      if (
        cardFile &&
        nav &&
        typeof nav.share === "function" &&
        typeof nav.canShare === "function" &&
        nav.canShare({ files: [cardFile] })
      ) {
        const isMobile = isMobileTouchDevice();

        try {
          if (isMobile) {
            // Mobile (Android / iOS): attach single PNG card file + clean short caption (NO title to avoid duplication)
            await nav.share({
              files: [cardFile],
              text: shortShareText,
            });
          } else {
            // Desktop (macOS Chrome / Safari): pass ONLY `files: [cardFile]` with zero `text`/`title`
            // so macOS NSSharingService NEVER leaks `/Users/.../WebShare/...png` or double-attaches the card!
            await copyTextSilently(shortShareText);
            await nav.share({
              files: [cardFile],
            });
            setShareNote(
              isHi
                ? "कार्ड फ़ोटो शेयर के लिए तैयार! (छोटा संदेश व प्रोफ़ाइल लिंक क्लिपबोर्ड में भी कॉपी कर दिया गया है।)"
                : "Card image shared! Your short greeting & profile link were also copied to clipboard."
            );
          }
          return;
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === "AbortError") {
            return;
          }
          // Fallback to pure single-file share if mobile browser rejected mixed files+text
          if (isMobile) {
            try {
              await nav.share({ files: [cardFile] });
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

      // Browsers without Web Share file support: open WhatsApp with short clean message + production link
      setShareNote(
        isHi
          ? "WhatsApp पर आपका प्रोफ़ाइल लिंक खोला गया है (मोबाइल फ़ोन से शेयर करने पर विज़िटिंग कार्ड फ़ोटो सीधे साथ जाएगी)।"
          : "Opened WhatsApp with your profile link (share from your mobile phone to attach the visiting card image directly)."
      );
      if (typeof window !== "undefined") {
        window.open(whatsappWebHref, "_blank", "noopener,noreferrer");
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className={`ddc-shell ${inModal ? "is-in-modal" : ""}`}>
      {/* First-Time Auto-Hiding Animated QR Callout Badge (Excluded from Capture) */}
      {showQrHint && (
        <div
          className={`ddc-qr-callout-row ${qrHintFading ? "is-fading" : ""}`}
          data-no-capture="true"
          onClick={dismissQrHint}
          role="status"
        >
          <span className="ddc-qr-callout-pill">
            <span>
              {isHi
                ? "इसे स्कैन करके मोबाइल पर आपकी प्रोफ़ाइल सीधे ओपन होगी ↘"
                : "Scan this QR to open your profile directly on mobile ↘"}
            </span>
          </span>
        </div>
      )}

      {/* =========================================================
          SINGLE CLEAN WHITE VISITING CARD SURFACE
         ========================================================= */}
      <article
        className="ddc-card"
        aria-label={
          isHi ? "डिजिटल टैक्सी ड्राइवर कार्ड" : "Digital Taxi Driver Card"
        }
      >
        {/* Left Vertical Yellow Accent Edge */}
        <span className="ddc-left-accent-stripe" aria-hidden="true" />

        {/* Subtle Diagonal Repeating Watermark (`hptaxidriver.com`) */}
        <div className="ddc-watermark-layer" aria-hidden="true">
          {Array.from({ length: WATERMARK_ROWS }).map((_, rIdx) => (
            <div key={rIdx} className="ddc-watermark-row">
              {Array.from({ length: WATERMARK_COLS }).map((__, cIdx) => (
                <span key={cIdx}>hptaxidriver.com</span>
              ))}
            </div>
          ))}
        </div>

        {/* 1. Top Subtle Golden Branding Bar */}
        <div className="ddc-brand-topbar">
          <ShieldCheck size={14} className="ddc-brand-shield" />
          <span>
            HP Taxi Drivers • Verified Taxi •{" "}
            <strong>hptaxidriver.com</strong>
          </span>
          {isFoundingLaunchDriver(
            driver.created_at,
            Boolean(driver.is_verified)
          ) && (
            <span className="ddc-founding-pill">
              <Award size={12} />
              <span>{isHi ? "संस्थापक ड्राइवर" : "Founding Driver"}</span>
            </span>
          )}
        </div>

        {/* 2. Two-Column Visiting Card Body */}
        <div className="ddc-body-grid">
          {/* Left Side: Photo, Name, Location, Phone, Yellow Plate & Vehicle Row */}
          <div className="ddc-left-col">
            <div className="ddc-identity-row">
              <div className="ddc-avatar-frame">
                {profilePhotoUrl && !avatarFailed ? (
                  <img
                    src={profilePhotoUrl}
                    alt={driverName}
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  <span className="ddc-avatar-initials">{initials}</span>
                )}
              </div>

              <div className="ddc-identity-copy">
                <h3 className="ddc-driver-name">{driverName}</h3>

                {cleanLocation && (
                  <p className="ddc-driver-meta-line">
                    <MapPin size={13} />
                    <span>{cleanLocation}</span>
                  </p>
                )}

                {cleanPhone && (
                  <p className="ddc-driver-meta-line is-phone">
                    <PhoneCall size={13} />
                    <span>+91-{cleanPhone}</span>
                  </p>
                )}

                <div className="ddc-plate-row">
                  <span
                    className="ddc-yellow-plate"
                    title="Commercial Yellow Number Plate"
                  >
                    <span className="ddc-plate-ind">IND</span>
                    <strong>{plateUpper}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Compact Car Front Photo + Vehicle Name & Capacity Row */}
            <div className="ddc-vehicle-strip">
              {frontPhotoUrl && !frontImgFailed && (
                <div className="ddc-car-thumb">
                  <img
                    src={frontPhotoUrl}
                    alt={`${vehicleName} (${plateUpper})`}
                    onError={() => setFrontImgFailed(true)}
                  />
                </div>
              )}

              <div className="ddc-vehicle-copy">
                <span className="ddc-vehicle-eyebrow">
                  <Car size={12} />
                  <span>
                    {isHi ? "कमर्शियल पीली प्लेट टैक्सी" : "Commercial Taxi"}
                  </span>
                </span>
                <strong className="ddc-vehicle-name">
                  {vehicleName} • {capacityText}
                </strong>
                <Link
                  href={profilePath}
                  className="ddc-profile-link"
                  data-no-capture="true"
                >
                  <span>
                    {isHi ? "पब्लिक प्रोफ़ाइल खोलें" : "View Public Profile"}
                  </span>
                  <ExternalLink size={11} />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Side: Clean White QR Box */}
          <div
            className="ddc-qr-box"
            onMouseEnter={() => {
              if (showQrHint) dismissQrHint();
            }}
            onClick={() => {
              if (showQrHint) dismissQrHint();
            }}
          >
            <span className="ddc-qr-domain-top">hptaxidriver.com</span>

            <div className="ddc-qr-white-frame">
              <svg
                viewBox={`0 0 ${qrTotalModules} ${qrTotalModules}`}
                shapeRendering="crispEdges"
                className="ddc-qr-svg"
                role="img"
                aria-label={`Verified QR Code for ${driverName} (${profileUrl})`}
              >
                <rect
                  width={qrTotalModules}
                  height={qrTotalModules}
                  fill="#ffffff"
                />
                <path d={qrSvgPath} fill="#0f172a" />
              </svg>
            </div>

            <span className="ddc-qr-verified-bottom">
              Verified QR • hptaxidriver.com
            </span>
          </div>
        </div>

        {/* 3. Bottom Slim Footer Strip */}
        <div className="ddc-card-footer">
          <span>
            Direct Call • 0% Commission • Powered by{" "}
            <strong>hptaxidriver.com</strong>
          </span>
        </div>
      </article>

      {/* =========================================================
          ONLY 2 ACTION BUTTONS OUTSIDE THE CARD (NO DOWNLOAD)
         ========================================================= */}
      <div className="ddc-actions-bar" data-no-capture="true">
        <button
          type="button"
          disabled={sharing}
          onClick={() => void handleShareOnWhatsApp()}
          className="ddc-action-btn is-whatsapp"
        >
          {sharing ? (
            <Loader2 size={16} className="ddc-spin" />
          ) : (
            <MessageCircle size={16} />
          )}
          <span>
            {sharing
              ? isHi
                ? "कार्ड तैयार हो रहा है..."
                : "Preparing Card..."
              : isHi
              ? "WhatsApp पर शेयर करें"
              : "Share on WhatsApp"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className={`ddc-action-btn is-copy ${copied ? "is-copied" : ""}`}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          <span>
            {copied
              ? isHi
                ? "कॉपी हो गया!"
                : "Copied!"
              : isHi
              ? "प्रोफ़ाइल लिंक कॉपी करें"
              : "Copy Profile Link"}
          </span>
        </button>
      </div>

      {shareNote && (
        <p
          className="ddc-share-fallback-note"
          data-no-capture="true"
          role="status"
        >
          <Info size={14} />
          <span>{shareNote}</span>
        </p>
      )}
    </div>
  );
}
