"use server";

import { redirect } from "next/navigation";
import { adminPassword } from "@/lib/server/auth";
import { clearSession, safeEqual, setSession } from "@/lib/server/session";

export type LoginState = { error: string } | null;

export async function loginAdmin(_: LoginState, fd: FormData): Promise<LoginState> {
  const expected = adminPassword();
  if (!expected) return { error: "ADMIN_PASSWORD is not set in Vercel yet." };
  const given = String(fd.get("password") ?? "");
  if (!given || !safeEqual(given, expected)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "Wrong password." };
  }
  await setSession({ role: "admin" });
  redirect("/admin/");
}

export async function logout() {
  await clearSession();
  redirect("/admin/login/");
}
