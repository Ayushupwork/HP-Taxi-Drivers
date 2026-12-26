import type { Metadata } from "next";
import FareCalculatorClient from "./FareCalculatorClient";

export const metadata: Metadata = {
  title:
    "Himachal Taxi Fare Calculator (Hill Rate Estimator) | 0% Commission — HP Taxi Drivers",
  description:
    "Check approximate Himachal Pradesh commercial yellow-plate hill taxi fare ranges for Shimla, Manali, Mandi, Dharamshala, Sarkaghat, Chandigarh Airport, PGI, AIIMS Bilaspur, and Delhi. 0% commission — finalize directly with verified local drivers.",
  alternates: {
    canonical: "https://hptaxidriver.com/fare-calculator",
  },
  openGraph: {
    title: "Himachal Hill-Taxi Approximate Fare Estimator — HP Taxi Drivers",
    description:
      "Estimate realistic Himachal hill-taxi fares for Sedan & 6–7 Seater SUVs (One-Way & Round-Trip). Save 30–40% on empty-return Daily Cabs with 0% commission.",
    url: "https://hptaxidriver.com/fare-calculator",
    siteName: "HP Taxi Drivers",
    type: "website",
  },
};

export default function FareCalculatorPage() {
  return <FareCalculatorClient />;
}
