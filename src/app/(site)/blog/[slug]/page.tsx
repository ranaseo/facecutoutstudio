import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, Crumbs } from "@/components/ui";
import { FreeTrialSection } from "@/components/FreeTrialSection";
import { getPost, getPosts, renderMarkdown } from "@/lib/blog";
import { readingMinutes } from "@/lib/post-format";
import { dateLabel } from "@/lib/content";
import { SITE, abs, breadcrumbLd, graph, OG_BASE } from "@/lib/site";

export function generateStaticParams() {
  const posts = getPosts().map((p) => ({ slug: p.slug }));
  // Cache Components needs at least one path; with no posts this renders a 404.
  return posts.length ? posts : [{ slug: "no-posts-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return {};
  const path = `/blog/${p.slug}/`;
  return {
    // Long titles go out without the brand suffix so Google shows them whole.
    title: p.title.length > 40 ? { absolute: p.title } : p.title,
    description: p.description,
    alternates: { canonical: path },
    openGraph: { ...OG_BASE,
      type: "article",
      title: p.title,
      description: p.description,
      url: path,
      publishedTime: p.date,
      modifiedTime: p.updated,
      ...(p.cover ? { images: [{ url: p.cover, alt: p.coverAlt }] } : {}),
    },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const path = `/blog/${p.slug}/`;
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Blog", href: "/blog/" },
    { name: p.title, href: path },
  ];
  const ld = graph([
    {
      "@type": "BlogPosting",
      "@id": `${abs(path)}#article`,
      headline: p.title,
      description: p.description,
      url: abs(path),
      mainEntityOfPage: abs(path),
      datePublished: p.date,
      dateModified: p.updated,
      inLanguage: "en-US",
      author: { "@type": "Person", "@id": `${SITE.url}/#founder`, name: SITE.founder, url: abs("/about/") },
      publisher: { "@id": `${SITE.url}/#org` },
      image: abs(p.cover || SITE.ogImage),
    },
    breadcrumbLd(crumbs),
  ]);
  const others = getPosts().filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={ld} />
      <article className="hero page-hero" aria-labelledby="h1">
        <div className="container prose">
          <Crumbs items={crumbs} />
          <h1 id="h1">{p.title}</h1>
          <p className="updated">
            By <Link href="/about/">{SITE.founder}</Link> · <time dateTime={p.date}>{dateLabel(p.date)}</time>
            {p.updated !== p.date && (
              <>
                {" "}
                · Updated <time dateTime={p.updated}>{dateLabel(p.updated)}</time>
              </>
            )}{" "}
            · {readingMinutes(p.body)} min read
          </p>
          {p.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="post-cover" src={p.cover} alt={p.coverAlt} width={1600} height={900} fetchPriority="high" />
          )}
          <div className="post-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.body) }} />
        </div>
      </article>
      {others.length > 0 && (
        <section aria-labelledby="more-h" style={{ paddingTop: 0 }}>
          <div className="container">
            <h2 id="more-h" style={{ marginBottom: 20 }}>
              More guides
            </h2>
            <div className="post-grid">
              {others.map((o) => (
                <Link className="tile post-card" href={`/blog/${o.slug}/`} key={o.slug}>
                  <h3>{o.title}</h3>
                  <p>{o.description}</p>
                  <span className="go">Read →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <FreeTrialSection />
    </>
  );
}
