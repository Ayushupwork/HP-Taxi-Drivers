import type { Metadata } from "next";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Verified Himachal Taxi Directory by District",
  description:
    "Search verified yellow-plate Himachal Pradesh taxi numbers across all 12 districts — Shimla, Manali, Mandi, Dharamshala & more. Direct call, 0% commission.",
  keywords: [
    "HP Taxi Number",
    "Verified Himachal Taxi Directory",
    "Himachal Pradesh Taxi Service",
    "HP Taxi Booking",
    "Yellow Plate Taxi Himachal",
    "Shimla Manali Dharamshala Mandi Taxi",
  ],
  alternates: {
    canonical: `${SITE_URL}/drivers`,
  },
  openGraph: {
    title: "Verified Himachal Taxi Directory by District | HP Taxi Hub",
    description:
      "Search verified yellow-plate Himachal Pradesh taxi operators by district, town, or vehicle type. Direct Call & WhatsApp with 0% commission.",
    url: `${SITE_URL}/drivers`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Verified Himachal Pradesh Yellow-Plate Taxi Directory — HP Taxi Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Verified Himachal Taxi Directory by District | HP Taxi Hub",
    description:
      "Direct phone & WhatsApp contacts of verified yellow-plate taxi operators across all 12 districts of Himachal Pradesh.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const driversJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Verified Taxi Directory",
          item: `${SITE_URL}/drivers`,
        },
      ],
    },
    {
      "@type": "Service",
      name: "Himachal Pradesh Verified Yellow-Plate Taxi Directory",
      serviceType: "Taxi Directory & Direct Cab Booking",
      url: `${SITE_URL}/drivers`,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "State", name: "Himachal Pradesh" },
    },
  ],
};

export default function DriversLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(driversJsonLd) }}
      />
      {children}
    </>
  );
}
