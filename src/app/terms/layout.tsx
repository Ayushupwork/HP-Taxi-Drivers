import type { Metadata } from "next";

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  title: "Terms & Conditions for Taxi Directory",
  description:
    "Read the terms and conditions for using HP Taxi Hub (hptaxihub.com), Himachal Pradesh's direct 0% commission yellow-plate taxi and cab directory.",
  keywords: [
    "HP Taxi Hub Terms",
    "Himachal Taxi Directory Guidelines",
    "hptaxihub.com terms",
  ],
  alternates: {
    canonical: `${SITE_URL}/terms`,
  },
  openGraph: {
    title: "Terms & Conditions for Taxi Directory | HP Taxi Hub",
    description:
      "Usage guidelines for passengers and verified yellow-plate taxi operators on HP Taxi Hub.",
    url: `${SITE_URL}/terms`,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Terms & Conditions — HP Taxi Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms & Conditions for Taxi Directory | HP Taxi Hub",
    description:
      "Platform terms and guidelines for HP Taxi Hub (hptaxihub.com).",
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const termsBreadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: "Terms & Conditions",
      item: `${SITE_URL}/terms`,
    },
  ],
};

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(termsBreadcrumbJsonLd),
        }}
      />
      {children}
    </>
  );
}
