import type { Metadata } from "next";
import TravelHelpClient from "./TravelHelpClient";

export const metadata: Metadata = {
  title:
    "Himachal Emergency Helplines & Highway Travel Safety Guide (112, 108, 1077) — HP Taxi Drivers",
  description:
    "Official Himachal Pradesh emergency helpline numbers (112 Police, 108 Ambulance, 1077 Disaster Control, 1033 NHAI), Atal Tunnel, Rohtang & Mandi–Kullu NH highway guidance, and snow/monsoon hill travel safety checklist.",
  alternates: {
    canonical: "https://hptaxidriver.com/travel-help",
  },
  openGraph: {
    title: "HP Emergency & Highway Helpline Hub — HP Taxi Drivers",
    description:
      "1-tap emergency numbers (112, 108, 1077), Atal Tunnel & Mandi–Kullu NH highway guidance, and snow/monsoon safety tips for Himachal travelers.",
    url: "https://hptaxidriver.com/travel-help",
    siteName: "HP Taxi Drivers",
    type: "website",
  },
};

export default function TravelHelpPage() {
  return <TravelHelpClient />;
}
