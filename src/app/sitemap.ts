import type { MetadataRoute } from "next";
import { SITE, abs } from "@/lib/site";
import { SERVICES } from "@/lib/home";
import { getPosts } from "@/lib/blog";
import { PORTFOLIO_INDEXABLE } from "@/lib/portfolio";

type Entry = { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" };

const PAGES: Entry[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/services/", priority: 0.9, changeFrequency: "monthly" },
  ...SERVICES.map((s): Entry => ({ path: `/${s.slug}/`, priority: 0.9, changeFrequency: "monthly" })),
  { path: "/pricing/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/file-specs/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/faq/", priority: 0.8, changeFrequency: "monthly" },
  ...(PORTFOLIO_INDEXABLE ? [{ path: "/portfolio/", priority: 0.7, changeFrequency: "monthly" } as Entry] : []),
  { path: "/blog/", priority: 0.7, changeFrequency: "weekly" },
  { path: "/about/", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact/", priority: 0.5, changeFrequency: "monthly" },
  { path: "/privacy-policy/", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms/", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = PAGES.map((p) => ({
    url: abs(p.path),
    lastModified: SITE.updated, // date only, e.g. 2026-11-12
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
  const posts = getPosts().map((p) => ({ url: abs(`/blog/${p.slug}/`), lastModified: p.updated, changeFrequency: "monthly" as const, priority: 0.6 }));
  return [...pages, ...posts];
}
