import "server-only";
import { deleteRepoFile, listRepoDir, readRepoFile, writeRepoFile } from "./repo";
import { parsePost, serializePost, type Post } from "../post-format";
import { saveRepoImage } from "./images";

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
  return saveRepoImage("blog", slug, file);
}
