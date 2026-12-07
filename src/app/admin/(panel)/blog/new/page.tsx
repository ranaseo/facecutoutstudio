import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/server/auth";
import { PostEditor } from "@/components/backend/PostEditor";
import { savePostAction } from "../actions";

export const metadata: Metadata = { title: "New post" };

export default async function NewPost() {
  await requireAdmin();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/blog/">
            ← Blog
          </Link>
          <h1>New post</h1>
        </div>
      </div>
      <PostEditor
        isNew
        sha=""
        action={savePostAction}
        post={{ slug: "", title: "", description: "", date: today, updated: today, cover: "", coverAlt: "", draft: false, body: "Start with a short answer to the question in your title.\n\n## First question a reader would ask\n\nAnswer it here.\n" }}
      />
    </>
  );
}
