import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { DOCS, loadDoc } from "@/lib/server/content-admin";
import { errorMessage } from "@/lib/server/content-admin";

export const metadata: Metadata = { title: "Pages & prices" };

export default async function ContentIndex() {
  await requireAdmin();
  let services: { slug: string; nav: string }[] = [];
  let error = "";
  try {
    services = (await loadDoc("services")).data as { slug: string; nav: string }[];
  } catch (e) {
    error = errorMessage(e);
  }
  const docs = (["prices", "settings", "home", "pricing", "faq"] as const).map((k) => [k, DOCS[k]] as const);
  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Pages &amp; prices</h1>
          <p>Edit the text and prices on the website. Each save goes live in about 1–2 minutes.</p>
        </div>
      </div>
      {error && <p className="msg err">{error}</p>}
      <div className="bk-grid">
        {docs.map(([k, d]) => (
          <Link className="bk-stat" href={`/admin/content/${k}/`} key={k}>
            <b style={{ color: "var(--ink)", fontSize: 17 }}>{d.title}</b>
            <span>{d.about}</span>
          </Link>
        ))}
      </div>
      <div className="bk-card" style={{ marginTop: 18 }}>
        <h2>Service pages</h2>
        <table className="bk-table">
          <tbody>
            {services.map((s) => (
              <tr key={s.slug}>
                <td>
                  <Link href={`/admin/content/services/${s.slug}/`}>{s.nav}</Link>
                </td>
                <td>
                  <a href={`/${s.slug}/`} target="_blank" rel="noopener">
                    /{s.slug}/ ↗
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="msg info" style={{ marginTop: 18 }}>
        The homepage hero, File specs, About, Contact and legal pages are still edited in the code. Ask Claude to change them.
      </p>
    </>
  );
}
