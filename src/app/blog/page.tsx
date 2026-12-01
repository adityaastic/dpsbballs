import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import BlogListClient, { type BlogSummaryItem } from "@/components/BlogListClient";
import { getAllBlogArticles, resolveNextPageMetadata } from "@/lib/seoCms";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return resolveNextPageMetadata({
    entityType: "page",
    entityId: "blog",
    urlPath: "/blog",
    fallbackTitle:
      "Precision Ball Engineering Blog & Metallurgy Guides | Durga Steel & Precision Ball",
    fallbackDescription:
      "Technical engineering articles on AISI 52100 chrome steel balls, ISO 3290 grades (G3 to G1000), stainless steel 304 vs 316L vs 440C selection, bearing tolerances, and industrial applications.",
    fallbackKeywords: [
      "precision ball engineering blog",
      "AISI 52100 chrome steel balls guide",
      "ISO 3290 ball grades chart",
      "stainless steel balls metallurgy",
    ],
  });
}

export default async function BlogIndexPage() {
  const allArticles = await getAllBlogArticles();
  const now = Date.now();

  const publishedArticles = allArticles.filter((a) => {
    if (a.status === "published") return true;
    if (
      a.status === "scheduled" &&
      a.scheduledFor &&
      new Date(a.scheduledFor).getTime() <= now
    ) {
      return true;
    }
    return false;
  });

  const categories = Array.from(
    new Set(publishedArticles.map((a) => a.category).filter(Boolean))
  );

  const summaries: BlogSummaryItem[] = publishedArticles.map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    featuredImage: a.featuredImage,
    featuredImageAlt: a.featuredImageAlt,
    category: a.category,
    authorName: a.authorName,
    updatedAt: a.updatedAt,
    readingTimeMinutes: a.readingTimeMinutes,
    wordCount: a.wordCount,
    featured: a.featured,
  }));

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.dspballs.co.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Engineering Blog & Technical Guides",
        item: "https://www.dspballs.co.in/blog",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <PageHero
        eyebrow="Engineering Knowledge Base"
        title="Precision Ball Metallurgy, ISO 3290 Standards & Application Guides"
        description="In-depth technical resources authored by DSP's metallurgy and quality assurance engineers for bearing, valve, automotive, and industrial buyers."
        ctaHref="/contact"
        ctaLabel="Consult Our Engineers"
      />

      <section className="section">
        <BlogListClient articles={summaries} categories={categories} />
      </section>
    </>
  );
}
