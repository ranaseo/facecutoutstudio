import "server-only";
import { writeRepoFile } from "./repo";

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Commit an image to public/uploads/<folder>/ and return its public path. */
export async function saveRepoImage(folder: "site" | "blog" | "portfolio", baseName: string, file: File): Promise<string> {
  const ext = EXT[file.type];
  if (!ext) throw new ImageError("Image must be a JPG, PNG or WebP file.");
  if (file.size > 3 * 1024 * 1024) throw new ImageError("Image must be under 3 MB.");
  const base = baseName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";
  const name = `${base}-${Date.now().toString(36)}.${ext}`;
  await writeRepoFile(`public/uploads/${folder}/${name}`, Buffer.from(await file.arrayBuffer()), `Admin: upload image ${name}`);
  return `/uploads/${folder}/${name}`;
}

export class ImageError extends Error {}
