import type { Metadata } from "next";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Contact Support & Himachal Cab Listing Help",
  description:
    "Contact HP Taxi Hub for yellow-plate cab verification, listing updates, or Himachal Pradesh taxi support. Call +91-8219743301 or email founder@hptaxihub.com.",
  keywords: [
    "Contact HP Taxi Hub",
    "HP Taxi Support",
    "Himachal Taxi Listing Help",
    "hptaxihub.com contact",
  ],
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: "Contact Support & Himachal Cab Listing Help | HP Taxi Hub",
    description:
      "Reach HP Taxi Hub directly for verified yellow-plate taxi listing support or Himachal travel inquiries.",
    url: `${SITE_URL}/contact`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Contact HP Taxi Hub Support",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Support & Himachal Cab Listing Help | HP Taxi Hub",
    description:
      "Call +91-8219743301 or email founder@hptaxihub.com for HP Taxi Hub support.",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const contactBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Contact",
      item: `${SITE_URL}/contact`,
    },
  ],
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactBreadcrumbJsonLd),
        }}
      />
      {children}
    </>
  );
}
