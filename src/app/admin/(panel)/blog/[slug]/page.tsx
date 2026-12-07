import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { loadPost } from "@/lib/server/blog-admin";
import { isSlug } from "@/lib/post-format";
import { PostEditor } from "@/components/backend/PostEditor";
import { ConfirmButton } from "@/components/backend/ConfirmButton";
import { deletePostAction, savePostAction } from "../actions";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPost({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const { saved } = await searchParams;
  if (!isSlug(slug)) notFound();
  const r = await loadPost(slug);
  if (!r) notFound();
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/blog/">
            ← Blog
          </Link>
          <h1>{r.post.title}</h1>
        </div>
        <div className="f-actions">
          {!r.post.draft && (
            <a className="btn btn-ghost btn-sm" href={`/blog/${slug}/`} target="_blank" rel="noopener">
              View on site ↗
            </a>
          )}
          <form action={deletePostAction}>
            <input type="hidden" name="slug" value={slug} />
            <ConfirmButton className="btn btn-danger btn-sm" message="Delete this post? It disappears from the site after the next update.">
              Delete post
            </ConfirmButton>
          </form>
        </div>
      </div>
      <PostEditor isNew={false} sha={r.sha ?? ""} post={r.post} action={savePostAction} savedNotice={saved === "1"} />
    </>
  );
}
