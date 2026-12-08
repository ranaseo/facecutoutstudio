import { fillDeep } from "./content";
import type { ServiceSlug } from "./home";
import type { Offer } from "./site";
import servicesJson from "../../content/services.json";

export type PlanData = {
  name: string;
  price: string;
  unit: string;
  items: string[];
  cta: string;
  kind: "primary" | "ghost";
  href?: string;
};

export type ServiceData = {
  slug: ServiceSlug;
  nav: string;
  tag: string;
  blurb: string;
  from: string;
  title: string; // <title>, without the brand suffix
  desc: string; // meta description
  serviceType: string;
  h1: [string, string]; // plain part, highlighted part
  answer: string;
  chips: [string, string][];
  visual: "stack" | "sheet" | "cup" | "tags" | "questions" | "hub";
  defQ: string;
  defA: string;
  defIntro: string;
  defList: string[];
  facts: [string, string][];
  inclH2: string;
  inclShort: [string, string]; // bold lead, rest
  incl: [string, string][];
  steps: [string, string, string][]; // label, title, text
  howH2: string;
  howShort: [string, string];
  specsH2: string;
  specsShort: [string, string];
  specsHead: string[];
  specs: string[][];
  specsCaption: string;
  plans: PlanData[];
  offers: Offer[];
  faqH2: string;
  faq: { q: string; a: string }[];
  related: ServiceSlug[];
};

/** Service page content, edited in content/services.json. Price tokens such as {print} are filled here. */
export const SERVICE_PAGES: ServiceData[] = fillDeep(servicesJson as unknown as ServiceData[]);

export function getService(slug: ServiceSlug): ServiceData {
  const s = SERVICE_PAGES.find((p) => p.slug === slug);
  if (!s) throw new Error(`Unknown service: ${slug}`);
  return s;
}
