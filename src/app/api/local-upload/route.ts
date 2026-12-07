import { putFile, usingLocalStore } from "@/lib/server/store";
import { uploadRule } from "@/lib/server/uploads";

// Local development only: stands in for direct-to-Blob uploads when no Blob token is set.
export async function POST(request: Request) {
  if (!usingLocalStore) return new Response("Not found", { status: 404 });
  const form = await request.formData();
  const file = form.get("file");
  const pathname = String(form.get("pathname") ?? "");
  const purpose = String(form.get("purpose") ?? "");
  if (!(file instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  try {
    const rule = await uploadRule(pathname, purpose);
    if (file.size > rule.maximumSizeInBytes) throw new Error("File too large");
    if (!rule.allowedContentTypes.includes("*/*") && !rule.allowedContentTypes.includes(file.type)) throw new Error("File type not allowed");
    await putFile(pathname, file, file.type);
    return Response.json({ pathname });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
