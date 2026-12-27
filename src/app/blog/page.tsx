import type { Metadata } from "next";
import { CITY_TAXI_GUIDES } from "@/data/taxiGuides";
import BlogIndexClient from "./BlogIndexClient";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Himachal Taxi Travel Guides & Cab Routes",
  description: `Explore ${CITY_TAXI_GUIDES.length} Himachal Pradesh taxi guides, yellow-plate cab routes & Chandigarh–Himachal return cab tips for Shimla, Manali, Mandi & temples.`,
  keywords: [
    "HP Taxi Travel Guides",
    "Himachal Taxi Routes",
    "Shimla Manali Dharamshala Mandi Taxi",
    "Himachal Pradesh Taxi Service",
    "Yellow Plate Taxi Himachal",
    "Chandigarh to Himachal Return Cab",
  ],
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: "Himachal Taxi Travel Guides & Cab Routes | HP Taxi Hub",
    description:
      "Direct phone & WhatsApp taxi guides across all 12 Himachal Pradesh districts. 100% verified yellow-plate local operators, 0% commission.",
    url: `${SITE_URL}/blog`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Himachal Pradesh Taxi Travel Guides & Cab Routes — HP Taxi Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Himachal Taxi Travel Guides & Cab Routes | HP Taxi Hub",
    description:
      "Explore local yellow-plate taxi booking guides for all major towns, temples & valleys in Himachal Pradesh.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const blogIndexJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Himachal Pradesh Taxi Travel Guides & Cab Routes",
      url: `${SITE_URL}/blog`,
      description: `Comprehensive yellow-plate taxi booking guides across ${CITY_TAXI_GUIDES.length} Himachal Pradesh destinations.`,
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Taxi Travel Guides",
          item: `${SITE_URL}/blog`,
        },
      ],
    },
  ],
};

export default function BlogPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogIndexJsonLd) }}
      />
      <BlogIndexClient />
    </>
  );
}
