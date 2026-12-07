"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, cleanText, findClientByEmail, getOrder, saveClient, saveOrder, type FileRef, type Order } from "@/lib/server/data";
import { requireClient } from "@/lib/server/auth";
import { clearSession, setSession } from "@/lib/server/session";
import { newId } from "@/lib/server/ids";
import { notifyAddress, sendMail } from "@/lib/server/mail";
import { pathsInFolder } from "@/lib/server/uploads";
import { SITE } from "@/lib/site";

export type FormState = { ok: boolean; message: string } | null;

export async function loginClient(_: FormState, fd: FormData): Promise<FormState> {
  const email = cleanText(fd.get("email"), 200);
  const password = String(fd.get("password") ?? "");
  const c = email ? await findClientByEmail(email) : null;
  const ok = !!c && c.active && (await checkPassword(password, c.passwordHash));
  if (!ok || !c) {
    await new Promise((r) => setTimeout(r, 800));
    return { ok: false, message: "Email or password is wrong." };
  }
  c.lastLoginAt = new Date().toISOString();
  await saveClient(c);
  await setSession({ role: "client", id: c.id });
  redirect("/portal/");
}

export async function logoutClient() {
  await clearSession();
  redirect("/portal/login/");
}

export async function createOrder(_: FormState, fd: FormData): Promise<FormState> {
  const c = await requireClient();
  const title = cleanText(fd.get("title"), 140);
  const product = cleanText(fd.get("product"), 120);
  const key = cleanText(fd.get("key"), 60);
  let photos: FileRef[] = [];
  try {
    photos = JSON.parse(String(fd.get("photos") ?? "[]"));
  } catch {}
  if (!title) return { ok: false, message: "Give the order a name, like the customer's order number." };
  if (!product) return { ok: false, message: "Choose a product." };
  if (!/^[a-z0-9]{16,40}$/.test(key) || !Array.isArray(photos) || photos.length > 50 || !pathsInFolder(photos.map((p) => p.path), `uploads/${c.id}/${key}/`)) {
    return { ok: false, message: "Something went wrong with the uploads. Please add the files again." };
  }
  if (photos.length === 0) return { ok: false, message: "Add at least one photo." };
  const now = new Date().toISOString();
  const order: Order = {
    id: newId(),
    createdAt: now,
    updatedAt: now,
    clientId: c.id,
    clientName: c.company ? `${c.name} (${c.company})` : c.name,
    title,
    product,
    size: cleanText(fd.get("size"), 80),
    quantity: Math.min(1000, Math.max(1, Number(fd.get("quantity")) || 1)),
    notes: cleanText(fd.get("notes"), 4000),
    photos: photos.map((p) => ({ path: String(p.path), name: String(p.name).slice(0, 120), size: Number(p.size) || 0 })),
    deliverables: [],
    status: "received",
    history: [{ at: now, by: "client", text: "Order sent" }],
  };
  await saveOrder(order);
  await sendMail(notifyAddress(), `New order from ${order.clientName}: ${title}`, `${order.clientName}\n${product} ${order.size} ×${order.quantity}\n${photos.length} file(s)\n\n${order.notes}\n\nOpen: ${SITE.url}/admin/orders/${order.id}/`);
  redirect(`/portal/orders/${order.id}/?new=1`);
}

export async function messageOrder(_: FormState, fd: FormData): Promise<FormState> {
  const c = await requireClient();
  const o = await getOrder(String(fd.get("id") ?? ""));
  if (!o || o.clientId !== c.id) return { ok: false, message: "Order not found." };
  const text = cleanText(fd.get("message"), 3000);
  const revision = fd.get("revision") === "1";
  if (!text) return { ok: false, message: revision ? "Tell us what to change." : "Write a message first." };
  o.history.push({ at: new Date().toISOString(), by: "client", text: revision ? `Revision requested: ${text}` : text });
  if (revision && o.status === "delivered") o.status = "revision";
  await saveOrder(o);
  await sendMail(notifyAddress(), `${revision ? "Revision request" : "Message"} from ${o.clientName}: ${o.title}`, `${text}\n\nOpen: ${SITE.url}/admin/orders/${o.id}/`);
  revalidatePath(`/portal/orders/${o.id}/`);
  return { ok: true, message: revision ? "Revision request sent. We'll send the updated files soon." : "Message sent." };
}
