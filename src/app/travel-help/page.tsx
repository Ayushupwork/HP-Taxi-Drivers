import type { Metadata } from "next";
import TravelHelpClient from "./TravelHelpClient";

export const metadata: Metadata = {
  title:
    "Himachal Road Helpline — Atal Tunnel, Highway & Emergency Numbers (112, 108, 1077)",
  description:
    "Official Himachal Pradesh road helpline numbers (112 Police, 108 Ambulance, 1077 Disaster Control, 1033 NHAI), Atal Tunnel, Rohtang & Mandi–Kullu NH highway numbers and guidance, plus snow/monsoon hill travel safety checklist.",
  keywords: [
    "Himachal Road Helpline",
    "Atal Tunnel Helpline Numbers",
    "Himachal Highway Numbers",
    "112 108 1077 Himachal Pradesh",
    "Mandi Kullu NH Highway Status",
    "HP Taxi Hub Travel Safety",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/travel-help",
  },
  openGraph: {
    title: "Himachal Road Helpline & Highway Numbers | HP Taxi Hub",
    description:
      "1-tap emergency numbers (112, 108, 1077, 1033), Atal Tunnel & Mandi–Kullu NH highway guidance, and snow/monsoon safety tips for Himachal travelers.",
    url: "https://hptaxihub.com/travel-help",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Himachal Road Helpline & Highway Numbers | HP Taxi Hub",
    description:
      "Official Himachal emergency & highway control room numbers (112, 108, 1077, 1033) plus Atal Tunnel travel safety guide.",
  },
};

export default function TravelHelpPage() {
  return <TravelHelpClient />;
}
