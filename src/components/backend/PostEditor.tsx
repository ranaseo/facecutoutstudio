"use client";

import { useActionState, useMemo, useState } from "react";
import { marked } from "marked";
import { slugify, type Post } from "@/lib/post-format";
import type { SaveResult } from "./JsonEditor";

export function PostEditor({
  post,
  sha,
  isNew,
  action,
  savedNotice,
}: {
  post: Post;
  sha: string;
  isNew: boolean;
  action: (prev: SaveResult, fd: FormData) => Promise<SaveResult>;
  savedNotice?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, savedNotice ? { ok: true, message: "Post created. It goes live in about 1–2 minutes." } : null);
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [desc, setDesc] = useState(post.description);
  const [body, setBody] = useState(post.body);
  const [preview, setPreview] = useState(false);
  const html = useMemo(() => (preview ? (marked.parse(body, { async: false, gfm: true }) as string) : ""), [preview, body]);

  return (
    <form action={formAction} className="f">
      <input type="hidden" name="mode" value={isNew ? "new" : "edit"} />
      <input type="hidden" name="sha" value={sha} />
      <input type="hidden" name="cover" value={post.cover} />
      <div className="bk-card f">
        <label className="fld">
          <span>Title (H1)</span>
          <input
            name="title"
            value={title}
            required
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
          <small className={`count${title.length > 60 ? " over" : ""}`}>{title.length} / 60 for Google</small>
        </label>
        <label className="fld">
          <span>Page address</span>
          <input
            name="slug"
            value={slug}
            readOnly={!isNew}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugify(e.target.value));
            }}
          />
          <small>facecutoutstudio.com/blog/{slug || "…"}/ {isNew ? "" : "(can't be changed after publishing)"}</small>
        </label>
        <label className="fld">
          <span>Meta description</span>
          <textarea name="description" value={desc} rows={2} onChange={(e) => setDesc(e.target.value)} />
          <small className={`count${desc.length > 155 ? " over" : ""}`}>{desc.length} / 155</small>
        </label>
        <div className="f-row">
          <label className="fld">
            <span>Publish date</span>
            <input type="date" name="date" defaultValue={post.date} required />
          </label>
          <label className="fld">
            <span>Last updated</span>
            <input type="date" name="updated" defaultValue={post.updated} />
          </label>
          <label className="fld" style={{ flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "end", paddingBottom: 10 }}>
            <input type="checkbox" name="draft" defaultChecked={post.draft} style={{ width: "auto" }} />
            <span>Draft (hidden from the site)</span>
          </label>
        </div>
      </div>

      <div className="bk-card f">
        <h2 style={{ margin: 0 }}>Cover image</h2>
        {post.cover && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover} alt="" style={{ maxWidth: 320, borderRadius: 12 }} />
            <label className="fld" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <input type="checkbox" name="removeCover" style={{ width: "auto" }} />
              <span>Remove cover</span>
            </label>
          </>
        )}
        <div className="f-row">
          <label className="fld">
            <span>{post.cover ? "Replace with" : "Upload"} (JPG, PNG or WebP, under 3 MB, ideally 1600 × 900)</span>
            <input type="file" name="coverFile" accept="image/jpeg,image/png,image/webp" />
          </label>
          <label className="fld">
            <span>Image description (alt text)</span>
            <input name="coverAlt" defaultValue={post.coverAlt} />
          </label>
        </div>
      </div>

      <div className="bk-card f">
        <div className="f-actions" style={{ justifyContent: "space-between" }}>
          <h2 style={{ margin: 0 }}>Article</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPreview((p) => !p)}>
            {preview ? "Edit" : "Preview"}
          </button>
        </div>
        <small style={{ color: "var(--muted)" }}>
          Markdown: <code>## Heading</code>, <code>**bold**</code>, <code>- list item</code>, <code>[link text](/pricing/)</code>, <code>| table | row |</code>. Prices like{" "}
          <code>{"{face}"}</code> are filled in automatically.
        </small>
        <textarea name="body" value={body} onChange={(e) => setBody(e.target.value)} rows={26} style={{ display: preview ? "none" : undefined, fontFamily: "ui-monospace, Menlo, monospace", fontSize: 14 }} className="fld" />
        {preview && <div className="md-preview post-body" dangerouslySetInnerHTML={{ __html: html }} />}
      </div>

      <div className="sticky-save">
        <div className="f-actions">
          <button className="btn btn-primary" disabled={pending}>
            {pending ? "Saving…" : isNew ? "Publish post" : "Save changes"}
          </button>
          {state && <span className={`msg ${state.ok ? "ok" : "err"}`}>{state.message}</span>}
        </div>
      </div>
    </form>
  );
}
