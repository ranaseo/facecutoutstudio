import Image from "next/image";
import type { PortfolioItem } from "@/lib/portfolio-item";

type Photos = Pick<PortfolioItem, "beforeImage" | "beforeAlt" | "afterImage" | "afterAlt">;

/** Original photo on the left, finished cutout on the right. */
export function PortfolioPair({ item, sizes, preload }: { item: Photos; sizes: string; preload?: boolean }) {
  return (
    <div className="pf-pair">
      <figure>
        <Image src={item.beforeImage} alt={item.beforeAlt} fill sizes={sizes} preload={preload} />
        <figcaption>Before</figcaption>
      </figure>
      <figure className="after">
        <Image src={item.afterImage} alt={item.afterAlt} fill sizes={sizes} preload={preload} />
        <figcaption>After</figcaption>
      </figure>
      <span className="pf-arrow" aria-hidden="true">
        →
      </span>
    </div>
  );
}
