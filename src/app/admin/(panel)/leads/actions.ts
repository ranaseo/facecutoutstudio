"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/server/auth";
import { cleanText, getLead, LEAD_STATUS, saveLead, type LeadStatus } from "@/lib/server/data";
import { deleteFiles, deleteRecord } from "@/lib/server/store";

export async function updateLead(fd: FormData) {
  await requireAdmin();
  const lead = await getLead(String(fd.get("id") ?? ""));
  if (!lead) return;
  const status = String(fd.get("status") ?? "") as LeadStatus;
  if (status in LEAD_STATUS) lead.status = status;
  lead.adminNote = cleanText(fd.get("adminNote"), 4000);
  await saveLead(lead);
  revalidatePath(`/admin/leads/${lead.id}/`);
}

export async function deleteLead(fd: FormData) {
  await requireAdmin();
  const lead = await getLead(String(fd.get("id") ?? ""));
  if (lead) {
    await deleteFiles(lead.photos.map((p) => p.path));
    await deleteRecord(`leads/${lead.id}.json`);
  }
  redirect("/admin/leads/");
}
