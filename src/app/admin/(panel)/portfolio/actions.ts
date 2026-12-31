"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { errorMessage } from "@/lib/server/content-admin";
import { ImageError, saveRepoImage } from "@/lib/server/images";
import { loadItems, removeUnusedPhotos, saveItems } from "@/lib/server/portfolio-admin";
import { isItemId, toItemId, type PortfolioItem } from "@/lib/portfolio-item";
import type { SaveResult } from "@/components/backend/JsonEditor";

/** Add or update one sample. New photos are committed first, then the list that points to them. */
export async function saveItemAction(_: SaveResult, fd: FormData): Promise<SaveResult> {
  await requireAdmin();
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  const id = s("id");
  const title = s("title");
  const published = fd.get("published") === "on";
  if (!title) return { ok: false, message: "Add a title." };
  try {
    const { items, sha } = await loadItems();
    const old = id ? items.find((i) => i.id === id) : undefined;
    if (id && !old) return { ok: false, message: "This sample no longer exists. It may have been deleted." };

    let newId = id;
    if (!newId) {
      const base = toItemId(title);
      if (!base) return { ok: false, message: "The title needs some English letters or numbers, because the photo names and page address are made from it." };
      newId = base;
      for (let n = 2; items.some((i) => i.id === newId); n++) newId = `${base}-${n}`;
    }

    const before = fd.get("beforeFile");
    const after = fd.get("afterFile");
    const hasBefore = before instanceof File && before.size > 0;
    const hasAfter = after instanceof File && after.size > 0;
    if (published && (!(hasBefore || old?.beforeImage) || !(hasAfter || old?.afterImage))) {
      return { ok: false, message: "Add both the before and the after photo, or untick “Show on the website” to save a draft." };
    }
    if (published && (!s("beforeAlt") || !s("afterAlt"))) {
      return { ok: false, message: "Describe both photos in a few words. Google and screen readers use these descriptions." };
    }

    const item: PortfolioItem = {
      id: newId,
      title,
      category: s("category"),
      published,
      beforeImage: hasBefore ? await saveRepoImage("portfolio", `${newId}-before`, before) : (old?.beforeImage ?? ""),
      beforeAlt: s("beforeAlt"),
      afterImage: hasAfter ? await saveRepoImage("portfolio", `${newId}-after`, after) : (old?.afterImage ?? ""),
      afterAlt: s("afterAlt"),
      photo: s("photo"),
      work: s("work"),
      product: s("product"),
    };
    const next = old ? items.map((i) => (i.id === id ? item : i)) : [item, ...items];
    await saveItems(next, sha, `${old ? "update" : "add"} portfolio sample ${newId}`);
    if (old) await removeUnusedPhotos([old.beforeImage, old.afterImage], next);
  } catch (e) {
    return { ok: false, message: e instanceof ImageError ? e.message : errorMessage(e) };
  }
  redirect("/admin/portfolio/?done=saved");
}

async function change(id: string, fn: (items: PortfolioItem[], i: number) => PortfolioItem[], what: string) {
  const { items, sha } = await loadItems();
  const i = items.findIndex((x) => x.id === id);
  if (i < 0) return items;
  const next = fn(items, i);
  await saveItems(next, sha, `${what} portfolio sample ${id}`);
  return next;
}

/** Run a change from the list, then go back to the list with the result. */
async function fromList(run: () => Promise<unknown>, done: string) {
  let to = `/admin/portfolio/?done=${done}`;
  try {
    await run();
  } catch (e) {
    to = `/admin/portfolio/?error=${encodeURIComponent(errorMessage(e))}`;
  }
  redirect(to);
}

export async function moveItemAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") ?? "");
  const step = fd.get("dir") === "up" ? -1 : 1;
  if (!isItemId(id)) return;
  await fromList(
    () =>
      change(
        id,
        (items, i) => {
          const j = i + step;
          if (j < 0 || j >= items.length) return items;
          const next = [...items];
          [next[i], next[j]] = [next[j], next[i]];
          return next;
        },
        "move",
      ),
    "moved",
  );
}

export async function deleteItemAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id") ?? "");
  if (!isItemId(id)) return;
  await fromList(async () => {
    let gone: PortfolioItem | undefined;
    const next = await change(
      id,
      (items, i) => {
        gone = items[i];
        return items.filter((_, j) => j !== i);
      },
      "delete",
    );
    if (gone) await removeUnusedPhotos([gone.beforeImage, gone.afterImage], next);
  }, "deleted");
}
