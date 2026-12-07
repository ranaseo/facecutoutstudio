import "server-only";
import { getSession } from "./session";
import { getOrder } from "./data";

export type UploadPurpose = "trial" | "order" | "delivery";

export type UploadRule = { allowedContentTypes: string[]; maximumSizeInBytes: number };

const IMAGES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MB = 1024 * 1024;

/**
 * Decide whether an upload to `pathname` is allowed for this request, and with which limits.
 * trial:    anyone (free trial form)   → trial/<key>/<file>, images only, 15 MB
 * order:    logged-in client           → uploads/<clientId>/<key>/<file>, images, PDF, ZIP, 50 MB
 * delivery: admin                      → deliveries/<orderId>/<file>, any file, 200 MB
 */
export async function uploadRule(pathname: string, purpose: string): Promise<UploadRule> {
  const parts = pathname.split("/");
  const okName = (n: string | undefined) => !!n && /^[\w.\- ()]{1,120}$/.test(n) && !n.startsWith(".");
  const okKey = (k: string | undefined) => !!k && /^[a-z0-9]{16,40}$/.test(k);
  if (purpose === "trial") {
    if (parts.length === 3 && parts[0] === "trial" && okKey(parts[1]) && okName(parts[2])) {
      return { allowedContentTypes: IMAGES, maximumSizeInBytes: 15 * MB };
    }
  }
  if (purpose === "order") {
    const s = await getSession();
    if (s?.role === "client" && parts.length === 4 && parts[0] === "uploads" && parts[1] === s.id && okKey(parts[2]) && okName(parts[3])) {
      return { allowedContentTypes: [...IMAGES, "application/pdf", "application/zip", "application/x-zip-compressed"], maximumSizeInBytes: 50 * MB };
    }
  }
  if (purpose === "delivery") {
    const s = await getSession();
    if (s?.role === "admin" && parts.length === 3 && parts[0] === "deliveries" && okName(parts[2]) && (await getOrder(parts[1]))) {
      return { allowedContentTypes: ["*/*"], maximumSizeInBytes: 200 * MB };
    }
  }
  throw new Error("Upload not allowed.");
}

/** Every path must sit in the folder this form was given (trial/<key>/ or uploads/<client>/<key>/). */
export function pathsInFolder(paths: string[], folder: string): boolean {
  return paths.every((p) => p.startsWith(folder) && p.slice(folder.length).length > 0 && !p.slice(folder.length).includes("/"));
}
