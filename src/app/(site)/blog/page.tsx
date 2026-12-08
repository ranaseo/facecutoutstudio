import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, Crumbs } from "@/components/ui";
import { FreeTrialSection } from "@/components/FreeTrialSection";
import { getPosts } from "@/lib/blog";
import { readingMinutes } from "@/lib/post-format";
import { dateLabel } from "@/lib/content";
import { SITE, abs, breadcrumbLd, graph, webPageLd, OG_BASE } from "@/lib/site";

const PATH = "/blog/";
const TITLE = "Blog: Face Cutout and Print File Guides";
const DESC = "Guides for Etsy sellers, Shopify stores and print shops on customer photos, print files, Cricut cutting and listing images for personalized party products.";

export const metadata: Metadata = { title: TITLE, description: DESC, alternates: { canonical: PATH }, openGraph: { ...OG_BASE, title: TITLE, description: DESC, url: PATH } };

export default function BlogIndex() {
  const posts = getPosts();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Blog", href: PATH },
  ];
  const ld = graph([
    { ...webPageLd({ path: PATH, title: TITLE, description: DESC }), "@type": "CollectionPage" },
    breadcrumbLd(crumbs),
    {
      "@type": "Blog",
      "@id": `${SITE.url}${PATH}#blog`,
      name: "Face Cutout Studio blog",
      url: abs(PATH),
      publisher: { "@id": `${SITE.url}/#org` },
      blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: abs(`/blog/${p.slug}/`), datePublished: p.date })),
    },
  ]);
  return (
    <>
      <JsonLd data={ld} />
      <section className="hero page-hero" aria-labelledby="h1">
        <div className="container">
          <Crumbs items={crumbs} />
          <h1 id="h1" style={{ marginTop: 14 }}>
            Guides for <span className="hl">personalized product sellers</span>
          </h1>
          <p className="answer" style={{ maxWidth: 760 }}>
            Practical guides on customer photos, print-ready files, Cricut cutting and listing images, written from the files we prepare every day.
          </p>
        </div>
      </section>
      <section aria-label="Posts" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="post-grid">
            {posts.map((p) => (
              <Link className="tile post-card" href={`/blog/${p.slug}/`} key={p.slug}>
                {p.cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover} alt={p.coverAlt} loading="lazy" />
                )}
                <span className="tag">
                  <time dateTime={p.date}>{dateLabel(p.date)}</time> · {readingMinutes(p.body)} min read
                </span>
                <h2>{p.title}</h2>
                <p>{p.description}</p>
                <span className="go">Read the guide →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section aria-labelledby="about-blog-h" style={{ paddingTop: 0 }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <h2 id="about-blog-h">What these guides cover</h2>
          <p>
            Most problems with a personalized order start before any design work: a blurry screenshot from a buyer, a sticker
            sheet that will not register on the cutting mat, a cup wrap made at the wrong size. These guides deal with those
            problems one at a time, using what we see in the customer photos and files we prepare each day.
          </p>
          <p>
            Each guide is written for sellers who make the product themselves, whether on a Cricut or Silhouette at home, a
            sublimation press or through a print shop. For quick numbers, such as sticker sheet counts or tattoo sizes, the{" "}
            <Link href="/file-specs/">file specs page</Link> has the tables. Questions about ordering, revisions and photo
            privacy are answered on the <Link href="/faq/">FAQ page</Link>.
          </p>
        </div>
      </section>
      <FreeTrialSection />
    </>
  );
}
