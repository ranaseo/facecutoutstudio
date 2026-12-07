import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import { getClient, type Client } from "./data";

/** Admin password from ADMIN_PASSWORD. Locally without it, the password is "admin". */
export function adminPassword(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  if (p) return p;
  return process.env.VERCEL ? null : "admin";
}

export async function isAdmin(): Promise<boolean> {
  return (await getSession())?.role === "admin";
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login/");
}

export async function currentClient(): Promise<Client | null> {
  const s = await getSession();
  if (s?.role !== "client") return null;
  const c = await getClient(s.id);
  return c && c.active ? c : null;
}

export async function requireClient(): Promise<Client> {
  const c = await currentClient();
  if (!c) redirect("/portal/login/");
  return c;
}
