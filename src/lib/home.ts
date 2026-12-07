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

/** Homepage FAQ. Answers may contain [label](/link) and price tokens; FaqList and faqLd handle both. */
export const HOME_FAQ: { q: string; a: string }[] = homeJson.faq;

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

export const HOME_PLANS: PlanJson[] = fillDeep(homeJson.plans as PlanJson[]);
