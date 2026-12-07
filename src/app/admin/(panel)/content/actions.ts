"use server";

import { requireAdmin } from "@/lib/server/auth";
import { commitDoc, errorMessage, isDoc, loadDoc, sameShape, savedMessage } from "@/lib/server/content-admin";
import type { SaveResult } from "@/components/backend/JsonEditor";
import { ImageError, saveRepoImage } from "@/lib/server/images";

/** Save a whole content document from the generic editor. */
export async function saveDocAction(_: SaveResult, fd: FormData): Promise<SaveResult> {
  await requireAdmin();
  const name = String(fd.get("doc") ?? "");
  if (!isDoc(name) || name === "services") return { ok: false, message: "Unknown document." };
  try {
    const value = JSON.parse(String(fd.get("json") ?? "null"));
    const { data, sha } = await loadDoc(name);
    if (String(fd.get("sha") ?? "") !== String(sha ?? "")) {
      return { ok: false, message: "Someone saved this page since you opened it. Reload and make your change again." };
    }
    const err = sameShape(data, value);
    if (err) return { ok: false, message: `Not saved: ${err}.` };
    if (name === "prices") {
      for (const [k, v] of Object.entries(value as Record<string, number>)) {
        if (!Number.isFinite(v) || v < 0) return { ok: false, message: `Not saved: ${k} must be a number of 0 or more.` };
      }
    }
    if (name === "settings") {
      const s = value as { email: string; whatsapp: string; updated: string };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email)) return { ok: false, message: "Not saved: the email address doesn't look right." };
      if (s.whatsapp && !/^\d{8,15}$/.test(s.whatsapp)) return { ok: false, message: "Not saved: WhatsApp must be digits only, with the country code (e.g. 8801XXXXXXXXX)." };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s.updated)) return { ok: false, message: "Not saved: the date must look like 2026-12-07." };
    }
    await commitDoc(name, value, sha);
    return { ok: true, message: savedMessage() };
  } catch (e) {
    return { ok: false, message: errorMessage(e) };
  }
}

/** Save one service page inside content/services.json. */
export async function saveServiceAction(_: SaveResult, fd: FormData): Promise<SaveResult> {
  await requireAdmin();
  const slug = String(fd.get("slug") ?? "");
  try {
    const value = JSON.parse(String(fd.get("json") ?? "null")) as { slug: string };
    const { data, sha } = await loadDoc("services");
    const list = data as { slug: string }[];
    const i = list.findIndex((s) => s.slug === slug);
    if (i < 0 || value.slug !== slug) return { ok: false, message: "Unknown service." };
    if (String(fd.get("sha") ?? "") !== String(sha ?? "")) {
      return { ok: false, message: "Someone saved the service pages since you opened this one. Reload and make your change again." };
    }
    const err = sameShape(list[i], value);
    if (err) return { ok: false, message: `Not saved: ${err}.` };
    const next = [...list];
    next[i] = value;
    await commitDoc("services", next, sha, `service page ${slug}`);
    return { ok: true, message: savedMessage() };
  } catch (e) {
    return { ok: false, message: errorMessage(e) };
  }
}

export type ImageUpload = { ok: boolean; path?: string; message?: string };

/** Upload an image for a content field (founder photo, before/after). Returns its public path to put in the field. */
export async function uploadSiteImage(fd: FormData): Promise<ImageUpload> {
  await requireAdmin();
  const file = fd.get("file");
  const field = String(fd.get("field") ?? "image");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose an image first." };
  try {
    const path = await saveRepoImage("site", field, file);
    return { ok: true, path };
  } catch (e) {
    return { ok: false, message: e instanceof ImageError ? e.message : errorMessage(e) };
  }
}
