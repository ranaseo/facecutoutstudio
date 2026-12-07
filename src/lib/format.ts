export function fmtDate(iso: string, withTime = false): string {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" } : { timeZone: "Asia/Dhaka" }),
  });
}

export function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function fileUrl(path: string, download = false): string {
  return `/api/file/?path=${encodeURIComponent(path)}${download ? "&download=1" : ""}`;
}

export function isImage(name: string): boolean {
  return /\.(jpe?g|png|webp|gif)$/i.test(name);
}
