import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { DOCS, errorMessage, isDoc, loadDoc } from "@/lib/server/content-admin";
import { JsonEditor } from "@/components/backend/JsonEditor";
import { TokenHelp } from "@/components/backend/TokenHelp";
import { saveDocAction, uploadSiteImage } from "../actions";

export const metadata: Metadata = { title: "Edit content" };

const VIEW: Record<string, string> = { prices: "/pricing/", settings: "/contact/", home: "/", pricing: "/pricing/", faq: "/faq/", portfolio: "/portfolio/" };
const ROOT_KEY: Record<string, string> = { faq: "faqGroups" };

export default async function EditDoc({ params }: { params: Promise<{ doc: string }> }) {
  await requireAdmin();
  const { doc } = await params;
  if (!isDoc(doc) || doc === "services") notFound();
  let loaded: Awaited<ReturnType<typeof loadDoc>> | null = null;
  let error = "";
  try {
    loaded = await loadDoc(doc);
  } catch (e) {
    error = errorMessage(e);
  }
  const showTokens = doc !== "prices" && doc !== "settings";
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/content/">
            ← Pages &amp; prices
          </Link>
          <h1>{DOCS[doc].title}</h1>
          <p>{DOCS[doc].about}</p>
        </div>
        <a className="btn btn-ghost btn-sm" href={VIEW[doc]} target="_blank" rel="noopener">
          View on site ↗
        </a>
      </div>
      {error && <p className="msg err">{error}</p>}
      {loaded && (
        <div className={showTokens ? "bk-two" : undefined}>
          <div className="bk-card">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <JsonEditor initial={loaded.data as any} action={saveDocAction} hidden={{ doc, sha: loaded.sha ?? "" }} rootKey={ROOT_KEY[doc]} uploadImage={uploadSiteImage} />
          </div>
          {showTokens && (
            <div style={{ position: "sticky", top: 20 }}>
              <TokenHelp />
            </div>
          )}
        </div>
      )}
    </>
  );
}
