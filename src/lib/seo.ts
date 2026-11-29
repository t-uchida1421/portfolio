import type { Metadata } from "next";
import { site, type PageMeta } from "@/lib/site";

/** Shared share image (public/og.png, 1200×630). */
const OG_IMAGE = "/og.png";

/** The <title> exactly as it appears in the HTML. */
export function fullTitle(page: PageMeta): string {
  return page.path === "/" ? page.title : `${page.title}｜${site.name}`;
}

/**
 * Metadata for one page. Next.js merges metadata shallowly, so openGraph is
 * rebuilt in full here rather than inherited from the layout.
 */
export function pageMetadata(page: PageMeta, opts: { noindex?: boolean } = {}): Metadata {
  const title = fullTitle(page);
  return {
    title: { absolute: title },
    description: page.description,
    alternates: opts.noindex ? undefined : { canonical: page.path },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      locale: site.locale,
      siteName: site.name,
      url: page.path,
      title,
      description: page.description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "作って終わりにしないWeb制作から運用改善まで" }]
    },
    twitter: { card: "summary_large_image", title, description: page.description, images: [OG_IMAGE] }
  };
}

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path)
    }))
  };
}
