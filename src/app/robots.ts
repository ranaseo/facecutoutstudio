import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

// Search and AI answer crawlers we name explicitly, so it is clear they are welcome.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin/", "/portal/", "/api/"] },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: ["/admin/", "/portal/", "/api/"] },
    ],
    sitemap: abs("/sitemap.xml"),
  };
}
