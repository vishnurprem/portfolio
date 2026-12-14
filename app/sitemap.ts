import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { caseStudies, projects } from "@/content/sketch";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = profile.siteUrl;
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/work`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    ...caseStudies.map((c) => ({ url: `${base}/work/${c.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${base}/work/more/${p.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
