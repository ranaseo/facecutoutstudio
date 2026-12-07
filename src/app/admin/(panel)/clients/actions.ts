"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/server/auth";
import { cleanText, findClientByEmail, getClient, getLead, hashPassword, isEmail, saveClient, saveLead, type Client } from "@/lib/server/data";
import { newId, newPassword } from "@/lib/server/ids";

export type PasswordResult = { ok: boolean; message: string; email?: string; password?: string; href?: string } | null;

async function create(name: string, email: string, company: string): Promise<PasswordResult & { client?: Client }> {
  if (!name) return { ok: false, message: "Add a name." };
  if (!isEmail(email)) return { ok: false, message: "Check the email address." };
  if (await findClientByEmail(email)) return { ok: false, message: "A client with this email already exists." };
  const password = newPassword();
  const client: Client = { id: newId(), createdAt: new Date().toISOString(), name, email: email.toLowerCase(), company, passwordHash: await hashPassword(password), active: true };
  await saveClient(client);
  return { ok: true, message: "Client account created.", email: client.email, password, href: `/admin/clients/${client.id}/`, client };
}

export async function createClient(_: PasswordResult, fd: FormData): Promise<PasswordResult> {
  await requireAdmin();
  const r = await create(cleanText(fd.get("name"), 120), cleanText(fd.get("email"), 200), cleanText(fd.get("company"), 160));
  if (r?.ok) revalidatePath("/admin/clients/");
  return r ? { ok: r.ok, message: r.message, email: r.email, password: r.password, href: r.href } : null;
}

export async function createClientFromLead(_: PasswordResult, fd: FormData): Promise<PasswordResult> {
  await requireAdmin();
  const lead = await getLead(String(fd.get("leadId") ?? ""));
  if (!lead) return { ok: false, message: "Lead not found." };
  const r = await create(lead.name, lead.email, lead.shop);
  if (r?.ok && r.client) {
    lead.clientId = r.client.id;
    lead.status = "converted";
    await saveLead(lead);
  }
  return r ? { ok: r.ok, message: r.message, email: r.email, password: r.password, href: r.href } : null;
}

export async function resetPassword(_: PasswordResult, fd: FormData): Promise<PasswordResult> {
  await requireAdmin();
  const c = await getClient(String(fd.get("id") ?? ""));
  if (!c) return { ok: false, message: "Client not found." };
  const password = newPassword();
  c.passwordHash = await hashPassword(password);
  await saveClient(c);
  return { ok: true, message: "New password created. The old one no longer works.", email: c.email, password };
}

export async function updateClient(fd: FormData) {
  await requireAdmin();
  const c = await getClient(String(fd.get("id") ?? ""));
  if (!c) return;
  const email = cleanText(fd.get("email"), 200).toLowerCase();
  const other = isEmail(email) ? await findClientByEmail(email) : null;
  c.name = cleanText(fd.get("name"), 120) || c.name;
  c.company = cleanText(fd.get("company"), 160);
  if (isEmail(email) && (!other || other.id === c.id)) c.email = email;
  c.active = fd.get("active") === "on";
  await saveClient(c);
  revalidatePath(`/admin/clients/${c.id}/`);
}
