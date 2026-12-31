import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { FounderPhoto } from "@/components/FounderPhoto";
import { HOME } from "@/lib/home";
import { VisualStack } from "@/components/Visuals";
import { FreeTrialSection } from "@/components/FreeTrialSection";
import { CutLine, JsonLd, KeyFacts, SectionHead } from "@/components/ui";
import { SITE, breadcrumbLd, graph, webPageLd, OG_BASE } from "@/lib/site";

const PATH = "/about/";
const TITLE = "About Us and Founder Sorowar Hossain";
const DESC =
  "Face Cutout Studio is a design studio in Dhaka, Bangladesh, founded by Sorowar Hossain. We prepare print-ready face cutouts and party files for sellers.";

export const metadata: Metadata = { title: TITLE, description: DESC, alternates: { canonical: PATH }, openGraph: { ...OG_BASE, title: TITLE, description: DESC, url: PATH } };

const crumbs = [
  { name: "Home", href: "/" },
  { name: "About", href: PATH },
];

const ld = graph([
  { ...webPageLd({ path: PATH, title: TITLE, description: DESC, about: `${SITE.url}/#org` }), "@type": "AboutPage" },
  breadcrumbLd(crumbs),
]);

const VALUES: [string, string][] = [
  ["Print-ready means print-ready", "Files are set to your size, resolution and cut line, so you can print without opening an editor."],
  ["Your customers stay yours", "We never contact your customers, and nothing on a file points to us."],
  ["Ready when you wake up", "We work during US night hours, so evening orders are waiting in the morning."],
  ["Checked against the order", "Every name, date and size is checked against your order sheet before delivery."],
  ["Honest about photos", "If a photo is too poor to print at the size ordered, we tell you before we design it."],
  ["Photos kept private", "Customer photos are used only for your order and deleted after delivery."],
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={ld} />
      <PageHero
        crumbs={crumbs}
        title={
          <>
            About <span className="hl">Face Cutout Studio</span>
          </>
        }
        answer="Face Cutout Studio is a design studio in Dhaka, Bangladesh, founded by Sorowar Hossain. We turn customer photos into print-ready face cutouts, sticker and tattoo sheets, print files and listing images for Etsy sellers, Shopify stores and print shops in the US, Canada, the UK and Australia."
        secondary={{ label: "See services", href: "/services/" }}
        chips={[
          ["Dhaka", "Bangladesh"],
          ["US night", "hours"],
          ["7", "services"],
        ]}
        visual={<VisualStack />}
      />

      <section id="story" aria-labelledby="story-h">
        <div className="container def-grid">
          <div className="def">
            <h2 id="story-h">Why does Face Cutout Studio exist?</h2>
            <p className="big">
              Personalized party products sell well, but every order needs its own design. A shop that gets twenty photo orders in a
              day has twenty files to cut out, clean and set up before anything can be printed.
            </p>
            <p>
              Our founder, Sorowar Hossain, has spent more than 10 years editing photos in Photoshop: face cutouts, retouching and
              vector work. Face Cutout Studio puts that experience to work for sellers, so they can take more orders without hiring
              a designer.
            </p>
            <p className="more">
              <Link href="/#how">See how an order works →</Link>
            </p>
          </div>
          <KeyFacts
            title="Face Cutout Studio: key facts"
            facts={[
              ["Founder", SITE.founder],
              ["Location", "Dhaka, Bangladesh"],
              ["Clients", "Etsy sellers, Shopify stores, print shops"],
              ["Countries served", "United States, Canada, United Kingdom, Australia"],
              ["Working hours", "US night hours; files ready by 7 AM Eastern"],
              ["Language", "English"],
              ["Contact", SITE.email],
            ]}
          />
        </div>
      </section>

      <CutLine />

      <section id="founder" aria-labelledby="founder-h">
        <div className="container author">
          <FounderPhoto src={HOME.author.photo} alt={HOME.author.photoAlt} />
          <div className="author-copy">
            <span className="eyebrow">Founder</span>
            <h2 id="founder-h">Who is behind Face Cutout Studio?</h2>
            <p>
              <strong style={{ color: "var(--ink)" }}>{SITE.founder}</strong> is the founder and lead designer. He is a Photoshop
              expert with more than 10 years of photo editing experience, and he takes on the photos that need the most care: face
              cutouts with loose hair, retouching and clean-ups, and vector work such as tracing, line art, flat colour vectors and
              raster-to-vector conversion.
            </p>
            <ul className="creds">
              <li>
                <b>10+</b> years in Photoshop
              </li>
              <li>Face cutouts &amp; photo editing</li>
              <li>Vector tracing &amp; line art</li>
              <li>Flat colour vectors</li>
              <li>Raster to vector</li>
            </ul>
            <p className="more">
              <Link href="/contact/">Have a tricky photo? Get in touch →</Link>
            </p>
          </div>
        </div>
      </section>

      <section id="values" aria-labelledby="values-h" style={{ paddingTop: 0 }}>
        <div className="container">
          <SectionHead
            id="values-h"
            title="How do we work?"
            short={
              <>
                <b>Six rules</b> we follow on every order.
              </>
            }
          />
          <div className="incl-grid">
            {VALUES.map(([h, p]) => (
              <div className="incl" key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FreeTrialSection />
    </>
  );
}
