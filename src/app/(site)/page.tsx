import type { Metadata } from "next";
import Link from "next/link";
import { BeforeAfter } from "@/components/BeforeAfter";
import { FounderPhoto } from "@/components/FounderPhoto";
import { Toc } from "@/components/Toc";
import { FreeTrialSection } from "@/components/FreeTrialSection";
import { CutLine, DataTable, FaqList, JsonLd, KeyFacts, Plan, SectionHead } from "@/components/ui";
import { HOME, HOME_FAQ, HOME_PLANS, SERVICES } from "@/lib/home";
import { FAQ_COUNT } from "@/lib/faq";
import { Rich, prices } from "@/lib/content";
import { SITE, abs, faqLd, graph, OG_BASE } from "@/lib/site";

const H = HOME;
const TITLE = H.seo.title;
const DESC = H.seo.description;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: "/" },
  openGraph: { ...OG_BASE,
    title: TITLE,
    description: H.seo.shareText,
    url: "/",
  },
};

const ld = graph([
  {
    "@type": "Organization",
    "@id": `${SITE.url}/#org`,
    name: SITE.name,
    url: `${SITE.url}/`,
    logo: { "@type": "ImageObject", url: abs("/brand/logo-horizontal-2000w.png"), width: 2000, height: 534 },
    email: SITE.email,
    description:
      "Face Cutout Studio prepares print-ready face cutouts, sticker and tattoo sheets, print files and listing images for sellers of personalized party products.",
    founder: { "@id": `${SITE.url}/#founder` },
    address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
    areaServed: SITE.areaServed,
    knowsAbout: [
      "Face cutout design",
      "Face on a stick",
      "Background removal",
      "Print-ready files",
      "Die-cut sticker design",
      "Temporary tattoo design",
      "Etsy listing images",
    ],
  },
  {
    "@type": "Person",
    "@id": `${SITE.url}/#founder`,
    name: SITE.founder,
    jobTitle: "Founder & Photoshop Expert",
    worksFor: { "@id": `${SITE.url}/#org` },
    url: `${SITE.url}/about/#founder`,
    ...(H.author.photo ? { image: `${SITE.url}${H.author.photo}` } : {}),
    knowsAbout: ["Photoshop editing", "Photo editing", "Face cutouts", "Vector tracing", "Vector line art", "Flat vector illustration", "Raster to vector conversion"],
  },
  {
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: `${SITE.url}/`,
    name: SITE.name,
    inLanguage: "en-US",
    publisher: { "@id": `${SITE.url}/#org` },
  },
  {
    "@type": "WebPage",
    "@id": `${SITE.url}/#webpage`,
    url: `${SITE.url}/`,
    name: TITLE,
    description: DESC,
    isPartOf: { "@id": `${SITE.url}/#website` },
    about: { "@id": `${SITE.url}/#service` },
    author: { "@id": `${SITE.url}/#founder` },
    datePublished: "2026-10-12",
    dateModified: SITE.updated,
    inLanguage: "en-US",
    primaryImageOfPage: abs(SITE.ogImage),
  },
  {
    "@type": "Service",
    "@id": `${SITE.url}/#service`,
    name: "Face cutout design service",
    serviceType: "Face cutout design and print-ready file preparation",
    description:
      "Customer photos turned into print-ready face cutouts with background removed, hair cleaned, white border and cut line added, delivered as 300 DPI PNG, PDF and SVG within 12–24 hours.",
    provider: { "@id": `${SITE.url}/#org` },
    areaServed: SITE.areaServed,
    audience: { "@type": "BusinessAudience", audienceType: "Etsy sellers, Shopify stores and print shops" },
    offers: [
      { "@type": "Offer", name: "Pay as you go", price: prices.face.toFixed(2), priceCurrency: "USD", description: "Per face cutout" },
      { "@type": "Offer", name: "Starter plan", price: prices.starter.toFixed(2), priceCurrency: "USD", description: `Per month, up to ${prices.starterFiles} files` },
      { "@type": "Offer", name: "Growth plan", price: prices.growth.toFixed(2), priceCurrency: "USD", description: `Per month, up to ${prices.growthFiles} files` },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Face Cutout Studio services",
      itemListElement: SERVICES.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.nav, url: abs(`/${s.slug}/`) },
      })),
    },
  },
  faqLd(HOME_FAQ),
]);

