import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, Crumbs } from "@/components/ui";
import { FreeTrialSection } from "@/components/FreeTrialSection";
import { getPosts } from "@/lib/blog";
import { readingMinutes } from "@/lib/post-format";
import { dateLabel } from "@/lib/content";
import { SITE, abs, breadcrumbLd, graph, webPageLd } from "@/lib/site";

const PATH = "/blog/";
const TITLE = "Blog: Face Cutout and Print File Guides";
const DESC = "Guides for Etsy sellers, Shopify stores and print shops on customer photos, print files, Cricut cutting and listing images for personalized party products.";

export const metadata: Metadata = { title: TITLE, description: DESC, alternates: { canonical: PATH }, openGraph: { title: TITLE, description: DESC, url: PATH } };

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
      <FreeTrialSection />
    </>
  );
}
