"use client";

import { createContext, useActionState, useContext, useState } from "react";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export type SaveResult = { ok: boolean; message: string } | null;

/** Friendly labels for content keys. Anything not listed is turned from camelCase into words. */
const LABELS: Record<string, string> = {
  nav: "Menu name",
  tag: "Small tag",
  blurb: "Short description (menu and cards)",
  from: "Price line",
  title: "Title",
  desc: "Meta description",
  serviceType: "Service type (schema)",
  h1: "Main heading: plain part, pink part",
  answer: "Answer paragraph (top of page)",
  chips: "Chips under the buttons: bold part, rest",
  visual: "Hero illustration",
  defQ: "Definition question (H2)",
  defA: "Definition answer",
  defIntro: "Line before the list",
  defList: "Definition list",
  facts: "Key facts: label, value",
  inclH2: "What's included: heading",
  inclShort: "What's included: bold lead, rest",
  howH2: "How it works: heading",
  howShort: "How it works: bold lead, rest",
  faqH2: "FAQ: heading",
  incl: "What's included: title, text",
  steps: "How it works: label, title, text",
  specsH2: "Specs: heading",
  specsShort: "Specs: bold lead, rest",
  specsHead: "Specs table: column headings",
  specs: "Specs table: rows",
  specsCaption: "Specs table: caption",
  plans: "Price plans",
  offers: "Prices in schema",
  faq: "Questions and answers",
  related: "Related services (page addresses)",
  q: "Question",
  a: "Answer",
  name: "Name",
  price: "Price",
  unit: "Per",
  items: "List items",
  cta: "Button text",
  kind: "Button style",
  href: "Button link",
  featured: "Highlight this plan",
  intro: "Intro line",
  linkUrl: "Link address",
  linkLabel: "Link text",
  id: "Anchor id (no spaces)",
  customNote: "Note under the plans",
  rows: "Price table rows",
  service: "Service",
  link: "Link address",
  counts: "Counts toward a plan as",
  included: "What's included",
  text: "Text",
  faqGroups: "FAQ sections",
  seo: "Google title and description",
  shareText: "Text when shared on Facebook, WhatsApp…",
  hero: "Top of the page (hero)",
  primaryButton: "Main button text",
  secondaryButton: "Second button text",
  secondaryLink: "Second button link",
  stickers: "Stickers on the before/after picture",
  caption: "Caption under the picture or table",
  what: "“What is…” section",
  eyebrow: "Small label above the heading",
  h2: "Heading (H2)",
  short: "Line under the heading: bold part, rest",
  listIntro: "Line before the list",
  list: "List",
  factsTitle: "Key facts box: title",
  services: "Services section",
  featuredTag: "Big tile: small tag",
  featuredTitle: "Big tile: title",
  featuredText: "Big tile: text",
  featuredStats: "Big tile: numbers (big, small)",
  featuredPrice: "Big tile: price line",
  featuredLinkText: "Big tile: link text",
  lastTileTag: "Last tile: small tag",
  lastTileTitle: "Last tile: title",
  lastTileLinkText: "Last tile: link text",
  how: "How it works",
  head: "Table: column headings",
  photos: "Photo guide",
  goodLabel: "Good box: small label",
  goodTitle: "Good box: title",
  good: "Good box: list",
  badLabel: "Avoid box: small label",
  badTitle: "Avoid box: title",
  bad: "Avoid box: list",
  turnaround: "Turnaround (dark section)",
  timeline: "Timeline: who, when, text",
  tableHead: "Table: column headings",
  compare: "Compare table",
  pricing: "Pricing section",
  fine: "Small print under the plans",
  author: "About the founder",
  quote: "Quote",
  bio: "Bio (after the founder's name)",
  creds: "Badges: bold part, rest",
  stepsHome: "Steps",
  onThisPage: "“On this page” bar labels",
  beforeImage: "Before photo (the customer's original)",
  afterImage: "After photo (the finished cutout)",
  beforeAlt: "Before photo description (alt text)",
  afterAlt: "After photo description (alt text)",
  photo: "Founder photo",
  photoAlt: "Founder photo description (alt text)",
  face: "Face cutout ($ per face)",
  print: "Print-ready file ($ per file)",
  sticker: "Sticker & confetti sheet ($ per sheet)",
  tattoo: "Face tattoo sheet ($ per sheet)",
  etsySet: "Etsy listing photo set ($ per listing)",
  etsyTags: "Etsy title and tags ($ per listing)",
  shopify: "Shopify product image ($ per image)",
  starter: "Starter plan ($ per month)",
  growth: "Growth plan ($ per month)",
  starterFiles: "Starter plan: files per month",
  growthFiles: "Growth plan: files per month",
  email: "Contact email",
  whatsapp: "WhatsApp number (digits only, with country code, e.g. 8801917112171)",
  founder: "Founder name",
  problem: "The photo (what was wrong with it)",
  work: "What we did",
  files: "Delivered as (formats)",
  category: "Product type (used for the filter)",
  updated: "“Last updated” date shown on pages (YYYY-MM-DD)",
  homeFaqRoot: "Homepage",
};

