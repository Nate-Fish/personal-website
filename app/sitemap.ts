import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { projectPages } from "@/content/project-pages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...projectPages.map((p) => ({ url: `${site.url}/projects/${p.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
