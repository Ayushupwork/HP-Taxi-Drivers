import type { Metadata, Viewport } from "next";
import { Outfit, Hind, Dancing_Script } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageContext";
import FloatingMyCard from "@/components/FloatingMyCard";
import SecurityGuard from "@/components/SecurityGuard";
import WelcomeLanguageModal from "@/components/WelcomeLanguageModal/WelcomeLanguageModal";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import InstallAppButton from "@/components/InstallAppButton/InstallAppButton";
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
  alt: "HP Taxi Hub — Himachal Pradesh Yellow-Plate Taxi & Cab Directory",
};

export const viewport: Viewport = {
  themeColor: "#f5c518",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HP Taxi Hub — Himachal Yellow-Plate Taxi & Cab Directory",
    template: "%s | HP Taxi Hub",
  },
  description:
    "Book verified yellow-plate Himachal Pradesh taxis & Chandigarh–Himachal empty-return cabs directly via Call or WhatsApp. 0% commission across 12 districts.",
  keywords: [
    "HP Taxi",
    "HP Taxi Hub",
    "Himachal Pradesh Taxi Service",
    "Yellow Plate Cab Directory Himachal",
    "Chandigarh to Himachal Return Cab",
    "HP Taxi Number",
    "HP Taxi Booking",
    "Shimla Manali Dharamshala Mandi Taxi",
    "Empty Return Daily Cabs Himachal",
    "taxihub.in",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "HP Taxi Hub — Himachal Yellow-Plate Taxi & Cab Directory",
    description:
      "Connect directly with verified yellow-plate Himachal Pradesh taxi operators and Chandigarh–Himachal empty-return cabs — 0% commission.",
    url: SITE_URL,
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "HP Taxi Hub — Himachal Yellow-Plate Taxi & Cab Directory",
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
    title: "HP Taxi Hub",
    statusBarStyle: "black-translucent",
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
      name: "HP Taxi Hub — Himachal Pradesh Yellow-Plate Taxi Directory",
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
          <InstallAppButton variant="floating" />
          <FloatingMyCard />
        </LanguageProvider>
      </body>
    </html>
  );
}
