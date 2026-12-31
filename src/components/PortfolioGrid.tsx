"use client";

import { useState } from "react";
import { PortfolioPair } from "./PortfolioPair";
import type { PortfolioItem } from "@/lib/portfolio-item";

/** Before/after samples with a filter by category. */
export function PortfolioGrid({ items }: { items: PortfolioItem[] }) {
  const categories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
  const [active, setActive] = useState("All");
  const shown = active === "All" ? items : items.filter((i) => i.category === active);

  return (
    <>
      {categories.length > 1 && (
        <div className="pf-filters" role="group" aria-label="Filter samples">
          {["All", ...categories].map((c) => (
            <button key={c} type="button" aria-pressed={active === c} onClick={() => setActive(c)}>
              {c}
              <span>{c === "All" ? items.length : items.filter((i) => i.category === c).length}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="pf-grid">
        {shown.map((item) => (
          <li className="pf-card" key={item.id} id={item.id}>
            <PortfolioPair item={item} sizes="(max-width: 860px) 46vw, 280px" />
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
    </>
  );
}
