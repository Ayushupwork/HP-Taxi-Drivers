import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact HP Taxi Hub — Support & Himachal Taxi Listing Help",
  description:
    "Contact HP Taxi Hub (hptaxihub.com) for driver profile verification, taxi listing updates, passenger assistance, or feedback. Call +91-8219743301 or email founder@hptaxihub.com.",
  keywords: [
    "Contact HP Taxi Hub",
    "HP Taxi Support",
    "Himachal Taxi Listing Help",
    "hptaxihub.com contact",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/contact",
  },
  openGraph: {
    title: "Contact HP Taxi Hub — Direct Support",
    description:
      "Reach HP Taxi Hub directly for verified yellow-plate taxi listing support or Himachal travel inquiries.",
    url: "https://hptaxihub.com/contact",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact HP Taxi Hub — Direct Support",
    description:
      "Call +91-8219743301 or email founder@hptaxihub.com for HP Taxi Hub support.",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
