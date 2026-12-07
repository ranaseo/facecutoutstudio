"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { deletePost, loadPost, saveCover, savePost } from "@/lib/server/blog-admin";
import { errorMessage, savedMessage } from "@/lib/server/content-admin";
import { ImageError } from "@/lib/server/images";
import { isSlug, type Post } from "@/lib/post-format";
import type { SaveResult } from "@/components/backend/JsonEditor";

export async function savePostAction(_: SaveResult, fd: FormData): Promise<SaveResult> {
  await requireAdmin();
  const isNew = fd.get("mode") === "new";
  const slug = String(fd.get("slug") ?? "").trim();
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  if (!isSlug(slug)) return { ok: false, message: "The address may only use lowercase letters, numbers and dashes." };
  const title = s("title");
  const description = s("description");
  const date = s("date");
  if (!title) return { ok: false, message: "Add a title." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, message: "Add a publish date." };
  try {
    const existing = await loadPost(slug);
    if (isNew && existing) return { ok: false, message: "A post with this address already exists. Change the address." };
    if (!isNew && !existing) return { ok: false, message: "This post no longer exists." };
    if (!isNew && String(fd.get("sha") ?? "") !== String(existing?.sha ?? "")) {
      return { ok: false, message: "This post was saved somewhere else since you opened it. Reload and make your change again." };
    }
    let cover = s("cover");
    const file = fd.get("coverFile");
    if (file instanceof File && file.size > 0) cover = await saveCover(slug, file);
    if (fd.get("removeCover") === "on") cover = "";
    const post: Post = {
      slug,
      title,
      description,
      date,
      updated: s("updated") || date,
      cover,
      coverAlt: s("coverAlt"),
      draft: fd.get("draft") === "on",
      body: String(fd.get("body") ?? ""),
    };
    await savePost(post, existing?.sha ?? null, isNew);
  } catch (e) {
    return { ok: false, message: e instanceof ImageError ? e.message : errorMessage(e) };
  }
  if (isNew) redirect(`/admin/blog/${slug}/?saved=1`);
  return { ok: true, message: savedMessage() };
}

export async function deletePostAction(fd: FormData) {
  await requireAdmin();
  const slug = String(fd.get("slug") ?? "");
  if (isSlug(slug)) await deletePost(slug);
  redirect("/admin/blog/");
}
