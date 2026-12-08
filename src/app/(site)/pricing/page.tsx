import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { VisualTags } from "@/components/Visuals";
import { FreeTrialSection } from "@/components/FreeTrialSection";
import { CutLine, DataTable, FaqList, JsonLd, Plan, SectionHead } from "@/components/ui";
import { fill, prices } from "@/lib/content";
import { PRICING } from "@/lib/pricing";
import { SITE, breadcrumbLd, faqLd, graph, serviceLd, webPageLd, OG_BASE } from "@/lib/site";

const PATH = "/pricing/";
const TITLE = "Face Cutout & Print File Design Pricing";
const DESC = fill(
  "Face cutouts from {face}, print files from {print}, sticker sheets {sticker} and Etsy listing sets {etsySet}. Monthly plans from {starter} for {starterFiles} files. No contract, 3 free files.",
);

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: PATH },
  openGraph: { ...OG_BASE, title: TITLE, description: DESC, url: PATH },
};

const P = PRICING;

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Pricing", href: PATH },
];

const ld = graph([
  webPageLd({ path: PATH, title: TITLE, description: DESC, about: `${SITE.url}${PATH}#service` }),
  breadcrumbLd(crumbs),
  serviceLd({
    path: PATH,
    name: "Face Cutout Studio design services",
    serviceType: "Personalized product design services",
    description: DESC,
    offers: [
      { name: "Face cutout", price: String(prices.face), unit: "face" },
      { name: "Print-ready file", price: String(prices.print), unit: "file" },
      { name: "Sticker sheet", price: String(prices.sticker), unit: "sheet" },
      { name: "Tattoo sheet", price: String(prices.tattoo), unit: "sheet" },
      { name: "Etsy listing photo set", price: String(prices.etsySet), unit: "listing" },
      { name: "Shopify product image", price: String(prices.shopify), unit: "image" },
      { name: "Starter plan", price: String(prices.starter), unit: "month" },
      { name: "Growth plan", price: String(prices.growth), unit: "month" },
    ],
  }),
  faqLd(P.faq),
]);

export default function PricingPage() {
  return (
    <>
      <JsonLd data={ld} />
      <PageHero
        crumbs={crumbs}
        title={
          <>
            Pricing for face cutouts, print files and <span className="hl">listing images</span>
          </>
        }
        answer={P.answer}
        secondary={{ label: "Compare plans", href: "#plans" }}
        chips={[
          [fill("From {print}"), "per file"],
          ["No contract", ""],
          ["3 free", "to start"],
        ]}
        visual={<VisualTags />}
      />

      <section id="plans" aria-labelledby="plans-h">
        <div className="container">
          <SectionHead
            id="plans-h"
            title="Which plan should I choose?"
            short={
              <>
                <b>Pay as you go if you get a few orders a week; a monthly plan once you send files most days.</b>{" "}
                {fill("At {face} a face, the Starter plan pays for itself at about {breakeven} face cutouts a month.")}
              </>
            }
          />
          <div className="plans">
            {P.plans.map((p) => (
              <Plan key={p.name} {...p} href={p.href || undefined} />
            ))}
          </div>
          <p className="fine">{P.customNote}</p>
        </div>
      </section>

      <CutLine />

      <section id="services-prices" aria-labelledby="sp-h">
        <div className="container">
          <SectionHead
            id="sp-h"
            title="How much does each service cost?"
            short={
              <>
                <b>Every service has a pay-as-you-go price</b>, and every file also counts toward a monthly plan.
              </>
            }
          />
          <DataTable
            caption="Prices in USD, updated November 2026."
            head={["Service", "Price", "Unit", "Counts toward a plan as"]}
            rows={P.rows.map((r) => [<Link href={r.link} key={r.service}>{r.service}</Link>, r.price, r.unit, r.counts])}
          />
        </div>
      </section>

      <section id="included" aria-labelledby="incl-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead
            id="incl-h"
            title="What's included in every price?"
            short={
              <>
                <b>No hidden extras.</b> These come with every file, on every plan.
              </>
            }
          />
          <div className="incl-grid">
            {P.included.map((i) => (
              <div className="incl" key={i.title}>
                <h3>{i.title}</h3>
                <p>{i.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-h" style={{ paddingTop: 0 }}>
        <div className="container faq-grid">
          <div className="faq-side">
            <span className="eyebrow">FAQ</span>
            <h2 id="faq-h">Questions about pricing</h2>
            <p className="updated">
              Answers reviewed <time dateTime={SITE.updated}>{SITE.updatedLabel}</time>
            </p>
            <Link className="btn btn-ghost" href="/#free" style={{ alignSelf: "flex-start" }}>
              Ask your own question
            </Link>
          </div>
          <FaqList items={P.faq} />
        </div>
      </section>

      <FreeTrialSection />
    </>
  );
}
