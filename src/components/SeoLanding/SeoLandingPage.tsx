import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, MapPin, PhoneCall } from "lucide-react";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import {
  SEO_HIGHLIGHTS,
  SEO_LANDING_PAGES,
  getSeoLandingPage,
} from "@/data/seoLandingPages";
import "./SeoLanding.css";

const SITE_URL = "https://taxihub.in";

export function buildSeoMetadata(slug: string): Metadata {
  const page = getSeoLandingPage(slug);
  if (!page) return { title: "Page not found" };
  const url = `${SITE_URL}/${page.slug}`;
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: `${page.metaTitle} | Taxi Hub`,
      description: page.metaDescription,
      url,
      siteName: "Taxi Hub",
      type: "website",
      locale: "en_IN",
      images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: page.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.metaTitle} | Taxi Hub`,
      description: page.metaDescription,
      images: [`${SITE_URL}/opengraph-image`],
    },
  };
}

export default function SeoLandingPage({ slug }: { slug: string }) {
  const page = getSeoLandingPage(slug);
  if (!page) notFound();

  const url = `${SITE_URL}/${page.slug}`;
  const related = SEO_LANDING_PAGES.filter((p) => p.slug !== page.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: page.label, item: url },
        ],
      },
    ],
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <main className="seo-main">
        <section className="seo-hero">
          <div className="container">
            <span className="seo-badge">Verified Local Drivers • 0% Commission</span>
            <h1 className="seo-h1">{page.h1}</h1>
            <p className="seo-lead">{page.metaDescription}</p>
            <div className="seo-cta-row">
              <Link href="/drivers" className="seo-cta">
                <PhoneCall size={18} aria-hidden="true" />
                <span>Find a Driver &amp; Book</span>
              </Link>
              <Link href="/daily-cabs" className="seo-cta seo-cta-secondary">
                <span>View Return &amp; One-Way Cabs</span>
              </Link>
            </div>
          </div>
        </section>

        <div className="container seo-body">
          <section className="seo-card" aria-labelledby="seo-facts-h">
            <h2 id="seo-facts-h" className="seo-h2">Quick Facts</h2>
            <dl className="seo-facts">
              {page.facts.map((f) => (
                <div key={f.label} className="seo-fact">
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="seo-note">
              Distances and times are approximate and vary with traffic and weather. Confirm
              exact details with your driver.
            </p>
          </section>

          <section className="seo-card" aria-labelledby="seo-about-h">
            <h2 id="seo-about-h" className="seo-h2">
              {page.kind === "route" ? "About This Route" : `Taxi Service in ${page.label.replace(" Taxi", "")}`}
            </h2>
            {page.paragraphs.map((p, i) => (
              <p key={i} className="seo-p">{p}</p>
            ))}
          </section>

          <section className="seo-card" aria-labelledby="seo-why-h">
            <h2 id="seo-why-h" className="seo-h2">Why Book with Taxi Hub</h2>
            <ul className="seo-list">
              {SEO_HIGHLIGHTS.map((h) => (
                <li key={h}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <Link href="/drivers" className="seo-cta">
              <PhoneCall size={18} aria-hidden="true" />
              <span>Contact a Driver Now</span>
            </Link>
          </section>

          <section className="seo-card" aria-labelledby="seo-faq-h">
            <h2 id="seo-faq-h" className="seo-h2">Frequently Asked Questions</h2>
            {page.faqs.map((f) => (
              <div key={f.q} className="seo-faq">
                <h3 className="seo-h3">{f.q}</h3>
                <p className="seo-p">{f.a}</p>
              </div>
            ))}
          </section>

          <nav className="seo-card" aria-labelledby="seo-related-h">
            <h2 id="seo-related-h" className="seo-h2">More Cities &amp; Routes</h2>
            <ul className="seo-related">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/${r.slug}`}>
                    <MapPin size={15} aria-hidden="true" />
                    <span>{r.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </main>
      <Footer />
    </div>
  );
}
