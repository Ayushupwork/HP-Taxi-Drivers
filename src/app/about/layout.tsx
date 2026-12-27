import type { Metadata } from "next";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "About Himachal's 0% Commission Cab Directory",
  description:
    "Discover how HP Taxi Hub connects passengers across all 12 Himachal Pradesh districts directly with verified local yellow-plate cab owners at 0% commission.",
  keywords: [
    "HP Taxi Hub",
    "About HP Taxi Hub",
    "Himachal Taxi Directory",
    "0 Commission Taxi Himachal",
    "Ayush Thakur HP Taxi Hub",
  ],
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About Himachal's 0% Commission Cab Directory | HP Taxi Hub",
    description:
      "Built in Himachal Pradesh to connect passengers directly with trusted local yellow-plate taxi owners across all 12 districts.",
    url: `${SITE_URL}/about`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "About HP Taxi Hub — Himachal Pradesh Yellow-Plate Taxi Directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Himachal's 0% Commission Cab Directory | HP Taxi Hub",
    description:
      "Direct phone & WhatsApp contacts of verified Himachal Pradesh yellow-plate taxi owners with 0% commission.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const aboutBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about` },
  ],
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutBreadcrumbJsonLd) }}
      />
      {children}
    </>
  );
}
