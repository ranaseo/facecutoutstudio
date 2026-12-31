import "server-only";
import type { PortfolioItem } from "@/lib/portfolio-item";
import { deleteRepoFile, readRepoFile, RepoError, writeRepoFile } from "./repo";

const PATH = "content/portfolio-items.json";

export async function loadItems(): Promise<{ items: PortfolioItem[]; sha: string | null }> {
  const f = await readRepoFile(PATH);
  if (!f) throw new RepoError(`${PATH} not found`);
  return { items: JSON.parse(f.text) as PortfolioItem[], sha: f.sha };
}

export async function saveItems(items: PortfolioItem[], sha: string | null, what: string) {
  await writeRepoFile(PATH, JSON.stringify(items, null, 2) + "\n", `Admin: ${what}`, sha);
}

/** Delete photos that no sample uses any more. Only files the portfolio owns; the homepage's photos live elsewhere. */
export async function removeUnusedPhotos(paths: string[], items: PortfolioItem[]) {
  const used = new Set(items.flatMap((i) => [i.beforeImage, i.afterImage]));
  for (const p of paths) {
    if (!p.startsWith("/uploads/portfolio/") || used.has(p)) continue;
    try {
      await deleteRepoFile(`public${p}`, `Admin: remove unused photo ${p.split("/").pop()}`);
    } catch (e) {
      console.error("Could not remove photo", p, e); // the sample itself is already saved
    }
  }
}
