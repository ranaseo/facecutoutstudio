import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { BeforeAfter } from "@/components/BeforeAfter";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { FreeTrialSection } from "@/components/FreeTrialSection";
import { CutLine, JsonLd, SectionHead } from "@/components/ui";
import { PORTFOLIO, PORTFOLIO_ITEMS, PORTFOLIO_INDEXABLE } from "@/lib/portfolio";
import { SITE, abs, breadcrumbLd, graph, webPageLd, OG_BASE } from "@/lib/site";

const PATH = "/portfolio/";
const P = PORTFOLIO;
const TITLE = P.seo.title;
const DESC = P.seo.description;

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
      numberOfItems: PORTFOLIO_ITEMS.length,
      itemListElement: PORTFOLIO_ITEMS.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "ImageObject",
          name: item.title,
          description: `${item.problem} ${item.work}`,
          contentUrl: abs(item.afterImage),
          thumbnailUrl: abs(item.beforeImage),
          caption: item.afterAlt,
          creator: { "@id": `${SITE.url}/#org` },
        },
      })),
    },
  },
  breadcrumbLd(crumbs),
]);

export default function PortfolioPage() {
  const categories = new Set(PORTFOLIO_ITEMS.map((i) => i.category).filter(Boolean)).size;
  const chips: [string, string][] = [[String(PORTFOLIO_ITEMS.length), PORTFOLIO_ITEMS.length === 1 ? "sample" : "samples"]];
  if (categories > 1) chips.push([String(categories), "product types"]);
  chips.push(["PNG · PDF · SVG", ""]);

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
        primary={{ label: "Get 3 free cutouts →", href: "/#free" }}
        secondary={{ label: "See services", href: "/services/" }}
        chips={chips}
        visual={<BeforeAfter />}
      />

      <section id="samples" aria-labelledby="samples-h">
        <div className="container">
          <SectionHead
            id="samples-h"
            eyebrow="Samples"
            title="What does the finished file look like?"
            short={
              <>
                <b>Drag each slider</b> to compare the customer&apos;s photo with the file we delivered.
              </>
            }
          />
          <PortfolioGrid items={PORTFOLIO_ITEMS} />
        </div>
      </section>

      <CutLine />

      <section id="hard-photos" aria-labelledby="hard-h">
        <div className="container">
          <SectionHead
            id="hard-h"
            title={P.hard.h2}
            short={
              <>
                <b>{P.hard.short[0]}</b>
                {P.hard.short[1]}
              </>
            }
          />
          <div className="pf-hard">
            {P.hard.items.map(([h, p], i) => (
              <div className="pf-hard-item" key={h}>
                <span className="pf-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
          <p className="more" style={{ marginTop: 28 }}>
            <Link href="/blog/how-to-prepare-customer-photos-for-face-cutouts/">What photo to ask your buyer for →</Link>
          </p>
        </div>
      </section>

      <FreeTrialSection />
    </>
  );
}
