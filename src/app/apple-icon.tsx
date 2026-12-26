import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #0b1120 0%, #1e293b 100%)",
          borderRadius: "36px",
          border: "8px solid #facc15",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: "68px",
            fontWeight: 900,
            color: "#facc15",
            lineHeight: 1,
            letterSpacing: "-0.04em",
          }}
        >
          HP
        </div>
        <div
          style={{
            fontSize: "22px",
            fontWeight: 800,
            color: "#ffffff",
            marginTop: "4px",
            letterSpacing: "0.06em",
          }}
        >
          TAXI
        </div>
      </div>
    ),
    { ...size }
  );
}
