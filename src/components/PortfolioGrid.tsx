"use client";

import Link from "next/link";
import { useState } from "react";
import { BeforeAfter } from "./BeforeAfter";
import type { PortfolioItem } from "@/lib/portfolio";

/** Filterable grid of before/after samples, ending with a free-trial card. */
export function PortfolioGrid({ items }: { items: PortfolioItem[] }) {
  const categories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
  const [active, setActive] = useState("All");
  const shown = active === "All" ? items : items.filter((i) => i.category === active);

  return (
    <>
      {categories.length > 1 && (
        <div className="pf-filters" role="group" aria-label="Filter samples by product">
          {["All", ...categories].map((c) => (
            <button key={c} type="button" aria-pressed={active === c} onClick={() => setActive(c)}>
              {c}
              <span>{c === "All" ? items.length : items.filter((i) => i.category === c).length}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="pf-grid">
        {shown.map((item, i) => (
          <li className="pf-card" key={item.title + i}>
            <BeforeAfter
              before={item.beforeImage}
              after={item.afterImage}
              beforeAlt={item.beforeAlt}
              afterAlt={item.afterAlt}
              priority={i === 0}
              sizes="(max-width: 860px) 92vw, 560px"
            />
            <div className="pf-body">
              {item.category && <span className="pf-cat">{item.category}</span>}
              <h3>{item.title}</h3>
              <dl>
                <div>
                  <dt>The photo</dt>
                  <dd>{item.problem}</dd>
                </div>
                <div>
                  <dt>What we did</dt>
                  <dd>{item.work}</dd>
                </div>
              </dl>
              {item.files && (
                <p className="pf-files">
                  <b>Delivered as</b> {item.files}
                </p>
              )}
            </div>
          </li>
        ))}
        <li className="pf-card pf-cta">
          <span className="eyebrow">Your turn</span>
          <h3>See your own customer photo cut out.</h3>
          <p>Send 3 photos from real orders. You get the finished files back within 24 hours, free, with no card needed.</p>
          <Link className="btn btn-primary" href="/#free">
            Get 3 free cutouts →
          </Link>
          <Link className="pf-cta-link" href="/pricing/">
            or see pricing
          </Link>
        </li>
      </ul>
    </>
  );
}
