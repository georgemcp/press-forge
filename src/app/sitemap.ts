import type { MetadataRoute } from "next";
import { getIndexableRoutes } from "@/lib/seo/indexable-routes";
import { getSiteOrigin } from "@/lib/seo/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const host = getSiteOrigin();
  return getIndexableRoutes(host).map((entry) => ({
    url: entry.url,
    lastModified: entry.updatedAt,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority
  }));
}
