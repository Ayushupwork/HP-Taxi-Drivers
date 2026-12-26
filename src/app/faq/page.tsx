import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/data/faqItems";
import FaqPageClient from "./FaqPageClient";

export const metadata: Metadata = {
  title: "FAQ — 0% Commission HP Taxi & Himachal Cab Directory",
  description:
    "Answers to common questions about HP Taxi Hub (hptaxihub.com): 100% free registration for Himachal taxi drivers for the first 3–6 months, 0% booking commission, empty-return Daily Cabs, and yellow-plate verification.",
  keywords: [
    "HP Taxi Hub FAQ",
    "HP Taxi Booking Questions",
    "Himachal Taxi 0 Commission",
    "Yellow Plate Taxi Himachal",
    "Empty Return Daily Cabs Himachal",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions | HP Taxi Hub",
    description:
      "Learn how HP Taxi Hub connects passengers directly with verified yellow-plate Himachal taxi owners with 0% commission.",
    url: "https://hptaxihub.com/faq",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Frequently Asked Questions | HP Taxi Hub",
    description:
      "0% commission Himachal Pradesh taxi booking & free driver registration FAQs.",
  },
};

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question.en,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer.en,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqPageClient />
    </>
  );
}
