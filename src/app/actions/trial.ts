"use server";

import { cleanText, isEmail, saveLead, type Lead } from "@/lib/server/data";
import { newId } from "@/lib/server/ids";
import { notifyAddress, sendMail } from "@/lib/server/mail";
import { pathsInFolder } from "@/lib/server/uploads";
import { SITE } from "@/lib/site";

export type TrialState = { ok: boolean; message: string } | null;

export async function submitTrial(_: TrialState, fd: FormData): Promise<TrialState> {
  // Spam checks: a hidden field people never fill, and a minimum time on the form.
  if (cleanText(fd.get("website"))) return { ok: true, message: "Thanks! We'll be in touch." };
  const started = Number(fd.get("t") ?? 0);
  if (!started || Date.now() - started < 3000) return { ok: false, message: "Please take a moment to fill in the form, then send it again." };

  const name = cleanText(fd.get("name"), 120);
  const email = cleanText(fd.get("email"), 200);
  if (!name) return { ok: false, message: "Please add your name." };
  if (!isEmail(email)) return { ok: false, message: "Please check your email address." };

  const key = cleanText(fd.get("key"), 60);
  let photos: Lead["photos"] = [];
  try {
    photos = JSON.parse(String(fd.get("photos") ?? "[]"));
  } catch {}
  if (!/^[a-z0-9]{16,40}$/.test(key) || !Array.isArray(photos) || photos.length < 1 || photos.length > 3 || !pathsInFolder(photos.map((p) => p.path), `trial/${key}/`)) {
    return { ok: false, message: "Please add 1 to 3 customer photos." };
  }
  photos = photos.map((p) => ({ path: String(p.path), name: String(p.name).slice(0, 120), size: Number(p.size) || 0 }));

  const lead: Lead = {
    id: newId(),
    createdAt: new Date().toISOString(),
    name,
    email,
    shop: cleanText(fd.get("shop"), 300),
    sells: cleanText(fd.get("sells"), 200),
    product: cleanText(fd.get("product"), 300),
    notes: cleanText(fd.get("notes"), 2000),
    photos,
    status: "new",
    adminNote: "",
  };
  try {
    await saveLead(lead);
  } catch (e) {
    console.error(e);
    return { ok: false, message: `Sorry, something went wrong. Please email your photos to ${SITE.email}.` };
  }
  await sendMail(
    notifyAddress(),
    `New free trial: ${name}`,
    `${name} <${email}>\nShop: ${lead.shop}\nSells: ${lead.sells}\nProduct: ${lead.product}\nPhotos: ${photos.length}\n\n${lead.notes}\n\nOpen: ${SITE.url}/admin/leads/${lead.id}/`,
  );
  return { ok: true, message: "Thanks! Your photos are in. We'll email your 3 free print-ready files within 24 hours." };
}
