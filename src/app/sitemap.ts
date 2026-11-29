import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { pages } from "@/lib/site";

export const dynamic = "force-static";

// No lastmod: a build timestamp would tell crawlers every page changed on
// every deploy, which is false.
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(pages).map((p) => ({ url: absoluteUrl(p.path) }));
}
