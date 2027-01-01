import type { MetadataRoute } from "next";
import { CITY_TAXI_GUIDES } from "@/data/taxiGuides";
import { TAXI_ROUTE_GUIDES } from "@/data/routeGuides";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const SITE_URL = "https://taxihub.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/drivers`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/daily-cabs`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/travel-help`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const routeGuideRoutes: MetadataRoute.Sitemap = TAXI_ROUTE_GUIDES.map(
    (route) => ({
      url: `${SITE_URL}/routes/${route.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    })
  );

  const seoLandingRoutes: MetadataRoute.Sitemap = SEO_LANDING_PAGES.map((p) => ({
    url: `${SITE_URL}/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const blogGuideRoutes: MetadataRoute.Sitemap = CITY_TAXI_GUIDES.map(
    (guide) => ({
      url: `${SITE_URL}/blog/${guide.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  let driverRoutes: MetadataRoute.Sitemap = [];
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("drivers")
        .select("id, created_at")
        .eq("is_verified", true)
        .limit(1000);

      if (!error && Array.isArray(data)) {
        driverRoutes = data
          .filter((row) => row && row.id !== null && row.id !== undefined)
          .map((row) => {
            const parsedDate = row.created_at
              ? new Date(String(row.created_at))
              : now;
            const validDate = Number.isNaN(parsedDate.getTime())
              ? now
              : parsedDate;
            return {
              url: `${SITE_URL}/drivers/${encodeURIComponent(String(row.id))}`,
              lastModified: validDate,
              changeFrequency: "weekly" as const,
              priority: 0.8,
            };
          });
      }
    } catch {
      // Safe fallback so builds and crawls never fail if Supabase is unreachable
      driverRoutes = [];
    }
  }

  return [...staticRoutes, ...seoLandingRoutes, ...routeGuideRoutes, ...blogGuideRoutes, ...driverRoutes];
}