const TOC = Object.entries(H.onThisPage) as [string, string][];

/** A [bold lead, rest] pair from content, as used under section headings. */
function Short({ p }: { p: [string, string] }) {
  return (
    <>
      {p[0] && <b>{p[0]}</b>}
      <Rich text={p[1]} />
    </>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd data={ld} />

      {/* HERO: answer first */}
      <section className="hero" aria-labelledby="h1">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 id="h1">
              {H.hero.h1[0]}
              <span className="hl">{H.hero.h1[1]}</span>
            </h1>
            <p className="answer">
              <Rich text={H.hero.answer} />
            </p>
            <div className="cta-row">
              <a className="btn btn-primary" href="#free">
                {H.hero.primaryButton}
              </a>
              <Link className="btn btn-ghost" href={H.hero.secondaryLink}>
                {H.hero.secondaryButton}
              </Link>
            </div>
            <ul className="facts-chips" aria-label="Key facts">
              {H.hero.chips.map(([b, rest]) => (
                <li key={b + rest}>
                  <b>{b}</b>
                  {rest}
                </li>
              ))}
            </ul>
          </div>

          <figure className="hero-fig" style={{ margin: 0 }}>
            <div className="ba-wrap">
              <BeforeAfter before={H.hero.beforeImage} after={H.hero.afterImage} beforeAlt={H.hero.beforeAlt} afterAlt={H.hero.afterAlt} />
              {H.hero.stickers[0] && <span className="sticker">{H.hero.stickers[0]}</span>}
              {H.hero.stickers[1] && <span className="sticker two">{H.hero.stickers[1]}</span>}
            </div>
            <figcaption>{H.hero.caption}</figcaption>
          </figure>
        </div>
      </section>

      <Toc items={TOC} />

      {/* WHAT IS */}
      <section id="what" aria-labelledby="what-h">
        <div className="container def-grid">
          <div className="def">
            <span className="eyebrow">{H.what.eyebrow}</span>
            <h2 id="what-h">{H.what.h2}</h2>
            <p className="big">
              <Rich text={H.what.answer} />
            </p>
            <p>{H.what.listIntro}</p>
            <ul>
              {H.what.list.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
          <KeyFacts title={H.what.factsTitle} facts={H.what.facts} />
        </div>
      </section>

      <CutLine />

      {/* SERVICES */}
      <section id="services" aria-labelledby="svc-h">
        <div className="container">
          <SectionHead eyebrow={H.services.eyebrow} id="svc-h" title={H.services.h2} short={<Short p={H.services.short} />} />
          <div className="bento">
            <a className="tile big" href="#how">
              <span className="tag">{H.services.featuredTag}</span>
              <h3>{H.services.featuredTitle}</h3>
              <p>{H.services.featuredText}</p>
              <div className="mini">
                {H.services.featuredStats.map(([big, small]) => (
                  <div key={big + small}>
                    <strong>{big}</strong>
                    {small}
                  </div>
                ))}
              </div>
              <span className="from">{H.services.featuredPrice}</span>
              <span className="go">{H.services.featuredLinkText}</span>
            </a>
            {SERVICES.map((s) => (
              <Link className="tile" href={`/${s.slug}/`} key={s.slug}>
                <span className="tag">{s.tag}</span>
                <h3>{s.nav}</h3>
                <p>{s.blurb}</p>
                <span className="go">{s.nav} →</span>
              </Link>
            ))}
            <Link className="tile wide" href="/services/">
              <span className="tag">{H.services.lastTileTag}</span>
              <h3>{H.services.lastTileTitle}</h3>
              <span className="go">{H.services.lastTileLinkText}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" aria-labelledby="how-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow={H.how.eyebrow} id="how-h" title={H.how.h2} short={<Short p={H.how.short} />} />
          <ol className="steps">
            {H.how.steps.map(([t, h, p]) => (
              <li key={h}>
                <span className="t">{t}</span>
                <h3>{h}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FILE SPECS */}
      <section id="specs" aria-labelledby="specs-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow={H.specs.eyebrow} id="specs-h" title={H.specs.h2} short={<Short p={H.specs.short} />} />
          <DataTable caption={<Rich text={H.specs.caption} />} head={H.specs.head} rows={H.specs.rows} />
        </div>
      </section>

      {/* PHOTO GUIDE */}
      <section id="photos" aria-labelledby="photos-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow={H.photos.eyebrow} id="photos-h" title={H.photos.h2} short={<Short p={H.photos.short} />} />
          <div className="checks">
            <div className="check good">
              <h3>
                <small>{H.photos.goodLabel}</small>
                {H.photos.goodTitle}
              </h3>
              <ul>
                {H.photos.good.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
            <div className="check bad">
              <h3>
                <small>{H.photos.badLabel}</small>
                {H.photos.badTitle}
              </h3>
              <ul>
                {H.photos.bad.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* TURNAROUND */}
      <section className="dark" id="turnaround" aria-labelledby="ta-h">
        <div className="container night">
          <div>
            <div className="head" style={{ marginBottom: 32 }}>
              <span className="eyebrow">{H.turnaround.eyebrow}</span>
              <h2 id="ta-h">{H.turnaround.h2}</h2>
              <p className="short">
                <Short p={H.turnaround.short} />
              </p>
            </div>
            <div className="clock">
              {H.turnaround.timeline.map(([who, when, what], i) => (
                <div key={i}>
                  <small>{who}</small>
                  <span className="when">{when}</span>
                  <p>{what}</p>
                </div>
              ))}
            </div>
          </div>
          <DataTable caption={<Rich text={H.turnaround.caption} />} head={H.turnaround.tableHead} rows={H.turnaround.rows} />
        </div>
      </section>

      {/* COMPARE */}
      <section id="compare" aria-labelledby="cmp-h">
        <div className="container">
          <SectionHead eyebrow={H.compare.eyebrow} id="cmp-h" title={H.compare.h2} short={<Short p={H.compare.short} />} />
          <DataTable
            usCol={3}
            head={[
              <span className="sr" key="f">
                Factor
              </span>,
              ...H.compare.head,
            ]}
            rows={H.compare.rows}
          />
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" aria-labelledby="price-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead eyebrow={H.pricing.eyebrow} id="price-h" title={H.pricing.h2} short={<Short p={H.pricing.short} />} />
          <div className="plans">
            {HOME_PLANS.map((p) => (
              <Plan key={p.name} {...p} href="#free" />
            ))}
          </div>
          <p className="fine">
            <Rich text={H.pricing.fine} />
          </p>
        </div>
      </section>

      <CutLine />

      {/* AUTHOR */}
      <section id="author" aria-labelledby="author-h">
        <div className="container author">
          <FounderPhoto src={H.author.photo} alt={H.author.photoAlt} />
          <div className="author-copy">
            <span className="eyebrow">{H.author.eyebrow}</span>
            <h2 id="author-h" className="sr">
              About the founder
            </h2>
            <blockquote>{H.author.quote}</blockquote>
            <p>
              <strong style={{ color: "var(--ink)" }}>{SITE.founder}</strong>, <Rich text={H.author.bio} />
            </p>
            <ul className="creds">
              {H.author.creds.map(([b, rest]) => (
                <li key={b + rest}>
                  {b && <b>{b}</b>}
                  {rest}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-h" style={{ paddingTop: 0 }}>
        <div className="container faq-grid">
          <div className="faq-side">
            <span className="eyebrow">{H.faq.eyebrow}</span>
            <h2 id="faq-h">{H.faq.h2}</h2>
            <p className="updated">
              Answers reviewed <time dateTime={SITE.updated}>{SITE.updatedLabel}</time>
            </p>
            <Link className="btn btn-ghost" href="/faq/" style={{ alignSelf: "flex-start" }}>
              See all {FAQ_COUNT} answers
            </Link>
          </div>
          <FaqList items={HOME_FAQ} />
        </div>
      </section>

      <FreeTrialSection />
    </>
  );
}
