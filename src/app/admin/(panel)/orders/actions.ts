"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/server/auth";
import { cleanText, getClient, getOrder, ORDER_STATUS, saveOrder, type FileRef, type OrderStatus } from "@/lib/server/data";
import { deleteFiles } from "@/lib/server/store";
import { sendMail } from "@/lib/server/mail";
import { pathsInFolder } from "@/lib/server/uploads";
import { SITE } from "@/lib/site";

export async function updateOrder(fd: FormData) {
  await requireAdmin();
  const o = await getOrder(String(fd.get("id") ?? ""));
  if (!o) return;
  const status = String(fd.get("status") ?? "") as OrderStatus;
  const message = cleanText(fd.get("message"), 3000);
  const changed = status in ORDER_STATUS && status !== o.status;
  if (changed) {
    o.status = status;
    o.history.push({ at: new Date().toISOString(), by: "admin", text: `Status: ${ORDER_STATUS[status]}` });
  }
  if (message) o.history.push({ at: new Date().toISOString(), by: "admin", text: message });
  if (!changed && !message) return;
  await saveOrder(o);
  if (fd.get("notify") === "on") {
    const c = await getClient(o.clientId);
    if (c) {
      await sendMail(
        c.email,
        changed && status === "delivered" ? `Your files are ready: ${o.title}` : `Update on your order: ${o.title}`,
        `Hi ${c.name},\n\n${changed ? `Your order "${o.title}" is now: ${ORDER_STATUS[status]}.\n\n` : ""}${message ? `${message}\n\n` : ""}See the order and download files: ${SITE.url}/portal/orders/${o.id}/\n\nFace Cutout Studio`,
      );
    }
  }
  revalidatePath(`/admin/orders/${o.id}/`);
}

export async function addDeliverables(orderId: string, files: FileRef[]) {
  await requireAdmin();
  const o = await getOrder(orderId);
  if (!o || !files.length || !pathsInFolder(files.map((f) => f.path), `deliveries/${o.id}/`)) return { ok: false };
  const known = new Set(o.deliverables.map((d) => d.path));
  const fresh = files.filter((f) => !known.has(f.path)).map((f) => ({ path: f.path, name: String(f.name).slice(0, 120), size: Number(f.size) || 0 }));
  o.deliverables.push(...fresh);
  o.history.push({ at: new Date().toISOString(), by: "admin", text: `Added ${fresh.length} file${fresh.length === 1 ? "" : "s"}` });
  await saveOrder(o);
  revalidatePath(`/admin/orders/${o.id}/`);
  return { ok: true };
}

export async function removeDeliverable(fd: FormData) {
  await requireAdmin();
  const o = await getOrder(String(fd.get("id") ?? ""));
  const path = String(fd.get("path") ?? "");
  if (!o || !o.deliverables.some((d) => d.path === path)) return;
  await deleteFiles([path]);
  o.deliverables = o.deliverables.filter((d) => d.path !== path);
  await saveOrder(o);
  revalidatePath(`/admin/orders/${o.id}/`);
}
