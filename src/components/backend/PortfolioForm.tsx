"use client";

import { useActionState, useState } from "react";
import type { PortfolioItem } from "@/lib/portfolio-item";
import type { SaveResult } from "./JsonEditor";
import { AdminPhoto } from "./AdminPhoto";

const SIZE = 1000;

/**
 * Turn any photo into a 1000 × 1000 JPG before upload. Keeps saves small and drops hidden
 * camera data such as the GPS position. `fit: "contain"` adds white space instead of cropping.
 */
async function toSquareJpg(file: File, fit: "cover" | "contain"): Promise<File> {
  const bmp = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparent PNG cutouts get a white background
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.imageSmoothingQuality = "high";
  const k = (fit === "cover" ? Math.max : Math.min)(SIZE / bmp.width, SIZE / bmp.height);
  const [w, h] = [bmp.width * k, bmp.height * k];
  ctx.drawImage(bmp, (SIZE - w) / 2, (SIZE - h) / 2, w, h);
  bmp.close();
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.86));
  if (!blob) throw new Error("Could not read the photo");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

type Picked = { file: File; url: string };

function PhotoField({ side, value, picked, onPick, alt, onAlt }: { side: "Before" | "After"; value: string; picked: Picked | null; onPick: (p: Picked) => void; alt: string; onAlt: (v: string) => void }) {
  const [error, setError] = useState("");
  const before = side === "Before";
  const src = picked?.url || value;
  return (
    <div className="f pf-field">
      <div className="fld">
        <span>{before ? "1. Before: the photo the buyer sent" : "2. After: the finished cutout"}</span>
        <label className="drop pf-drop">
          {src ? <AdminPhoto src={src} /> : <span>Choose the {side.toLowerCase()} photo</span>}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label={`${side} photo`}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setError("");
              try {
                const file = await toSquareJpg(f, before ? "cover" : "contain");
                onPick({ file, url: URL.createObjectURL(file) });
              } catch {
                setError("This photo can't be opened. Save it as JPG or PNG and try again.");
              }
            }}
          />
        </label>
        {src && <small>Click the photo to replace it.</small>}
        {error && <small className="msg err">{error}</small>}
      </div>
      <label className="fld">
        <span>Describe this photo (alt text)</span>
        <input value={alt} onChange={(e) => onAlt(e.target.value)} placeholder={before ? "Before: husky on a leash in front of a person in jeans" : "After: husky face cut out on white"} />
      </label>
    </div>
  );
}

export function PortfolioForm({ item, isNew, categories, action }: { item: PortfolioItem; isNew: boolean; categories: string[]; action: (prev: SaveResult, fd: FormData) => Promise<SaveResult> }) {
  // Text is held in state because the browser clears a form after each submit, also when saving failed.
  const [v, setV] = useState(item);
  const [before, setBefore] = useState<Picked | null>(null);
  const [after, setAfter] = useState<Picked | null>(null);
  const [state, formAction, pending] = useActionState(async (prev: SaveResult) => {
    const fd = new FormData();
    if (!isNew) fd.set("id", item.id);
    for (const k of ["title", "category", "beforeAlt", "afterAlt", "photo", "work", "product"] as const) fd.set(k, v[k]);
    if (v.published) fd.set("published", "on");
    if (before) fd.set("beforeFile", before.file);
    if (after) fd.set("afterFile", after.file);
    return action(prev, fd);
  }, null);
  const set = (k: keyof PortfolioItem) => (x: string) => setV((o) => ({ ...o, [k]: x }));

  return (
    <form action={formAction} className="f">
      <div className="bk-card f">
        <div className="pf-photos">
          <PhotoField side="Before" value={v.beforeImage} picked={before} onPick={setBefore} alt={v.beforeAlt} onAlt={set("beforeAlt")} />
          <PhotoField side="After" value={v.afterImage} picked={after} onPick={setAfter} alt={v.afterAlt} onAlt={set("afterAlt")} />
        </div>
        <p className="msg info">
          Only use photos you have written permission to show. The privacy policy promises this to every client. Keep customer names out of the title and text.
        </p>
      </div>

      <div className="bk-card f">
        <label className="fld">
          <span>Title</span>
          <input value={v.title} onChange={(e) => set("title")(e.target.value)} required maxLength={90} placeholder="Husky standing against dark jeans" />
          <small>Say what is special about this photo. A different title for every sample keeps the page from repeating itself in Google.</small>
        </label>
        <div className="f-row">
          <label className="fld">
            <span>Group (filter button)</span>
            <input value={v.category} onChange={(e) => set("category")(e.target.value)} list="pf-cats" maxLength={24} placeholder="Dogs" />
            <datalist id="pf-cats">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <small>Pick a group or type a new one.</small>
          </label>
          <label className="fld">
            <span>Made for (optional)</span>
            <input value={v.product} onChange={(e) => set("product")(e.target.value)} maxLength={40} placeholder="Party cups" />
          </label>
        </div>
        <label className="fld">
          <span>Before: what was awkward about the photo?</span>
          <textarea value={v.photo} onChange={(e) => set("photo")(e.target.value)} rows={2} />
        </label>
        <label className="fld">
          <span>After: what did you change?</span>
          <textarea value={v.work} onChange={(e) => set("work")(e.target.value)} rows={2} />
        </label>
        <label className="fld pf-check">
          <input type="checkbox" checked={v.published} onChange={(e) => setV((o) => ({ ...o, published: e.target.checked }))} />
          <span>Show on the website</span>
        </label>
      </div>

      <div className="sticky-save">
        <div className="f-actions">
          <button className="btn btn-primary" disabled={pending}>
            {pending ? "Saving…" : isNew ? "Add sample" : "Save changes"}
          </button>
          {state && <span className={`msg ${state.ok ? "ok" : "err"}`}>{state.message}</span>}
        </div>
      </div>
    </form>
  );
}
