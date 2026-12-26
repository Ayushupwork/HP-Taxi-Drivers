import type { Metadata } from "next";
import { fetchVerifiedDriverById } from "@/lib/supabase";
import DriverDetailClient from "./DriverDetailClient";

type RouteProps = {
  params: Promise<{ id: string }>;
};

const SITE_ORIGIN = "https://hptaxidriver.com";

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { id } = await params;

  try {
    const driver = await fetchVerifiedDriverById(id);
    if (!driver) {
      return {
        title: "Verified Himachal Taxi Driver Profile — HP Taxi Drivers",
        description:
          "Connect directly with verified yellow-plate local taxi drivers across Himachal Pradesh with 0% commission on hptaxidriver.com.",
      };
    }

    const driverName = driver.name.en.trim();
    const plate = (driver.vehicleNumber || "HP Taxi").trim().toUpperCase();
    const cleanTown = driver.location.en.trim().replace(/,+$/, "");
    const districtName = driver.district.en;
    const placeText =
      cleanTown.toLowerCase() === districtName.toLowerCase()
        ? districtName
        : `${cleanTown}, ${districtName}`;
    const vehicleText = `${driver.vehicle.en} (${driver.seats} Seater)`;

    const title = `${driverName} (${plate}) — Taxi in ${placeText} | ${vehicleText}`;
    const description = `Book ${driverName}'s verified yellow-plate taxi (${plate} • ${vehicleText}) in ${placeText}, Himachal Pradesh. Direct Phone Call & WhatsApp — 0% Commission on hptaxidriver.com.`;
    const canonicalUrl = `${SITE_ORIGIN}/drivers/${encodeURIComponent(id)}`;

    const rawImage =
      driver.photo?.startsWith("http")
        ? driver.photo
        : driver.taxiPhotos?.front?.startsWith("http")
        ? driver.taxiPhotos.front
        : `${SITE_ORIGIN}/images/logo.webp`;

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        siteName: "HP Taxi Drivers",
        type: "profile",
        images: [
          {
            url: rawImage,
            alt: `${driverName} — ${plate} (${vehicleText})`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [rawImage],
      },
    };
  } catch {
    return {
      title: "Verified Himachal Taxi Driver — HP Taxi Drivers",
      description:
        "Direct phone & WhatsApp contacts of verified yellow-plate taxi drivers across Himachal Pradesh — 0% commission.",
    };
  }
}

export default async function DriverDetailPage({ params }: RouteProps) {
  const { id } = await params;
  let initialDriver = null;
  try {
    initialDriver = await fetchVerifiedDriverById(id);
  } catch {
    initialDriver = null;
  }

  return <DriverDetailClient driverId={id} initialDriver={initialDriver} />;
}
