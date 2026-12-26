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
      title: "City Taxi Guide Not Found — HP Taxi Drivers",
    };
  }

  const canonicalUrl = `https://hptaxidriver.com/blog/${guide.slug}`;

  return {
    title: `${guide.seoTitle} — HP Taxi Drivers`,
    description: guide.seoDescription,
    keywords: guide.seoKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${guide.seoTitle} — HP Taxi Drivers`,
      description: guide.seoDescription,
      url: canonicalUrl,
      siteName: "HP Taxi Drivers",
      type: "article",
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

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.seoTitle,
    description: guide.seoDescription,
    author: {
      "@type": "Organization",
      name: "HP Taxi Drivers",
      url: "https://hptaxidriver.com",
    },
    publisher: {
      "@type": "Organization",
      name: "HP Taxi Drivers",
      url: "https://hptaxidriver.com",
    },
    mainEntityOfPage: `https://hptaxidriver.com/blog/${guide.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <BlogGuideClient guide={guide} relatedGuides={relatedGuides} />
    </>
  );
}
