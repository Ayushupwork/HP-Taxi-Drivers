import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HP Taxi Hub",
    short_name: "HP Taxi Hub",
    description:
      "Direct HP Taxi & Himachal Cab Directory — 0% commission, direct Call & WhatsApp with verified yellow-plate local drivers across all 12 districts.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#facc15",
    lang: "en-IN",
    icons: [
      {
        src: "/icon",
        sizes: "64x64",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
