import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CITY_TAXI_GUIDES, getTaxiGuideBySlug } from "@/data/taxiGuides";
import BlogGuideClient from "./BlogGuideClient";

type RouteProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return CITY_TAXI_GUIDES.map((guide) => ({
    slug: guide.slug,
  }));
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getTaxiGuideBySlug(slug);

  if (!guide) {
    return {
      title: "City Taxi Guide Not Found",
    };
  }

  const canonicalUrl = `https://hptaxihub.com/blog/${guide.slug}`;

  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    keywords: guide.seoKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${guide.seoTitle} | HP Taxi Hub`,
      description: guide.seoDescription,
      url: canonicalUrl,
      siteName: "HP Taxi Hub",
      type: "article",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: `${guide.seoTitle} | HP Taxi Hub`,
      description: guide.seoDescription,
    },
  };
}

export default async function CityTaxiGuidePage({ params }: RouteProps) {
  const { slug } = await params;
  const guide = getTaxiGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  const sameDistrictOrCat = CITY_TAXI_GUIDES.filter(
    (g) =>
      g.slug !== guide.slug &&
      (g.district.en === guide.district.en || g.category === guide.category)
  );
  const fallbackOthers = CITY_TAXI_GUIDES.filter(
    (g) =>
      g.slug !== guide.slug &&
      g.district.en !== guide.district.en &&
      g.category !== guide.category
  );
  const relatedGuides = [...sameDistrictOrCat, ...fallbackOthers].slice(0, 4);

  const canonicalUrl = `https://hptaxihub.com/blog/${guide.slug}`;

  const jsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.seoTitle,
        description: guide.seoDescription,
        author: {
          "@type": "Organization",
          name: "HP Taxi Hub",
          url: "https://hptaxihub.com",
        },
        publisher: {
          "@type": "Organization",
          name: "HP Taxi Hub",
          url: "https://hptaxihub.com",
          logo: {
            "@type": "ImageObject",
            url: "https://hptaxihub.com/images/logo.webp",
          },
        },
        mainEntityOfPage: canonicalUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://hptaxihub.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "HP Taxi Travel Guides",
            item: "https://hptaxihub.com/blog",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: guide.seoTitle,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />
      <BlogGuideClient guide={guide} relatedGuides={relatedGuides} />
    </>
  );
}
