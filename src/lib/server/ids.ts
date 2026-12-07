import "server-only";
import { randomBytes } from "node:crypto";

/** Sortable id: date + random, e.g. 20261207-1643-a1b2c3 */
export function newId(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}-${randomBytes(3).toString("hex")}`;
}

export function newPassword(): string {
  // 12 characters, no look-alike letters
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(randomBytes(12), (b) => chars[b % chars.length]).join("");
}
