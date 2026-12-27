import type { Metadata } from "next";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Privacy Policy — Himachal Taxi Directory",
  description:
    "Read the HP Taxi Hub (hptaxihub.com) privacy policy covering voluntarily listed Himachal Pradesh yellow-plate cab contacts and passenger privacy.",
  keywords: [
    "HP Taxi Hub Privacy Policy",
    "hptaxihub.com privacy",
    "Himachal Taxi Directory privacy",
  ],
  alternates: {
    canonical: `${SITE_URL}/privacy`,
  },
  openGraph: {
    title: "Privacy Policy — Himachal Taxi Directory | HP Taxi Hub",
    description:
      "How HP Taxi Hub protects passenger privacy and displays verified yellow-plate operator contact information.",
    url: `${SITE_URL}/privacy`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Privacy Policy — HP Taxi Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — Himachal Taxi Directory | HP Taxi Hub",
    description:
      "Privacy policy for passengers and yellow-plate taxi operators on HP Taxi Hub (hptaxihub.com).",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const privacyBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Privacy Policy",
      item: `${SITE_URL}/privacy`,
    },
  ],
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(privacyBreadcrumbJsonLd),
        }}
      />
      {children}
    </>
  );
}
