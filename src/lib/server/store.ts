import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { del, get, list, put } from "@vercel/blob";

/**
 * Private file and record storage.
 * On Vercel: a private Vercel Blob store (BLOB_READ_WRITE_TOKEN).
 * Locally without a token: files under .data/blob, so everything can be tried offline.
 */
const LOCAL = !process.env.BLOB_READ_WRITE_TOKEN && !process.env.VERCEL;
const ROOT = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "blob");

export const usingLocalStore = LOCAL;

function localPath(p: string) {
  const full = path.join(/*turbopackIgnore: true*/ ROOT, p);
  if (!full.startsWith(ROOT + path.sep)) throw new Error("Bad path");
  return full;
}

export async function putFile(pathname: string, body: string | Buffer | Blob, contentType?: string) {
  if (LOCAL) {
    const full = localPath(pathname);
    await fs.mkdir(path.dirname(full), { recursive: true });
    const data = typeof body === "string" ? body : body instanceof Blob ? Buffer.from(await body.arrayBuffer()) : body;
    await fs.writeFile(full, data);
    return;
  }
  await put(pathname, body, { access: "private", allowOverwrite: true, addRandomSuffix: false, contentType });
}

export async function readFile(pathname: string): Promise<{ stream: ReadableStream; contentType: string; size: number } | null> {
  if (LOCAL) {
    try {
      const data = await fs.readFile(localPath(pathname));
      return { stream: new Blob([data]).stream(), contentType: guessType(pathname), size: data.length };
    } catch {
      return null;
    }
  }
  const r = await get(pathname, { access: "private", useCache: false });
  if (!r || r.statusCode !== 200 || !r.stream) return null;
  return { stream: r.stream, contentType: r.blob.contentType ?? guessType(pathname), size: r.blob.size ?? 0 };
}

export async function readJson<T>(pathname: string): Promise<T | null> {
  const f = await readFile(pathname);
  if (!f) return null;
  return JSON.parse(await new Response(f.stream).text()) as T;
}

export async function writeJson(pathname: string, data: unknown) {
  await putFile(pathname, JSON.stringify(data, null, 2), "application/json");
}

/** Pathnames under a prefix, e.g. "leads/". */
export async function listPaths(prefix: string): Promise<string[]> {
  if (LOCAL) {
    const dir = localPath(prefix.replace(/\/$/, "") || ".");
    const out: string[] = [];
    async function walk(d: string) {
      let entries: import("node:fs").Dirent[] = [];
      try {
        entries = await fs.readdir(d, { withFileTypes: true });
      } catch {
        return;
      }
      for (const e of entries) {
        const full = path.join(d, e.name);
        if (e.isDirectory()) await walk(full);
        else out.push(path.relative(ROOT, full).split(path.sep).join("/"));
      }
    }
    await walk(dir);
    return out;
  }
  const out: string[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs.map((b) => b.pathname));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

/** All JSON records directly under a prefix, newest first by their createdAt field. */
export async function listJson<T extends { createdAt: string }>(prefix: string): Promise<T[]> {
  const paths = (await listPaths(prefix)).filter((p) => p.endsWith(".json") && p.slice(prefix.length).indexOf("/") === -1);
  const items = await Promise.all(paths.map((p) => readJson<T>(p)));
  return (items.filter((x) => !!x) as T[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function deleteFiles(paths: string[]) {
  if (!paths.length) return;
  if (LOCAL) {
    await Promise.all(paths.map((p) => fs.rm(localPath(p), { force: true })));
    return;
  }
  await del(paths);
}

export const deleteRecord = (pathname: string) => deleteFiles([pathname]);

export function guessType(p: string): string {
  const ext = p.split(".").pop()?.toLowerCase();
  return (
    { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", gif: "image/gif", svg: "image/svg+xml", pdf: "application/pdf", zip: "application/zip", json: "application/json", txt: "text/plain" } as Record<string, string>
  )[ext ?? ""] ?? "application/octet-stream";
}
