import "server-only";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { fill } from "./content";
import { parsePost, type Post } from "./post-format";

const DIR = path.join(process.cwd(), "content", "blog");

/** Published posts, newest first. Read at build time; a new post goes live with the next deploy. */
export function getPosts(): Post[] {
  let files: string[] = [];
  try {
    files = readdirSync(DIR).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
  return files
    .map((f) => parsePost(f.replace(/\.md$/, ""), readFileSync(path.join(DIR, f), "utf8")))
    .filter((p) => !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

/** Markdown to HTML. Price tokens such as {face} are filled first. */
export function renderMarkdown(md: string): string {
  return marked.parse(fill(md), { async: false, gfm: true }) as string;
}
