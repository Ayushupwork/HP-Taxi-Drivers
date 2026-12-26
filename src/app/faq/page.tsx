import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/components/FaqSection";
import FaqPageClient from "./FaqPageClient";

export const metadata: Metadata = {
  title:
    "Frequently Asked Questions (FAQ) | 0% Commission Himachal Taxi Directory — HP Taxi Drivers",
  description:
    "Answers to common questions about HP Taxi Drivers (hptaxidriver.com): 100% free registration for Himachal taxi drivers for the first 3–6 months, 0% booking commission, Daily Cabs, and yellow-plate verification.",
  alternates: {
    canonical: "https://hptaxidriver.com/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions — HP Taxi Drivers",
    description:
      "Learn how HP Taxi Drivers connects passengers directly with verified yellow-plate Himachal taxi owners with 0% commission.",
    url: "https://hptaxidriver.com/faq",
    siteName: "HP Taxi Drivers",
    type: "website",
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
