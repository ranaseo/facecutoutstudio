import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Read and write files in the site's GitHub repository. Every save is a commit,
 * and Vercel redeploys the site from it (about 1–2 minutes).
 * Locally without GITHUB_TOKEN the files are written to this folder instead.
 */
const TOKEN = process.env.GITHUB_TOKEN;
const REPO = process.env.GITHUB_REPO || "ranaseo/facecutoutstudio";
const BRANCH = process.env.GITHUB_BRANCH || "main";
// REPO_LOCAL=1 forces local files (for trying the admin on your own computer).
const LOCAL = process.env.REPO_LOCAL === "1" || (!TOKEN && !process.env.VERCEL);
const ROOT = process.cwd();
/** Local development only; ignored by the build tracer so it does not bundle the whole project. */
const full = (p: string) => path.join(/*turbopackIgnore: true*/ ROOT, p);

export const repoMode: "local" | "github" | "missing" = LOCAL ? "local" : TOKEN ? "github" : "missing";

export class RepoError extends Error {}

function check(p: string) {
  if (!/^(content|public\/uploads)\/[\w./-]+$/.test(p) || p.includes("..")) throw new RepoError(`Not an editable path: ${p}`);
}

async function gh(url: string, init?: RequestInit) {
  if (!TOKEN) throw new RepoError("GITHUB_TOKEN is not set in Vercel, so changes can't be saved yet.");
  const res = await fetch(`https://api.github.com/repos/${REPO}${url}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (res.status === 401) throw new RepoError("The GitHub token in Vercel (GITHUB_TOKEN) is wrong or has expired. Make a new one and update it in Vercel.");
  if (res.status === 403 && (init?.method ?? "GET") !== "GET") {
    throw new RepoError("The GitHub token can read but not save. In GitHub, give the token “Contents: Read and write” for ranaseo/facecutoutstudio.");
  }
  return res;
}

export type RepoFile = { text: string; sha: string | null };

/** Latest committed version of a text file, or null if it doesn't exist. */
export async function readRepoFile(p: string): Promise<RepoFile | null> {
  check(p);
  if (LOCAL) {
    try {
      return { text: await fs.readFile(full(p), "utf8"), sha: null };
    } catch {
      return null;
    }
  }
  const res = await gh(`/contents/${encodeURI(p)}?ref=${BRANCH}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new RepoError(`GitHub error ${res.status} reading ${p}`);
  const j = (await res.json()) as { content: string; sha: string; encoding: string };
  return { text: Buffer.from(j.content, "base64").toString("utf8"), sha: j.sha };
}

/** Commit a file. Pass the sha you read to refuse overwriting someone else's newer save. */
export async function writeRepoFile(p: string, content: string | Buffer, message: string, sha?: string | null) {
  check(p);
  if (LOCAL) {
    await fs.mkdir(path.dirname(full(p)), { recursive: true });
    await fs.writeFile(full(p), content);
    return;
  }
  const res = await gh(`/contents/${encodeURI(p)}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: Buffer.from(content).toString("base64"),
      branch: BRANCH,
      ...(sha ? { sha } : {}),
      committer: { name: "Face Cutout Studio admin", email: "admin@facecutoutstudio.com" },
    }),
  });
  if (res.status === 409 || res.status === 422) {
    throw new RepoError("This file was changed somewhere else since you opened it. Reload the page and make your change again.");
  }
  if (!res.ok) throw new RepoError(`GitHub error ${res.status} saving ${p}: ${(await res.text()).slice(0, 200)}`);
}

export async function deleteRepoFile(p: string, message: string) {
  check(p);
  if (LOCAL) {
    await fs.rm(full(p), { force: true });
    return;
  }
  const cur = await gh(`/contents/${encodeURI(p)}?ref=${BRANCH}`);
  if (cur.status === 404) return;
  const { sha } = (await cur.json()) as { sha: string };
  const res = await gh(`/contents/${encodeURI(p)}`, {
    method: "DELETE",
    body: JSON.stringify({ message, sha, branch: BRANCH, committer: { name: "Face Cutout Studio admin", email: "admin@facecutoutstudio.com" } }),
  });
  if (!res.ok) throw new RepoError(`GitHub error ${res.status} deleting ${p}`);
}

/** File names in a repo folder (not recursive). */
export async function listRepoDir(dir: string): Promise<string[]> {
  check(`${dir}/x`);
  if (LOCAL) {
    try {
      return (await fs.readdir(full(dir))).sort();
    } catch {
      return [];
    }
  }
  const res = await gh(`/contents/${encodeURI(dir)}?ref=${BRANCH}`);
  if (res.status === 404) return [];
  if (!res.ok) throw new RepoError(`GitHub error ${res.status} listing ${dir}`);
  const j = (await res.json()) as { name: string; type: string }[];
  return j.filter((f) => f.type === "file").map((f) => f.name).sort();
}
