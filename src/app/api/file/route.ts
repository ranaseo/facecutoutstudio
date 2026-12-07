import { readFile } from "@/lib/server/store";
import { getSession } from "@/lib/server/session";
import { getOrder } from "@/lib/server/data";

// Streams a private file to someone allowed to see it.
// Admin: any file. Client: their own uploads, and deliveries for their own orders.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const path = url.searchParams.get("path") ?? "";
  const download = url.searchParams.get("download") === "1";
  if (!path || path.includes("..")) return new Response("Bad request", { status: 400 });

  const s = await getSession();
  let allowed = s?.role === "admin";
  if (!allowed && s?.role === "client") {
    const parts = path.split("/");
    if (parts[0] === "uploads" && parts[1] === s.id) allowed = true;
    if (parts[0] === "deliveries") {
      const order = await getOrder(parts[1] ?? "");
      allowed = !!order && order.clientId === s.id;
    }
  }
  if (!allowed) return new Response("Not found", { status: 404 });

  const f = await readFile(path);
  if (!f) return new Response("Not found", { status: 404 });
  const name = path.split("/").pop() ?? "file";
  return new Response(f.stream, {
    headers: {
      "Content-Type": f.contentType,
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${name.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
