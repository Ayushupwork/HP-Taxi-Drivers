import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HP Taxi Numbers — Verified Himachal Taxi Drivers by District",
  description:
    "Browse verified HP Taxi numbers across all 12 districts of Himachal Pradesh — Shimla, Manali, Mandi, Dharamshala, Sarkaghat, Kullu, Kangra, Hamirpur, Bilaspur, Una, Solan & Chamba. Direct call & WhatsApp, 0% commission.",
  keywords: [
    "HP Taxi Number",
    "Verified Himachal Taxi Drivers",
    "Himachal Pradesh Taxi Service",
    "HP Taxi Booking",
    "Yellow Plate Taxi Himachal",
    "Shimla Manali Dharamshala Mandi Taxi",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/drivers",
  },
  openGraph: {
    title: "HP Taxi Numbers — Verified Himachal Taxi Drivers by District",
    description:
      "Search verified yellow-plate HP Taxi drivers by district, town, or vehicle type. Direct Call & WhatsApp with 0% commission.",
    url: "https://hptaxihub.com/drivers",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "HP Taxi Numbers — Verified Himachal Taxi Drivers",
    description:
      "Direct phone & WhatsApp contacts of verified yellow-plate taxi drivers across all 12 districts of Himachal Pradesh.",
  },
};

export default function DriversLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
