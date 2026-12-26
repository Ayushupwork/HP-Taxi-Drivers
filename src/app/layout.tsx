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

export const metadata: Metadata = {
  title: "HP Taxi Drivers | Trusted Local Taxi Directory Across Himachal Pradesh",
  description:
    "Find verified local taxi drivers across all 12 districts of Himachal Pradesh — Mandi, Sarkaghat, Shimla, Kullu, Manali, Dharamshala & more. Direct call, zero commission.",
  icons: {
    icon: "/images/logo.webp",
  },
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
        <LanguageProvider>
          {children}
          <FloatingMyCard />
        </LanguageProvider>
      </body>
    </html>
  );
}
