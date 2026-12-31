"use client";

import { useState } from "react";

/** Square photo in the admin. A photo saved a moment ago isn't on the live site yet, so say so instead of showing a broken image. */
export function AdminPhoto({ src, alt = "" }: { src: string; alt?: string }) {
  const [failed, setFailed] = useState("");
  if (!src) return <span className="pf-ph">No photo</span>;
  if (failed === src) return <span className="pf-ph">Saved, live in 1–2 min</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="pf-ph"
      src={src}
      alt={alt}
      onError={() => setFailed(src)}
      ref={(el) => {
        // The image can fail before React attaches onError.
        if (el?.complete && el.naturalWidth === 0) setFailed(src);
      }}
    />
  );
}
