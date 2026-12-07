"use client";

export type Uploaded = { path: string; name: string; size: number };

/** A random folder key for one form, e.g. "k3j9…" (lowercase letters and digits). */
export function folderKey(): string {
  const a = new Uint8Array(12);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => (b % 36).toString(36)).join("") + Date.now().toString(36);
}

export function safeFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot).toLowerCase().replace(/[^.a-z0-9]/g, "") : "";
  const base = (dot > 0 ? name.slice(0, dot) : name).replace(/[^\w\- ()]/g, "-").replace(/-+/g, "-").slice(0, 80) || "file";
  return `${base}${ext}`;
}

/**
 * Upload one file to the private store.
 * `local` is true in local development without a Blob token (files go to .data/ instead).
 */
export async function uploadFile(file: File, folder: string, purpose: "trial" | "order" | "delivery", local: boolean, onProgress?: (pct: number) => void): Promise<Uploaded> {
  const pathname = `${folder}${safeFileName(file.name)}`;
  if (local) {
    const fd = new FormData();
    fd.set("file", file);
    fd.set("pathname", pathname);
    fd.set("purpose", purpose);
    const res = await fetch("/api/local-upload/", { method: "POST", body: fd });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(j.error || "Upload failed");
    onProgress?.(100);
    return { path: pathname, name: file.name, size: file.size };
  }
  // Loaded only when someone actually uploads, so pages stay light.
  const { upload } = await import("@vercel/blob/client");
  const r = await upload(pathname, file, {
    access: "private",
    handleUploadUrl: "/api/upload/",
    clientPayload: JSON.stringify({ purpose }),
    multipart: file.size > 8 * 1024 * 1024,
    onUploadProgress: (p) => onProgress?.(p.percentage),
  });
  return { path: r.pathname, name: file.name, size: file.size };
}
