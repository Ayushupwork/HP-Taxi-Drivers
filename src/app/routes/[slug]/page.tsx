import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  TAXI_ROUTE_GUIDES,
  getRouteGuideBySlug,
} from "@/data/routeGuides";
import {
  fetchVerifiedDrivers,
  fetchOpenDailyCabs,
  type SupabaseDailyCabRow,
} from "@/lib/supabase";
import { TOP_DRIVERS, type Driver } from "@/data/drivers";
import RouteGuideClient from "./RouteGuideClient";

const SITE_URL = "https://hptaxihub.com";

export const revalidate = 300;

type RouteProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return TAXI_ROUTE_GUIDES.map((route) => ({
    slug: route.slug,
  }));
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const route = getRouteGuideBySlug(slug);

  if (!route) {
    return {
      title: "Himachal Taxi Route Not Found",
    };
  }

  const canonicalUrl = `${SITE_URL}/routes/${route.slug}`;
  const rawTitle = `${route.title} & Return Cabs`;
  const title = rawTitle.length <= 45 ? rawTitle : route.title.slice(0, 45);
  const description = `${route.from} to ${route.to} (~${route.distanceKm} km, ${route.durationHrs}) verified yellow-plate Himachal taxis & empty-return cabs. Direct Call & WhatsApp — 0% commission.`;

  return {
    title,
    description:
      description.length <= 160
        ? description
        : `${description.slice(0, 157).trim()}...`,
    keywords: route.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | HP Taxi Hub`,
      description,
      url: canonicalUrl,
      siteName: "HP Taxi Hub",
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: `${SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${route.title} — HP Taxi Hub`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | HP Taxi Hub`,
      description,
      images: [`${SITE_URL}/opengraph-image`],
    },
  };
}

export default async function RouteGuidePage({ params }: RouteProps) {
  const { slug } = await params;
  const route = getRouteGuideBySlug(slug);

  if (!route) {
    notFound();
  }

  // Fetch matching verified drivers (using PUBLIC_DRIVER_COLUMNS) and live open Daily Cabs
  let allDrivers: Driver[] = TOP_DRIVERS;
  let allOpenCabs: SupabaseDailyCabRow[] = [];

  try {
    const [driversRes, cabsRes] = await Promise.all([
      fetchVerifiedDrivers(true),
      fetchOpenDailyCabs(true),
    ]);
    if (driversRes.length > 0) allDrivers = driversRes;
    allOpenCabs = cabsRes;
  } catch {
    allDrivers = TOP_DRIVERS;
    allOpenCabs = [];
  }

  const districtSet = new Set(
    route.relatedDistricts.map((d) => d.toLowerCase())
  );
  const primaryDrivers = allDrivers.filter((d) =>
    districtSet.has(d.district.en.toLowerCase())
  );
  const matchingDrivers = (
    primaryDrivers.length > 0 ? primaryDrivers : allDrivers
  ).slice(0, 6);

  const fromTokens = route.from.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const toTokens = route.to.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const matchingCabs = allOpenCabs
    .filter((cab) => {
      const f = (cab.from_location || "").toLowerCase();
      const t = (cab.to_location || "").toLowerCase();
      const matchesFrom = fromTokens.some((tok) => f.includes(tok) || t.includes(tok));
      const matchesTo = toTokens.some((tok) => t.includes(tok) || f.includes(tok));
      return matchesFrom || matchesTo;
    })
    .slice(0, 4);

  const relatedRoutes = TAXI_ROUTE_GUIDES.filter(
    (r) =>
      r.slug !== route.slug &&
      (r.category === route.category ||
        r.relatedDistricts.some((d) => districtSet.has(d.toLowerCase())))
  ).slice(0, 6);

  const canonicalUrl = `${SITE_URL}/routes/${route.slug}`;

  const routeJsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `${route.title} — Direct Yellow-Plate Taxi & Return Cabs`,
        serviceType: "Outstation & Return Taxi Service",
        url: canonicalUrl,
        description: `Direct yellow-plate taxi service from ${route.from} to ${route.to} (${route.distanceKm} km, ${route.durationHrs}) with 0% commission.`,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [
          { "@type": "Place", name: route.from },
          { "@type": "Place", name: route.to },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Verified Taxi Directory",
            item: `${SITE_URL}/drivers`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: route.title,
            item: canonicalUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: route.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(routeJsonLdGraph) }}
      />
      <RouteGuideClient
        route={route}
        matchingDrivers={matchingDrivers}
        matchingCabs={matchingCabs}
        relatedRoutes={relatedRoutes}
      />
    </>
  );
}
