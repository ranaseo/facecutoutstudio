import "server-only";
import { deleteRepoFile, listRepoDir, readRepoFile, writeRepoFile } from "./repo";
import { parsePost, serializePost, type Post } from "../post-format";

const DIR = "content/blog";

/** All posts (drafts included) from the latest commit, newest first. */
export async function listPosts(): Promise<Post[]> {
  const files = (await listRepoDir(DIR)).filter((f) => f.endsWith(".md"));
  const posts = await Promise.all(files.map((f) => loadPost(f.replace(/\.md$/, "")).then((r) => r?.post)));
  return posts.filter((p): p is Post => !!p).sort((a, b) => b.date.localeCompare(a.date));
}

export async function loadPost(slug: string): Promise<{ post: Post; sha: string | null } | null> {
  const f = await readRepoFile(`${DIR}/${slug}.md`);
  return f ? { post: parsePost(slug, f.text), sha: f.sha } : null;
}

export async function savePost(post: Post, sha: string | null, isNew: boolean) {
  await writeRepoFile(`${DIR}/${post.slug}.md`, serializePost(post), `Admin: ${isNew ? "add" : "update"} blog post "${post.title}"`, sha);
}

export async function deletePost(slug: string) {
  await deleteRepoFile(`${DIR}/${slug}.md`, `Admin: delete blog post ${slug}`);
}

/** Commit a cover image to public/uploads/blog and return its public path. */
export async function saveCover(slug: string, file: File): Promise<string> {
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[file.type];
  if (!ext) throw new Error("Cover must be a JPG, PNG or WebP image.");
  if (file.size > 3 * 1024 * 1024) throw new Error("Cover image must be under 3 MB.");
  const name = `${slug}-${Date.now().toString(36)}.${ext}`;
  await writeRepoFile(`public/uploads/blog/${name}`, Buffer.from(await file.arrayBuffer()), `Admin: cover image for ${slug}`);
  return `/uploads/blog/${name}`;
}
