import Image from "next/image";

/** Founder photo (4:5). Shows a placeholder until a photo is uploaded in the admin (Homepage → About the founder). */
export function FounderPhoto({ src, alt }: { src: string; alt: string }) {
  if (!src) {
    return (
      <div className="portrait" role="img" aria-label="Founder photo placeholder">
        Founder photo
        <br />
        (4:5, real photo)
      </div>
    );
  }
  return (
    <div className="portrait-photo">
      <Image src={src} alt={alt} fill sizes="(max-width: 700px) 260px, 360px" style={{ objectFit: "cover" }} />
    </div>
  );
}
