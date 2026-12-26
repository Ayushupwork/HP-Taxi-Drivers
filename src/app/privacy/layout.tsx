import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — HP Taxi Hub",
  description:
    "Read the HP Taxi Hub (hptaxihub.com) privacy policy covering voluntarily listed commercial taxi driver contact details and passenger privacy.",
  keywords: [
    "HP Taxi Hub Privacy Policy",
    "hptaxihub.com privacy",
    "Himachal Taxi Directory privacy",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/privacy",
  },
  openGraph: {
    title: "Privacy Policy — HP Taxi Hub",
    description:
      "How HP Taxi Hub protects passenger privacy and displays verified driver contact information.",
    url: "https://hptaxihub.com/privacy",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy — HP Taxi Hub",
    description:
      "Privacy policy for passengers and drivers on HP Taxi Hub (hptaxihub.com).",
  },
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
