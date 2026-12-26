import type { Metadata } from "next";
import { Outfit, Hind } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import FloatingMyCard from "@/components/FloatingMyCard";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const hind = Hind({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const SITE_URL = "https://hptaxihub.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HP Taxi Hub | Direct HP Taxi & Himachal Cab Directory (0% Commission)",
    template: "%s | HP Taxi Hub",
  },
  description:
    "Book verified HP Taxi and Himachal Taxi operators across all 12 districts with direct call & WhatsApp — 0% commission. Find local yellow-plate cabs and empty-return Daily Cabs in Shimla, Manali, Mandi, Dharamshala, Sarkaghat & more.",
  keywords: [
    "HP Taxi",
    "HP Taxi Hub",
    "Himachal Taxi",
    "Himachal Pradesh Taxi Service",
    "HP Taxi Number",
    "HP Taxi Booking",
    "Shimla Manali Dharamshala Mandi Taxi",
    "Empty Return Daily Cabs Himachal",
    "Yellow Plate Taxi Himachal",
    "hptaxihub.com",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "HP Taxi Hub | Direct HP Taxi & Himachal Cab Directory (0% Commission)",
    description:
      "Connect directly with verified yellow-plate HP Taxi drivers and empty-return Daily Cabs across all 12 districts of Himachal Pradesh — 0% commission.",
    url: SITE_URL,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "HP Taxi Hub | Direct HP Taxi & Himachal Cab Directory (0% Commission)",
    description:
      "Direct Call & WhatsApp with verified Himachal Pradesh yellow-plate taxi drivers & empty-return Daily Cabs — 0% commission.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/images/logo.webp",
  },
};

const globalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "HP Taxi Hub",
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo.webp`,
      email: "founder@hptaxihub.com",
      telephone: "+91-8219743301",
      address: {
        "@type": "PostalAddress",
        addressRegion: "Himachal Pradesh",
        addressCountry: "IN",
      },
      areaServed: {
        "@type": "State",
        name: "Himachal Pradesh",
      },
      sameAs: [SITE_URL],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "HP Taxi Hub",
      url: SITE_URL,
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/drivers?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-lang="en"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${hind.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
        <LanguageProvider>
          {children}
          <FloatingMyCard />
        </LanguageProvider>
      </body>
    </html>
  );
}
