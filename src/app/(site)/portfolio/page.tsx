import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { BeforeAfter } from "@/components/BeforeAfter";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { PortfolioPair } from "@/components/PortfolioPair";
import { CutLine, FaqList, JsonLd, SectionHead } from "@/components/ui";
import { PORTFOLIO as P, PORTFOLIO_ITEMS as ITEMS, PORTFOLIO_INDEXABLE } from "@/lib/portfolio";
import { SITE, abs, breadcrumbLd, faqLd, graph, webPageLd, OG_BASE } from "@/lib/site";

const PATH = "/portfolio/";
const TITLE = P.seo.title;
const DESC = P.seo.description;
const FEATURED = ITEMS.at(0); // the first sample in the admin list leads the page, and closes the grid so it isn't shown twice in a row

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: PATH },
  // Kept out of search results until there are enough samples to make the page worth finding.
  robots: PORTFOLIO_INDEXABLE ? undefined : { index: false, follow: true },
  openGraph: { ...OG_BASE, title: TITLE, description: DESC, url: PATH },
};

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Portfolio", href: PATH },
];

const ld = graph([
  {
    ...webPageLd({ path: PATH, title: TITLE, description: DESC, about: `${SITE.url}/#org` }),
    "@type": "CollectionPage",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: ITEMS.length,
      itemListElement: ITEMS.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "ImageObject",
          "@id": `${abs(PATH)}#${item.id}`,
          name: item.title,
          description: item.work,
          contentUrl: abs(item.afterImage),
          caption: item.afterAlt,
          creator: { "@id": `${SITE.url}/#org` },
        },
      })),
    },
  },
  ...(P.faq.items.length ? [faqLd(P.faq.items)] : []),
  breadcrumbLd(crumbs),
]);

export default function PortfolioRoute() {
  return (
    <>
      <JsonLd data={ld} />
      <PageHero
        crumbs={crumbs}
        title={
          <>
            {P.hero.h1[0]}
            <span className="hl">{P.hero.h1[1]}</span>
          </>
        }
        answer={P.hero.answer}
        primary={{ label: P.cta.button, href: "/#free" }}
        secondary={{ label: "See the samples", href: "#samples" }}
        visual={FEATURED ? <PortfolioPair item={FEATURED} sizes="(max-width: 940px) 46vw, 280px" preload /> : <BeforeAfter />}
      />

      <section id="samples" aria-labelledby="samples-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead
            id="samples-h"
            title={P.samples.h2}
            short={
              <>
                <b>{P.samples.short[0]}</b>
                {P.samples.short[1]}
              </>
            }
          />
          <PortfolioGrid items={[...ITEMS.slice(1), ...ITEMS.slice(0, 1)]} />
        </div>
      </section>

      <CutLine />

      <section id="details" aria-labelledby="details-h">
        <div className="container">
          <SectionHead
            id="details-h"
            title={P.details.h2}
            short={
              <>
                <b>{P.details.short[0]}</b>
                {P.details.short[1]}
              </>
            }
          />
          <dl className="pf-details">
            {P.details.items.map(([h, p]) => (
              <div key={h}>
                <dt>{h}</dt>
                <dd>{p}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {P.faq.items.length > 0 && (
        <section id="faq" aria-labelledby="faq-h" style={{ paddingTop: 0 }}>
          <div className="container faq-grid">
            <div className="faq-side">
              <h2 id="faq-h">{P.faq.h2}</h2>
            </div>
            <FaqList items={P.faq.items} />
          </div>
        </section>
      )}

      <section aria-labelledby="pf-cta-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="pf-cta">
            <div>
              <span className="eyebrow">{P.cta.eyebrow}</span>
              <h2 id="pf-cta-h">{P.cta.h2}</h2>
              <p>{P.cta.text}</p>
            </div>
            <div className="pf-cta-act">
              <Link className="btn btn-primary" href="/#free">
                {P.cta.button}
              </Link>
              <Link className="pf-cta-link" href="/pricing/">
                See pricing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
