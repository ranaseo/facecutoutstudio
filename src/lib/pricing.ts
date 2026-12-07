import { fillDeep } from "./content";
import type { PlanJson } from "./home";
import pricingJson from "../../content/pricing.json";

export type PricingJson = {
  answer: string;
  plans: PlanJson[];
  customNote: string;
  rows: { service: string; link: string; price: string; unit: string; counts: string }[];
  included: { title: string; text: string }[];
  faq: { q: string; a: string }[];
};

/** Pricing page content, edited in content/pricing.json; price tokens such as {face} are filled here. */
export const PRICING: PricingJson = fillDeep(pricingJson as PricingJson);
