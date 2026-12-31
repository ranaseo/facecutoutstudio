import portfolioJson from "../../content/portfolio.json";

export type PortfolioItem = {
  title: string;
  category: string;
  problem: string;
  work: string;
  files: string;
  beforeImage: string;
  beforeAlt: string;
  afterImage: string;
  afterAlt: string;
};

export type PortfolioContent = {
  seo: { title: string; description: string };
  hero: { h1: [string, string]; answer: string };
  items: PortfolioItem[];
  hard: { h2: string; short: [string, string]; items: [string, string][] };
};

export const PORTFOLIO = portfolioJson as PortfolioContent;

/** Samples with both photos uploaded. An item added in the admin stays hidden until it has both. */
export const PORTFOLIO_ITEMS = PORTFOLIO.items.filter((i) => i.beforeImage && i.afterImage && i.title);

/** Below this many samples the page is kept out of search results and the sitemap, so a thin page is never indexed. */
export const PORTFOLIO_INDEX_MIN = 4;
export const PORTFOLIO_INDEXABLE = PORTFOLIO_ITEMS.length >= PORTFOLIO_INDEX_MIN;