/** Names for page sections (groups of fields) when they differ from the same key used as a list elsewhere. */
const SECTION_LABELS: Record<string, string> = { specs: "File specs section", faq: "FAQ section", pricing: "Pricing section", services: "Services section" };

const OPTIONS: Record<string, string[]> = {
  kind: ["primary", "ghost"],
  visual: ["stack", "sheet", "cup", "tags", "questions", "hub"],
};

/** Keys whose value is a fixed-size pair or triple. */
const FIXED = new Set(["h1", "inclShort", "specsShort", "howShort"]);
/** Keys that can't be changed here (they are page addresses or anchors other code relies on). */
const LOCKED = new Set(["slug", "id"]);
const LIMITS: Record<string, number> = { title: 60, desc: 155 };
const LONG = new Set(["answer", "defA", "a", "desc", "intro", "blurb", "customNote", "text", "specsCaption", "quote", "bio", "featuredText", "shareText", "fine", "caption", "description"]);
const LIMITS_EXTRA: Record<string, number> = { description: 155 };

function label(key: string) {
  if (LABELS[key]) return LABELS[key];
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

function blank(v: Json): Json {
  if (typeof v === "string") return "";
  if (typeof v === "number") return 0;
  if (typeof v === "boolean") return false;
  if (Array.isArray(v)) return v.length && Array.isArray(v[0]) ? [] : v.map(blank);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)]));
  return v;
}

function summary(v: Json, i: number): string {
  if (typeof v === "string") return v || `Item ${i + 1}`;
  if (Array.isArray(v)) return v.filter((x) => typeof x === "string").join(" · ") || `Item ${i + 1}`;
  if (v && typeof v === "object") {
    const first = ["q", "name", "title", "service", "nav"].map((k) => (v as Record<string, Json>)[k]).find((x) => typeof x === "string" && x);
    return (first as string) || `Item ${i + 1}`;
  }
  return `Item ${i + 1}`;
}

type Uploader = (fd: FormData) => Promise<{ ok: boolean; path?: string; message?: string }>;
const UploadContext = createContext<Uploader | null>(null);

/** Fields that hold an image path, with the shape the image should have. */
const IMAGE_FIELDS: Record<string, string> = {
  beforeImage: "Portrait, about 1000 × 1100 px. Upload both photos to replace the drawing.",
  afterImage: "Same size and framing as the before photo.",
  photo: "Portrait 4:5, about 800 × 1000 px.",
};

function ImageField({ k, value, onChange }: { k: string; value: string; onChange: (v: string) => void }) {
  const upload = useContext(UploadContext);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const src = preview || value;
  return (
    <div className="fld">
      <span>{label(k)}</span>
      <div className="img-field">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" />
        ) : (
          <div className="img-empty">No photo</div>
        )}
        <div className="f" style={{ gap: 8 }}>
          <small>{IMAGE_FIELDS[k]} JPG, PNG or WebP, under 3 MB.</small>
          {upload && (
            <label className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start", cursor: "pointer" }}>
              {busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                disabled={busy}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setError("");
                  setBusy(true);
                  const fd = new FormData();
                  fd.set("file", file);
                  fd.set("field", k);
                  const r = await upload(fd).catch(() => ({ ok: false, message: "Upload failed." }) as const);
                  setBusy(false);
                  if (r.ok && "path" in r && r.path) {
                    setPreview(URL.createObjectURL(file));
                    onChange(r.path);
                  } else setError(("message" in r && r.message) || "Upload failed.");
                }}
              />
            </label>
          )}
          {value && (
            <button
              type="button"
              className="je-add"
              onClick={() => {
                setPreview("");
                onChange("");
              }}
            >
              Remove photo
            </button>
          )}
          {error && <small style={{ color: "#9B1C1C" }}>{error}</small>}
          {preview && <small style={{ color: "#17663A" }}>Uploaded. Click “Save changes” to put it on the site.</small>}
        </div>
      </div>
    </div>
  );
}

