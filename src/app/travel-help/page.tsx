import type { Metadata } from "next";
import TravelHelpClient from "./TravelHelpClient";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Himachal Road Helpline & Atal Tunnel Guide",
  description:
    "Official Himachal Pradesh highway & emergency numbers (112, 108, 1077, 1033), Atal Tunnel & Mandi–Kullu NH guidance, plus snow & monsoon cab safety tips.",
  keywords: [
    "Himachal Road Helpline",
    "Atal Tunnel Helpline Numbers",
    "Himachal Highway Numbers",
    "112 108 1077 Himachal Pradesh",
    "Mandi Kullu NH Highway Status",
    "HP Taxi Hub Travel Safety",
  ],
  alternates: {
    canonical: `${SITE_URL}/travel-help`,
  },
  openGraph: {
    title: "Himachal Road Helpline & Atal Tunnel Guide | HP Taxi Hub",
    description:
      "1-tap emergency numbers (112, 108, 1077, 1033), Atal Tunnel & Mandi–Kullu NH highway guidance, and snow/monsoon safety tips for Himachal travelers.",
    url: `${SITE_URL}/travel-help`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Himachal Road Helpline & Travel Safety — HP Taxi Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Himachal Road Helpline & Atal Tunnel Guide | HP Taxi Hub",
    description:
      "Official Himachal emergency & highway control room numbers (112, 108, 1077, 1033) plus Atal Tunnel travel safety guide.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const travelHelpBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Himachal Travel Help",
      item: `${SITE_URL}/travel-help`,
    },
  ],
};

export default function TravelHelpPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(travelHelpBreadcrumbJsonLd),
        }}
      />
      <TravelHelpClient />
    </>
  );
}
