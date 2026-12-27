import type { Metadata } from "next";
import { FAQ_ITEMS } from "@/data/faqItems";
import FaqPageClient from "./FaqPageClient";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Himachal Taxi & Return Cab Booking FAQs",
  description:
    "Answers on HP Taxi Hub's 0% commission Himachal Pradesh yellow-plate cab directory, Chandigarh–Himachal empty-return cabs & free local operator listings.",
  keywords: [
    "HP Taxi Hub FAQ",
    "HP Taxi Booking Questions",
    "Himachal Taxi 0 Commission",
    "Yellow Plate Taxi Himachal",
    "Chandigarh to Himachal Return Cab",
  ],
  alternates: {
    canonical: `${SITE_URL}/faq`,
  },
  openGraph: {
    title: "Himachal Taxi & Return Cab Booking FAQs | HP Taxi Hub",
    description:
      "Learn how HP Taxi Hub connects passengers directly with verified yellow-plate Himachal taxi owners with 0% commission.",
    url: `${SITE_URL}/faq`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "HP Taxi Hub Frequently Asked Questions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Himachal Taxi & Return Cab Booking FAQs | HP Taxi Hub",
    description:
      "0% commission Himachal Pradesh taxi booking & free yellow-plate cab listing FAQs.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

export default function FaqPage() {
  const faqJsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question.en,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer.en,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "FAQs",
            item: `${SITE_URL}/faq`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLdGraph) }}
      />
      <FaqPageClient />
    </>
  );
}
