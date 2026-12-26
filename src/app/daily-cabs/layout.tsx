import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HP Daily Cabs — Empty Return Taxi Seats in Himachal Pradesh",
  description:
    "Find live empty-return HP Daily Cabs and scheduled one-way taxis returning across Himachal Pradesh, Chandigarh, PGI, AIIMS Bilaspur & Delhi. Book direct seats with verified drivers at 0% commission.",
  keywords: [
    "Empty Return Daily Cabs Himachal",
    "HP Daily Cabs",
    "Himachal One Way Taxi",
    "HP Taxi Booking",
    "Yellow Plate Taxi Himachal",
    "Chandigarh to Himachal Empty Taxi",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/daily-cabs",
  },
  openGraph: {
    title: "HP Daily Cabs — Empty Return Taxi Seats in Himachal",
    description:
      "Save on one-way hill travel with live empty-return taxis listed directly by verified Himachal drivers — 0% commission.",
    url: "https://hptaxihub.com/daily-cabs",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "HP Daily Cabs — Empty Return Taxi Himachal",
    description:
      "Check live empty-return taxi seats across Himachal Pradesh, Chandigarh & Delhi with direct driver calling.",
  },
};

export default function DailyCabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
