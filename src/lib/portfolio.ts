import { fillDeep } from "./content";
import pageJson from "../../content/portfolio.json";
import itemsJson from "../../content/portfolio-items.json";
import type { PortfolioItem } from "./portfolio-item";

export type { PortfolioItem } from "./portfolio-item";

export type PortfolioPage = {
  seo: { title: string; description: string };
  hero: { eyebrow: string; h1: [string, string]; answer: string };
  samples: { h2: string; short: [string, string] };
  details: { h2: string; short: [string, string]; items: [string, string][] };
  faq: { h2: string; items: { q: string; a: string }[] };
  cta: { eyebrow: string; h2: string; text: string; button: string };
};

/** Page text: content/portfolio.json (Admin → Portfolio → Page text). */
export const PORTFOLIO = fillDeep(pageJson as PortfolioPage);

/** Samples shown on the page: published, with both photos (Admin → Portfolio). */
export const PORTFOLIO_ITEMS = (itemsJson as PortfolioItem[]).filter((i) => i.published && i.beforeImage && i.afterImage);

/** Below this many samples the page is kept out of search results and the sitemap, so a thin page is never indexed. */
export const PORTFOLIO_INDEXABLE = PORTFOLIO_ITEMS.length >= 4;