function Text({ k, value, onChange, labelText }: { k: string; value: string; onChange: (v: string) => void; labelText?: string }) {
  const limit = LIMITS[k] ?? LIMITS_EXTRA[k];
  const long = LONG.has(k) || value.length > 70 || value.includes("\n");
  const opts = OPTIONS[k];
  return (
    <label className="fld">
      {labelText !== "" && <span>{labelText ?? label(k)}</span>}
      {opts ? (
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {opts.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : LOCKED.has(k) ? (
        <input value={value} readOnly disabled />
      ) : long ? (
        <textarea value={value} rows={Math.min(10, Math.max(2, Math.ceil(value.length / 65)))} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {limit && <small className={`count${value.length > limit ? " over" : ""}`}>{value.length} / {limit}</small>}
    </label>
  );
}

function Field({ k, value, onChange, fixed, depth = 0, bare }: { k: string; value: Json; onChange: (v: Json) => void; fixed?: boolean; depth?: number; bare?: boolean }) {
  if (typeof value === "string") return k in IMAGE_FIELDS ? <ImageField k={k} value={value} onChange={onChange} /> : <Text k={k} value={value} onChange={onChange} />;
  if (typeof value === "number")
    return (
      <label className="fld">
        <span>{label(k)}</span>
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </label>
    );
  if (typeof value === "boolean")
    return (
      <label className="fld" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} style={{ width: "auto" }} />
        <span>{label(k)}</span>
      </label>
    );
  if (Array.isArray(value)) return <ArrayField k={k} value={value} onChange={onChange} fixed={fixed || FIXED.has(k)} />;
  if (value && typeof value === "object") {
    const inner = (
      <div className="je-obj">
        {Object.entries(value).map(([ck, cv]) => (
          <Field key={ck} k={ck} value={cv} depth={depth + 1} onChange={(nv) => onChange({ ...value, [ck]: nv })} />
        ))}
      </div>
    );
    if (bare || depth === 0) return inner;
    // A page section: collapsible, closed by default, so long pages stay easy to scan.
    return (
      <details className="je-item je-section">
        <summary>
          <span className="t">{SECTION_LABELS[k] ?? label(k)}</span>
          <span className="je-open">Edit</span>
        </summary>
        <div className="je-body">{inner}</div>
      </details>
    );
  }
  return null;
}

function ArrayField({ k, value, onChange, fixed }: { k: string; value: Json[]; onChange: (v: Json) => void; fixed?: boolean }) {
  const set = (i: number, v: Json) => onChange(value.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i: number) => {
    if (confirm("Remove this item?")) onChange(value.filter((_, j) => j !== i));
  };
  const add = () => onChange([...value, value.length ? blank(value[value.length - 1]) : ""]);
  const allStrings = value.every((x) => typeof x === "string");
  const tuples = value.length > 0 && value.every((x) => Array.isArray(x) && x.every((y) => typeof y === "string"));

  // A fixed pair/triple of strings: show side by side.
  if (fixed && allStrings) {
    return (
      <fieldset className="je-group">
        <legend>{label(k)}</legend>
        <div className="je-tuple">
          {value.map((x, i) => (
            <Text key={i} k={`${k}.${i}`} value={x as string} labelText="" onChange={(v) => set(i, v)} />
          ))}
        </div>
      </fieldset>
    );
  }

  const tools = (i: number) =>
    fixed ? null : (
      <span className="je-tools">
        <button type="button" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
        <button type="button" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
        <button type="button" onClick={() => remove(i)} aria-label="Remove">✕</button>
      </span>
    );

  return (
    <fieldset className="je-group">
      <legend>{label(k)}</legend>
      <div className="je-arr">
        {value.map((x, i) =>
          typeof x === "string" ? (
            <div className="je-row" key={i}>
              <Text k={k === "related" ? "related" : "item"} value={x} labelText="" onChange={(v) => set(i, v)} />
              {tools(i)}
            </div>
          ) : tuples ? (
            <div className="je-row" key={i}>
              <div className="je-tuple">
                {(x as string[]).map((y, yi) => (
                  <Text key={yi} k="cell" value={y} labelText="" onChange={(v) => set(i, (x as string[]).map((z, zi) => (zi === yi ? v : z)))} />
                ))}
              </div>
              {tools(i)}
            </div>
          ) : (
            <details className="je-item" key={i}>
              <summary>
                <span className="t">{summary(x, i)}</span>
                {tools(i)}
              </summary>
              <div className="je-body">
                <Field k={k} value={x} bare onChange={(v) => set(i, v)} />
              </div>
            </details>
          ),
        )}
        {!fixed && (
          <button type="button" className="je-add" onClick={add}>
            + Add {k === "faq" ? "question" : "item"}
          </button>
        )}
      </div>
    </fieldset>
  );
}

/**
 * Edits any JSON content document as a form, then sends it to `action` as the "json" field.
 * Keys can't be added or removed (pages depend on them); list items can.
 */
export function JsonEditor({
  initial,
  action,
  hidden,
  rootKey = "root",
  uploadImage,
}: {
  rootKey?: string;
  /** Server action that stores an uploaded image and returns its path (enables photo fields). */
  uploadImage?: Uploader;
  initial: Json;
  action: (prev: SaveResult, fd: FormData) => Promise<SaveResult>;
  hidden?: Record<string, string>;
}) {
  const [value, setValue] = useState<Json>(initial);
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="je">
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <input type="hidden" name="json" value={JSON.stringify(value)} />
      <UploadContext value={uploadImage ?? null}>
        <Field k={rootKey} value={value} onChange={setValue} />
      </UploadContext>
      <div className="sticky-save">
        <div className="f-actions">
          <button className="btn btn-primary" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </button>
          {state && <span className={`msg ${state.ok ? "ok" : "err"}`}>{state.message}</span>}
        </div>
      </div>
    </form>
  );
}
