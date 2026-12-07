import { fileUrl, fmtSize, isImage } from "@/lib/format";
import type { FileRef } from "@/lib/server/data";

/** Grid of private files: image previews, other files as names. Links open the full file. */
export function Thumbs({ files }: { files: FileRef[] }) {
  if (!files.length) return <p className="bk-empty">No files.</p>;
  return (
    <div className="thumbs">
      {files.map((f) => (
        <a key={f.path} href={fileUrl(f.path)} target="_blank" rel="noopener">
          {isImage(f.name) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fileUrl(f.path)} alt={f.name} loading="lazy" />
          ) : (
            <span style={{ aspectRatio: "1", display: "grid", placeItems: "center", background: "var(--paper)", fontWeight: 700 }}>{f.name.split(".").pop()?.toUpperCase()}</span>
          )}
          <span>
            {f.name} · {fmtSize(f.size)}
          </span>
        </a>
      ))}
    </div>
  );
}
