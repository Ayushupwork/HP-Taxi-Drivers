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

function buildConciseGuideTitle(rawTitle: string): string {
  const lead = rawTitle.split("|")[0].trim();
  if (lead.length + " — Local Cabs".length <= 45) {
    return `${lead} — Local Cabs`;
  }
  if (lead.length <= 45) {
    return lead;
  }
  const cut = lead.slice(0, 44);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > 20 ? cut.slice(0, lastSpace) : cut}…`;
}

function buildConciseGuideDescription(rawDesc: string): string {
  const cleaned = rawDesc.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 155) {
    return cleaned;
  }
  const slice = cleaned.slice(0, 154);
  const lastPeriod = slice.lastIndexOf(".");
  if (lastPeriod >= 120) {
    return slice.slice(0, lastPeriod + 1);
  }
  const lastSpace = slice.lastIndexOf(" ");
  const trimmed = (lastSpace > 110 ? slice.slice(0, lastSpace) : slice).replace(
    /[,;:\-–—]+$/,
    ""
  );
  return `${trimmed}.`;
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
  const conciseTitle = buildConciseGuideTitle(guide.seoTitle);
  const conciseDesc = buildConciseGuideDescription(guide.seoDescription);

  return {
    title: conciseTitle,
    description: conciseDesc,
    keywords: guide.seoKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${conciseTitle} | HP Taxi Hub`,
      description: conciseDesc,
      url: canonicalUrl,
      siteName: "HP Taxi Hub",
      type: "article",
      locale: "en_IN",
      images: [
        {
          url: "https://hptaxihub.com/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${conciseTitle} — HP Taxi Hub`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${conciseTitle} | HP Taxi Hub`,
      description: conciseDesc,
      images: ["https://hptaxihub.com/opengraph-image"],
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
        image: "https://hptaxihub.com/opengraph-image",
        datePublished: "2026-01-15",
        dateModified: "2026-12-27",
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
