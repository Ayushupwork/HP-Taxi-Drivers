import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About HP Taxi Hub — Direct 0% Commission Himachal Taxi Network",
  description:
    "Learn why Ayush Thakur built HP Taxi Hub (hptaxihub.com): connecting every Himachal Pradesh village, town, and traveler directly with verified local yellow-plate taxi drivers with zero middlemen.",
  keywords: [
    "HP Taxi Hub",
    "About HP Taxi Hub",
    "Himachal Taxi Directory",
    "0 Commission Taxi Himachal",
    "Ayush Thakur HP Taxi Hub",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/about",
  },
  openGraph: {
    title: "About HP Taxi Hub — Himachal's Direct Taxi Directory",
    description:
      "Built in Himachal Pradesh to connect passengers directly with trusted local yellow-plate taxi drivers across all 12 districts.",
    url: "https://hptaxihub.com/about",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "About HP Taxi Hub — Himachal's Direct Taxi Directory",
    description:
      "Direct phone & WhatsApp contacts of verified Himachal Pradesh taxi owners with 0% commission.",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
