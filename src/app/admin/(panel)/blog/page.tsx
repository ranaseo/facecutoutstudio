import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { listPosts } from "@/lib/server/blog-admin";
import { errorMessage } from "@/lib/server/content-admin";
import { dateLabel } from "@/lib/content";
import type { Post } from "@/lib/post-format";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogAdmin() {
  await requireAdmin();
  let posts: Post[] = [];
  let error = "";
  try {
    posts = await listPosts();
  } catch (e) {
    error = errorMessage(e);
  }
  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Blog</h1>
          <p>Write guides that bring sellers in from Google and AI search. New posts go live in about 1–2 minutes.</p>
        </div>
        <Link className="btn btn-primary" href="/admin/blog/new/">
          New post
        </Link>
      </div>
      {error && <p className="msg err">{error}</p>}
      <div className="bk-card bk-scroll">
        {posts.length === 0 ? (
          <p className="bk-empty">No posts yet.</p>
        ) : (
          <table className="bk-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Published</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.slug}>
                  <td>
                    <Link href={`/admin/blog/${p.slug}/`}>{p.title}</Link>
                    <br />
                    <small>/blog/{p.slug}/</small>
                  </td>
                  <td>{p.date ? dateLabel(p.date) : "–"}</td>
                  <td>
                    <span className={`pill ${p.draft ? "off" : "ok"}`}>{p.draft ? "Draft" : "Published"}</span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {!p.draft && (
                      <a href={`/blog/${p.slug}/`} target="_blank" rel="noopener">
                        View ↗
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
