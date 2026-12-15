import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// A fixed date keeps this route static (no Date.now() during prerender).
const LAST_UPDATED = new Date("2026-12-16");

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified: LAST_UPDATED,
    changeFrequency: "monthly" as const,
    priority,
  });
  return [page("/", 1), page("/about", 0.5), page("/privacy", 0.3), page("/terms", 0.3), page("/contact", 0.4)];
}
