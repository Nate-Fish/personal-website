import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { projectPages } from "@/content/project-pages";
import { getIssues } from "@/lib/shark-bytes";
import { essays } from "@/content/essays";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...projectPages.map((p) => ({ url: `${site.url}/projects/${p.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...essays.map((e) => ({ url: `${site.url}/writing/${e.slug}`, lastModified: new Date(`${e.date}T00:00:00Z`), changeFrequency: "yearly" as const, priority: 0.7 })),
    { url: `${site.url}/shark-bytes`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    ...getIssues().map((i) => ({ url: `${site.url}/shark-bytes/${i.slug}`, lastModified: new Date(`${i.date}T00:00:00Z`), changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
