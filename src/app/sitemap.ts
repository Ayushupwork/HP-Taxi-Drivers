import type { MetadataRoute } from "next";
import { CITY_TAXI_GUIDES } from "@/data/taxiGuides";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const SITE_URL = "https://hptaxidriver.com";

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
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/daily-cabs`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/fare-calculator`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/travel-help`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/signup`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/login`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const blogGuideRoutes: MetadataRoute.Sitemap = CITY_TAXI_GUIDES.map(
    (guide) => ({
      url: `${SITE_URL}/blog/${guide.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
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

  return [...staticRoutes, ...blogGuideRoutes, ...driverRoutes];
}
