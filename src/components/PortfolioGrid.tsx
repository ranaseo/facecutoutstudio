"use client";

import { useEffect, useState } from "react";
import { PortfolioPair } from "./PortfolioPair";
import type { PortfolioItem } from "@/lib/portfolio-item";

const FIRST = 12;

/**
 * Before/after samples with a filter by group. The first 12 show at once; the rest are in the page
 * (so search engines read them) but hidden until asked for, which also stops their photos from loading.
 */
export function PortfolioGrid({ items }: { items: PortfolioItem[] }) {
  const categories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
  const [active, setActive] = useState("All");
  const [all, setAll] = useState(false);
  const inGroup = active === "All" ? items : items.filter((i) => i.category === active);
  const visible = new Set((all ? inGroup : inGroup.slice(0, FIRST)).map((i) => i.id));
  const more = inGroup.length - visible.size;

  // A link to one sample (/portfolio/#husky) has to open the hidden ones first.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!items.slice(FIRST).some((i) => i.id === id)) return;
    const t = requestAnimationFrame(() => {
      setAll(true);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    });
    return () => cancelAnimationFrame(t);
  }, [items]);

  return (
    <>
      {categories.length > 1 && (
        <div className="pf-filters" role="group" aria-label="Filter samples">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={active === c}
              onClick={() => {
                setActive(c);
                setAll(false);
              }}
            >
              {c}
              <span>{c === "All" ? items.length : items.filter((i) => i.category === c).length}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="pf-grid">
        {items.map((item) => (
          <li className="pf-card" key={item.id} id={item.id} hidden={!visible.has(item.id)}>
            <PortfolioPair item={item} sizes="(max-width: 620px) 46vw, (max-width: 1080px) 23vw, 190px" />
            <div className="pf-body">
              <h3>{item.title}</h3>
              <p>
                <b>Before:</b> {item.photo}
              </p>
              <p>
                <b>After:</b> {item.work}
              </p>
              {item.product && <span className="pf-tag">Made for {item.product.toLowerCase()}</span>}
            </div>
          </li>
        ))}
      </ul>
      {more > 0 && (
        <button type="button" className="btn btn-ghost pf-more" onClick={() => setAll(true)}>
          Show {more} more
        </button>
      )}
    </>
  );
}
