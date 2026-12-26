import type { Metadata } from "next";
import { CITY_TAXI_GUIDES } from "@/data/taxiGuides";
import BlogIndexClient from "./BlogIndexClient";

export const metadata: Metadata = {
  title: `Himachal Taxi Blog, Temple & City Guides (${CITY_TAXI_GUIDES.length} Destinations) — HP Taxi Drivers`,
  description: `Explore ${CITY_TAXI_GUIDES.length} local taxi booking guides across Himachal Pradesh's major cities, tehsils, Shakti Peeth temples, valleys, and airports. Book verified yellow-plate cabs directly with 0% commission.`,
  alternates: {
    canonical: "https://hptaxidriver.com/blog",
  },
  openGraph: {
    title: "Himachal Taxi Blog & City Guides — HP Taxi Drivers",
    description:
      "Direct phone & WhatsApp taxi guides across all 12 Himachal Pradesh districts. 100% verified yellow-plate local drivers, 0% commission.",
    url: "https://hptaxidriver.com/blog",
    siteName: "HP Taxi Drivers",
    type: "website",
  },
};

export default function BlogPage() {
  return <BlogIndexClient />;
}
