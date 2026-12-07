import Link from "next/link";
import type { ReactNode } from "react";
import prices from "../../content/prices.json";
import settings from "../../content/settings.json";

export type Prices = typeof prices;
export type Settings = typeof settings;

export { prices, settings };

/** Price tokens that print as money ($3). Every other token prints as a plain number. */
const MONEY: (keyof Prices)[] = ["face", "print", "sticker", "tattoo", "etsySet", "etsyTags", "shopify", "starter", "growth"];

/** Values that are worked out from the prices, so they never go out of date. */
function computed(): Record<string, string> {
  return { breakeven: String(Math.round(prices.starter / prices.face)) };
}

export function tokenValue(key: string): string | undefined {
  if (key in prices) {
    const v = prices[key as keyof Prices];
    return MONEY.includes(key as keyof Prices) ? `$${v}` : String(v);
  }
  return computed()[key];
}

/** Replace {face}, {starter}, … with current prices. Unknown tokens are left as written. */
export function fill(text: string): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => tokenValue(k) ?? m);
}

/** Fill tokens in every string of an object or array. */
export function fillDeep<T>(value: T): T {
  if (typeof value === "string") return fill(value) as T;
  if (Array.isArray(value)) return value.map(fillDeep) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillDeep(v)])) as T;
  }
  return value;
}

/** A filled price string such as "$249" or "{starter}" as a number string for schema ("249"). */
export function priceNumber(text: string): string {
  const m = fill(text).match(/\d+(?:\.\d+)?/);
  return m ? m[0] : "0";
}

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Plain text: tokens filled, [label](url) links reduced to their label. */
export function plain(text: string): string {
  return fill(text).replace(LINK_RE, "$1");
}

/** Text with tokens filled and [label](url) turned into links. */
export function Rich({ text }: { text: string }): ReactNode {
  const s = fill(text);
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of s.matchAll(LINK_RE)) {
    const [whole, label, href] = m;
    const i = m.index ?? 0;
    if (i > last) out.push(s.slice(last, i));
    out.push(
      href.startsWith("/") || href.startsWith("#") ? (
        <Link key={i} href={href}>
          {label}
        </Link>
      ) : (
        <a key={i} href={href} target="_blank" rel="noopener">
          {label}
        </a>
      ),
    );
    last = i + whole.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return <>{out}</>;
}

/** "2026-11-12" → "November 12, 2026" */
export function dateLabel(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}
