import { ImageResponse } from "next/og";

export const alt =
  "HP Taxi Hub — Direct HP Taxi & Himachal Cab Directory (0% Commission)";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #0b1120 0%, #0f172a 58%, #1e293b 100%)",
          color: "#f8fafc",
          padding: "58px 68px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Accent Bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "10px",
            background: "linear-gradient(90deg, #eab308 0%, #facc15 55%, #fde047 100%)",
          }}
        />

        {/* Top Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "62px",
                height: "62px",
                borderRadius: "16px",
                backgroundColor: "#facc15",
                color: "#0f172a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 900,
              }}
            >
              HP
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "34px",
                  fontWeight: 900,
                  color: "#ffffff",
                  letterSpacing: "-0.02em",
                }}
              >
                HP Taxi Hub
              </span>
              <span style={{ fontSize: "18px", color: "#94a3b8" }}>
                hptaxihub.com
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              borderRadius: "999px",
              backgroundColor: "rgba(250, 204, 21, 0.16)",
              border: "2px solid #facc15",
              color: "#facc15",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            IND • Yellow-Plate Verified
          </div>
        </div>

        {/* Center Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "1000px",
          }}
        >
          <div
            style={{
              fontSize: "62px",
              fontWeight: 900,
              lineHeight: 1.08,
              color: "#ffffff",
              letterSpacing: "-0.03em",
            }}
          >
            Direct HP Taxi &amp; Himachal Cab Directory
          </div>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 700,
              color: "#facc15",
              lineHeight: 1.3,
            }}
          >
            0% Commission • Direct Call &amp; WhatsApp • Empty-Return Daily Cabs
          </div>
        </div>

        {/* Bottom Stats Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "24px",
            borderTop: "1px solid rgba(148, 163, 184, 0.26)",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", gap: "36px", fontSize: "22px", fontWeight: 700, color: "#cbd5e1" }}>
            <span>All 12 Himachal Districts</span>
            <span>•</span>
            <span>77 Route Guides</span>
            <span>•</span>
            <span>24/7 Local Drivers</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: "12px",
              backgroundColor: "#facc15",
              color: "#0f172a",
              fontSize: "20px",
              fontWeight: 900,
            }}
          >
            hptaxihub.com
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
