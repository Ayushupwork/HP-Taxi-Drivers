import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions — HP Taxi Hub Directory Guidelines",
  description:
    "Read the platform terms and conditions for using HP Taxi Hub (hptaxihub.com), Himachal Pradesh's direct 0% commission local taxi directory.",
  keywords: [
    "HP Taxi Hub Terms",
    "Himachal Taxi Directory Guidelines",
    "hptaxihub.com terms",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/terms",
  },
  openGraph: {
    title: "Terms & Conditions — HP Taxi Hub",
    description:
      "Usage guidelines for passengers and verified yellow-plate taxi drivers on HP Taxi Hub.",
    url: "https://hptaxihub.com/terms",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: "Terms & Conditions — HP Taxi Hub",
    description:
      "Platform terms and guidelines for HP Taxi Hub (hptaxihub.com).",
  },
};

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
