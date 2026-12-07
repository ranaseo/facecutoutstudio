"use client";

import { useRef, useState } from "react";
import { fmtSize } from "@/lib/format";
import { uploadFile, type Uploaded } from "./upload";

type Item = { id: number; name: string; size: number; pct: number; done?: Uploaded; error?: string };

/**
 * Choose or drop files; each one uploads straight away and shows progress.
 * `onChange` receives the finished uploads.
 */
export function FilePicker({
  folder,
  purpose,
  local,
  max = 3,
  accept = "image/jpeg,image/png,image/webp,image/heic",
  label = "Choose photos or drop them here",
  hint,
  onChange,
}: {
  /** Folder to upload into, or a function that returns it (called when the first file is chosen). */
  folder: string | (() => string);
  purpose: "trial" | "order" | "delivery";
  local: boolean;
  max?: number;
  accept?: string;
  label?: string;
  hint?: string;
  onChange: (files: Uploaded[], busy: boolean) => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const counter = useRef(0);
  const latest = useRef<Item[]>([]);

  const publish = (next: Item[]) => {
    latest.current = next;
    setItems(next);
    onChange(next.filter((i) => i.done).map((i) => i.done!), next.some((i) => !i.done && !i.error));
  };
  const patch = (id: number, p: Partial<Item>) => publish(latest.current.map((i) => (i.id === id ? { ...i, ...p } : i)));

  function add(list: FileList | null) {
    if (!list) return;
    const room = max - latest.current.filter((i) => !i.error).length;
    const files = Array.from(list).slice(0, Math.max(0, room));
    const used = new Set(latest.current.map((i) => i.name));
    const fresh = files.map((f) => {
      let name = f.name;
      for (let n = 2; used.has(name); n++) name = f.name.replace(/(\.[^.]+)?$/, `-${n}$1`);
      used.add(name);
      return { file: new File([f], name, { type: f.type }), item: { id: ++counter.current, name, size: f.size, pct: 0 } as Item };
    });
    publish([...latest.current, ...fresh.map((x) => x.item)]);
    for (const { file, item } of fresh) {
      uploadFile(file, typeof folder === "function" ? folder() : folder, purpose, local, (pct) => patch(item.id, { pct }))
        .then((done) => patch(item.id, { done, pct: 100 }))
        .catch((e: Error) => patch(item.id, { error: e.message.includes("content type") ? "This file type isn't allowed" : e.message.includes("size") ? "File is too large" : "Upload failed" }));
    }
  }

  const full = items.filter((i) => !i.error).length >= max;
  return (
    <div className="f" style={{ gap: 10 }}>
      {!full && (
        <div
          className={`drop${over ? " on" : ""}`}
          role="button"
          tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            add(e.dataTransfer.files);
          }}
        >
          <input ref={input} type="file" multiple={max > 1} accept={accept} onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
          <b style={{ color: "var(--ink)" }}>{label}</b>
          <br />
          <small>{hint ?? `Up to ${max} file${max > 1 ? "s" : ""}`}</small>
        </div>
      )}
      {items.length > 0 && (
        <ul className="files">
          {items.map((i) => (
            <li key={i.id}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {i.name} <small style={{ color: "var(--muted)" }}>{fmtSize(i.size)}</small>
              </span>
              {i.error ? (
                <small style={{ color: "#9B1C1C" }}>{i.error}</small>
              ) : i.done ? (
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <small style={{ color: "#17663A" }}>✓ Uploaded</small>
                  <button type="button" className="je-add" style={{ padding: "2px 8px" }} onClick={() => publish(latest.current.filter((x) => x.id !== i.id))}>
                    Remove
                  </button>
                </span>
              ) : (
                <span className="bar" aria-label={`${Math.round(i.pct)}% uploaded`}>
                  <i style={{ width: `${i.pct}%` }} />
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
