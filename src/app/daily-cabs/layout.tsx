import type { Metadata } from "next";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Chandigarh–Himachal Return Cabs & Daily Seats",
  description:
    "Find live Chandigarh–Himachal empty-return cabs and one-way yellow-plate taxi seats across Shimla, Manali, Mandi, AIIMS Bilaspur & Delhi at 0% commission.",
  keywords: [
    "Chandigarh to Himachal Return Cab",
    "Empty Return Daily Cabs Himachal",
    "HP Daily Cabs",
    "Himachal One Way Taxi",
    "HP Taxi Booking",
    "Yellow Plate Taxi Himachal",
  ],
  alternates: {
    canonical: `${SITE_URL}/daily-cabs`,
  },
  openGraph: {
    title: "Chandigarh–Himachal Return Cabs & Daily Seats | HP Taxi Hub",
    description:
      "Save on one-way hill travel with live Chandigarh–Himachal empty-return taxis listed directly by verified yellow-plate operators — 0% commission.",
    url: `${SITE_URL}/daily-cabs`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Chandigarh–Himachal Empty-Return Daily Cabs — HP Taxi Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chandigarh–Himachal Return Cabs & Daily Seats | HP Taxi Hub",
    description:
      "Check live empty-return taxi seats across Himachal Pradesh, Chandigarh & Delhi with direct operator calling.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const dailyCabsJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Daily Return Cabs",
          item: `${SITE_URL}/daily-cabs`,
        },
      ],
    },
    {
      "@type": "Service",
      name: "Chandigarh–Himachal Empty-Return Daily Cabs",
      serviceType: "One-Way & Empty-Return Taxi Service",
      url: `${SITE_URL}/daily-cabs`,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: [
        { "@type": "State", name: "Himachal Pradesh" },
        { "@type": "City", name: "Chandigarh" },
      ],
    },
  ],
};

export default function DailyCabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dailyCabsJsonLd) }}
      />
      {children}
    </>
  );
}
