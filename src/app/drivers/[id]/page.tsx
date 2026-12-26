import type { Metadata } from "next";
import { fetchVerifiedDriverById } from "@/lib/supabase";
import DriverDetailClient from "./DriverDetailClient";

type RouteProps = {
  params: Promise<{ id: string }>;
};

const SITE_ORIGIN = "https://hptaxihub.com";

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { id } = await params;

  try {
    const driver = await fetchVerifiedDriverById(id);
    if (!driver) {
      return {
        title: "Verified HP Taxi Driver Profile",
        description:
          "Connect directly with verified yellow-plate local taxi drivers across Himachal Pradesh with 0% commission on hptaxihub.com.",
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
    const description = `Book ${driverName}'s verified yellow-plate HP Taxi (${plate} • ${vehicleText}) in ${placeText}, Himachal Pradesh. Direct Phone Call & WhatsApp — 0% Commission on hptaxihub.com.`;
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
      keywords: [
        `${driverName} taxi`,
        `taxi in ${cleanTown}`,
        `taxi in ${districtName}`,
        `${districtName} HP Taxi Number`,
        plate,
        "Yellow Plate Taxi Himachal",
        "HP Taxi Hub",
      ],
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title: `${title} | HP Taxi Hub`,
        description,
        url: canonicalUrl,
        siteName: "HP Taxi Hub",
        type: "profile",
        locale: "en_IN",
        images: [
          {
            url: rawImage,
            alt: `${driverName} — ${plate} (${vehicleText})`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | HP Taxi Hub`,
        description,
        images: [rawImage],
      },
    };
  } catch {
    return {
      title: "Verified HP Taxi Driver",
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

  const taxiServiceJsonLd = initialDriver
    ? {
        "@context": "https://schema.org",
        "@type": "TaxiService",
        name: `${initialDriver.name.en} — ${initialDriver.vehicle.en} (${initialDriver.vehicleNumber || "HP Taxi"})`,
        url: `${SITE_ORIGIN}/drivers/${encodeURIComponent(id)}`,
        description: `Verified yellow-plate Himachal Pradesh taxi operator based in ${initialDriver.location.en}, ${initialDriver.district.en}. Direct call & WhatsApp booking with 0% commission.`,
        image:
          initialDriver.photo?.startsWith("http")
            ? initialDriver.photo
            : initialDriver.taxiPhotos?.front?.startsWith("http")
            ? initialDriver.taxiPhotos.front
            : `${SITE_ORIGIN}/opengraph-image`,
        telephone: initialDriver.phone ? `+91${initialDriver.phone.replace(/\D/g, "").slice(-10)}` : undefined,
        address: {
          "@type": "PostalAddress",
          addressLocality: initialDriver.location.en,
          addressRegion: "Himachal Pradesh",
          addressCountry: "IN",
        },
        areaServed: {
          "@type": "AdministrativeArea",
          name: `${initialDriver.district.en}, Himachal Pradesh`,
        },
        provider: {
          "@type": "Person",
          name: initialDriver.name.en,
          image: initialDriver.photo?.startsWith("http")
            ? initialDriver.photo
            : undefined,
        },
        availableChannel: {
          "@type": "ServiceChannel",
          serviceUrl: `${SITE_ORIGIN}/drivers/${encodeURIComponent(id)}`,
        },
      }
    : null;

  return (
    <>
      {taxiServiceJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(taxiServiceJsonLd),
          }}
        />
      )}
      <DriverDetailClient driverId={id} initialDriver={initialDriver} />
    </>
  );
}
