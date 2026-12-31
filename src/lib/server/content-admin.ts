import "server-only";
import { readRepoFile, writeRepoFile, RepoError, repoMode } from "./repo";

export const DOCS = {
  prices: { path: "content/prices.json", title: "Prices", about: "Every price and plan size on the site. Change a number once and every page, menu and schema updates." },
  settings: { path: "content/settings.json", title: "Site settings", about: "Contact email, WhatsApp number, founder name and the “last updated” date." },
  services: { path: "content/services.json", title: "Service pages", about: "All text, specs, plans and FAQs on the six service pages." },
  pricing: { path: "content/pricing.json", title: "Pricing page", about: "Plans, the price table, what's included and the pricing FAQ." },
  faq: { path: "content/faq.json", title: "FAQ page", about: "All questions on the FAQ page, grouped by topic." },
  portfolio: { path: "content/portfolio.json", title: "Portfolio", about: "Before/after samples on the portfolio page. Add an item, upload both photos, and it appears on the page. The page joins Google search once it has 4 samples." },
  home: { path: "content/home.json", title: "Homepage", about: "Every text block on the homepage, section by section: hero, services, steps, specs, photo guide, turnaround, pricing, founder and FAQ." },
} as const;

export type DocName = keyof typeof DOCS;

export function isDoc(name: string): name is DocName {
  return name in DOCS;
}

export async function loadDoc(name: DocName): Promise<{ data: unknown; sha: string | null }> {
  const f = await readRepoFile(DOCS[name].path);
  if (!f) throw new RepoError(`${DOCS[name].path} not found`);
  return { data: JSON.parse(f.text), sha: f.sha };
}

/**
 * True when `value` has the same structure as `template`: same keys on objects,
 * same types on values, list items shaped like the template's first item.
 */
export function sameShape(template: unknown, value: unknown, path = "root"): string | null {
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) return `${path} should be a list`;
    if (template.length === 0) return null;
    const model = template[0];
    for (let i = 0; i < value.length; i++) {
      // rows of a table can differ in length from the first row only if they are lists of text
      const err = Array.isArray(model) ? (Array.isArray(value[i]) && value[i].every((x: unknown) => typeof x === "string") ? null : `${path}[${i}] should be a list of text`) : sameShape(model, value[i], `${path}[${i}]`);
      if (err) return err;
    }
    return null;
  }
  if (template && typeof template === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) return `${path} should be a group of fields`;
    const tk = Object.keys(template).sort().join(",");
    const vk = Object.keys(value).sort().join(",");
    if (tk !== vk) return `${path} has different fields than expected`;
    for (const k of Object.keys(template)) {
      const err = sameShape((template as Record<string, unknown>)[k], (value as Record<string, unknown>)[k], `${path}.${k}`);
      if (err) return err;
    }
    return null;
  }
  if (typeof template !== typeof value) return `${path} should be ${typeof template}`;
  return null;
}

export async function commitDoc(name: DocName, data: unknown, sha: string | null, what?: string) {
  await writeRepoFile(DOCS[name].path, JSON.stringify(data, null, 2) + "\n", `Admin: update ${what ?? DOCS[name].title.toLowerCase()}`, sha);
}

export function savedMessage() {
  return repoMode === "local" ? "Saved to the local files (development mode)." : "Saved. The live site updates in about 1–2 minutes.";
}

export function errorMessage(e: unknown) {
  if (e instanceof RepoError) return e.message;
  console.error(e);
  return "Something went wrong while saving. Please try again.";
}
