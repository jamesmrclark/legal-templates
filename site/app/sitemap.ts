import type { MetadataRoute } from "next";
import { getAllTemplates } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const templates = getAllTemplates().map((t) => ({
    url: `${SITE_URL}/templates/${t.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...templates,
  ];
}
