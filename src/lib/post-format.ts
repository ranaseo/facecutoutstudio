/** Blog post file format shared by the site and the admin panel. */
export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  cover: string; // /uploads/blog/… or ""
  coverAlt: string;
  draft: boolean;
};
export type Post = PostMeta & { body: string };

const FIELDS: (keyof Omit<PostMeta, "slug">)[] = ["title", "description", "date", "updated", "cover", "coverAlt", "draft"];

export function parsePost(slug: string, text: string): Post {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta: Record<string, unknown> = {};
  let body = text;
  if (m) {
    body = m[2];
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(":");
      if (i < 1) continue;
      const k = line.slice(0, i).trim();
      const raw = line.slice(i + 1).trim();
      try {
        meta[k] = JSON.parse(raw);
      } catch {
        meta[k] = raw;
      }
    }
  }
  const date = String(meta.date ?? "");
  return {
    slug,
    title: String(meta.title ?? slug),
    description: String(meta.description ?? ""),
    date,
    updated: String(meta.updated || date),
    cover: String(meta.cover ?? ""),
    coverAlt: String(meta.coverAlt ?? ""),
    draft: meta.draft === true,
    body: body.replace(/^\n+/, ""),
  };
}

export function serializePost(p: Post): string {
  const head = FIELDS.map((k) => `${k}: ${JSON.stringify(p[k])}`).join("\n");
  return `---\n${head}\n---\n\n${p.body.trim()}\n`;
}

export function isSlug(s: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).length / 220));
}
