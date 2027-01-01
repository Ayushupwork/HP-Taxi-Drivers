import type { Metadata, Viewport } from "next";
import { Outfit, Hind, Dancing_Script } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import FloatingMyCard from "@/components/FloatingMyCard";
import SecurityGuard from "@/components/SecurityGuard";
import WelcomeLanguageModal from "@/components/WelcomeLanguageModal/WelcomeLanguageModal";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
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

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-signature",
  display: "swap",
});

const SITE_URL = "https://taxihub.in";
const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: "Taxi Hub — Himachal Pradesh Yellow-Plate Taxi & Cab Directory",
};

export const viewport: Viewport = {
  themeColor: "#f5c518",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Taxi Hub — Taxi & Cab Service in Himachal Pradesh",
    template: "%s | Taxi Hub",
  },
  description:
    "Book verified yellow-plate Himachal Pradesh taxis & Chandigarh–Himachal empty-return cabs directly via Call or WhatsApp. 0% commission across 12 districts.",
  keywords: [
    "taxi", "cab", "taxi service", "taxi near me", "Taxi Hub", "Himachal taxi service",
    "Shimla taxi", "Mandi taxi", "Bilaspur taxi", "Manali cab", "one way taxi Himachal",
    "Shimla to Chandigarh taxi", "taxihub.in",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Taxi Hub — Himachal Yellow-Plate Taxi & Cab Directory",
    description:
      "Connect directly with verified yellow-plate Himachal Pradesh taxi operators and Chandigarh–Himachal empty-return cabs — 0% commission.",
    url: SITE_URL,
    siteName: "Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Taxi Hub — Himachal Yellow-Plate Taxi & Cab Directory",
    description:
      "Direct Call & WhatsApp with verified Himachal Pradesh yellow-plate cabs & Chandigarh–Himachal empty-return taxis — 0% commission.",
    images: [`${SITE_URL}/opengraph-image`],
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
    apple: "/icons/icon-192x192.png",
  },
  appleWebApp: {
    capable: true,
    title: "Taxi Hub",
    statusBarStyle: "black-translucent",
  },
};

const globalJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Taxi Hub",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/logo.webp`,
      },
      email: "founder@taxihub.in",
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
      "@type": ["LocalBusiness", "AutoRental"],
      "@id": `${SITE_URL}/#localbusiness`,
      name: "Taxi Hub — Himachal Pradesh Yellow-Plate Taxi Directory",
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image`,
      telephone: "+91-8219743301",
      email: "founder@taxihub.in",
      address: {
        "@type": "PostalAddress",
        addressRegion: "Himachal Pradesh",
        addressCountry: "IN",
      },
      areaServed: [
        { "@type": "State", name: "Himachal Pradesh" },
        { "@type": "City", name: "Chandigarh" },
      ],
      parentOrganization: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "TaxiService",
      "@id": `${SITE_URL}/#taxiservice`,
      name: "Taxi Hub",
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image`,
      telephone: "+91-8219743301",
      description:
        "Taxi and cab service directory connecting passengers directly with verified local drivers across Himachal Pradesh, Chandigarh and India.",
      areaServed: ["Himachal Pradesh", "Chandigarh", "India"],
      serviceType: "Taxi and cab service",
      provider: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Taxi Hub",
      url: SITE_URL,
      areaServed: ["Himachal Pradesh", "Chandigarh", "India"],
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
      className={`${outfit.variable} ${hind.variable} ${dancingScript.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
        <LanguageProvider>
          <ServiceWorkerRegistrar />
          <SecurityGuard />
          <WelcomeLanguageModal />
          {children}
          <FloatingMyCard />
        </LanguageProvider>
      </body>
    </html>
  );
}
