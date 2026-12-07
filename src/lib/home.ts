import { fillDeep } from "./content";
import homeJson from "../../content/home.json";
import servicesJson from "../../content/services.json";

export type ServiceSlug =
  | "print-ready-files-for-etsy-sellers"
  | "custom-face-sticker-design"
  | "custom-face-tattoo-design"
  | "white-label-design-for-print-shops"
  | "etsy-listing-image-design"
  | "shopify-product-image-design";

export type ServiceSummary = { slug: ServiceSlug; nav: string; tag: string; blurb: string; from: string };

/** The six service pages, as listed in the menu, homepage, footer and sitemap. Edited in content/services.json. */
export const SERVICES: ServiceSummary[] = fillDeep(
  servicesJson.map((s) => ({ slug: s.slug as ServiceSlug, nav: s.nav, tag: s.tag, blurb: s.blurb, from: s.from })),
);


export type PlanJson = {
  name: string;
  price: string;
  unit: string;
  items: string[];
  cta: string;
  kind: "primary" | "ghost";
  featured?: boolean;
  href?: string;
};

type Pair = [string, string];
type Triple = [string, string, string];

/** All homepage text, edited in content/home.json. Price tokens are filled; [label](/link) is rendered by <Rich>. */
export type HomeContent = {
  seo: { title: string; description: string; shareText: string };
  hero: {
    h1: Pair;
    answer: string;
    primaryButton: string;
    secondaryButton: string;
    secondaryLink: string;
    chips: Pair[];
    stickers: string[];
    caption: string;
    /** Real before/after photos; when both are empty the drawn illustration is shown. */
    beforeImage: string;
    beforeAlt: string;
    afterImage: string;
    afterAlt: string;
  };
  /** Labels for the "On this page" bar, keyed by section anchor. */
  onThisPage: Record<string, string>;
  what: { eyebrow: string; h2: string; answer: string; listIntro: string; list: string[]; factsTitle: string; facts: Pair[] };
  services: {
    eyebrow: string;
    h2: string;
    short: Pair;
    featuredTag: string;
    featuredTitle: string;
    featuredText: string;
    featuredStats: Pair[];
    featuredPrice: string;
    featuredLinkText: string;
    lastTileTag: string;
    lastTileTitle: string;
    lastTileLinkText: string;
  };
  how: { eyebrow: string; h2: string; short: Pair; steps: Triple[] };
  specs: { eyebrow: string; h2: string; short: Pair; head: string[]; rows: string[][]; caption: string };
  photos: { eyebrow: string; h2: string; short: Pair; goodLabel: string; goodTitle: string; good: string[]; badLabel: string; badTitle: string; bad: string[] };
  turnaround: { eyebrow: string; h2: string; short: Pair; timeline: Triple[]; tableHead: string[]; rows: string[][]; caption: string };
  compare: { eyebrow: string; h2: string; short: Pair; head: string[]; rows: string[][] };
  pricing: { eyebrow: string; h2: string; short: Pair; plans: PlanJson[]; fine: string };
  author: { eyebrow: string; quote: string; bio: string; creds: Pair[]; photo: string; photoAlt: string };
  faq: { eyebrow: string; h2: string; items: { q: string; a: string }[] };
};

export const HOME: HomeContent = fillDeep(homeJson as unknown as HomeContent);
export const HOME_FAQ = HOME.faq.items;
export const HOME_PLANS: PlanJson[] = HOME.pricing.plans;
