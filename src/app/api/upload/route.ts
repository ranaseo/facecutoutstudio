import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { uploadRule } from "@/lib/server/uploads";

// Issues short-lived tokens so browsers upload straight to the private Blob store.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const { purpose } = JSON.parse(clientPayload || "{}") as { purpose?: string };
        const rule = await uploadRule(pathname, purpose ?? "");
        return { ...rule, addRandomSuffix: false, allowOverwrite: false };
      },
    });
    return Response.json(json);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
