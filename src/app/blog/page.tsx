import type { Metadata } from "next";
import { CITY_TAXI_GUIDES } from "@/data/taxiGuides";
import BlogIndexClient from "./BlogIndexClient";

export const metadata: Metadata = {
  title: `HP Taxi Travel Guides & Himachal Taxi Routes (${CITY_TAXI_GUIDES.length} Destinations)`,
  description: `Explore ${CITY_TAXI_GUIDES.length} HP Taxi travel guides and local Himachal taxi routes across major cities, tehsils, Shakti Peeth temples, valleys, and airports. Book verified yellow-plate cabs directly with 0% commission.`,
  keywords: [
    "HP Taxi Travel Guides",
    "Himachal Taxi Routes",
    "Shimla Manali Dharamshala Mandi Taxi",
    "Himachal Pradesh Taxi Service",
    "Yellow Plate Taxi Himachal",
    "HP Taxi Booking",
  ],
  alternates: {
    canonical: "https://hptaxihub.com/blog",
  },
  openGraph: {
    title: "HP Taxi Travel Guides & Himachal Taxi Routes | HP Taxi Hub",
    description:
      "Direct phone & WhatsApp taxi guides across all 12 Himachal Pradesh districts. 100% verified yellow-plate local drivers, 0% commission.",
    url: "https://hptaxihub.com/blog",
    siteName: "HP Taxi Hub",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "HP Taxi Travel Guides & Himachal Taxi Routes | HP Taxi Hub",
    description:
      "Explore local yellow-plate taxi booking guides for all major towns, temples & valleys in Himachal Pradesh.",
  },
};

export default function BlogPage() {
  return <BlogIndexClient />;
}
