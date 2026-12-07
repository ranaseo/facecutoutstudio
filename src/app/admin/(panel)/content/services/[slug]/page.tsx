import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { errorMessage, loadDoc } from "@/lib/server/content-admin";
import { JsonEditor } from "@/components/backend/JsonEditor";
import { TokenHelp } from "@/components/backend/TokenHelp";
import { saveServiceAction } from "../../actions";

export const metadata: Metadata = { title: "Edit service page" };

export default async function EditService({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  let item: Record<string, unknown> | undefined;
  let sha: string | null = null;
  let error = "";
  try {
    const d = await loadDoc("services");
    sha = d.sha;
    item = (d.data as Record<string, unknown>[]).find((s) => s.slug === slug);
    if (!item) notFound();
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e;
    error = errorMessage(e);
  }
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/content/">
            ← Pages &amp; prices
          </Link>
          <h1>{(item?.nav as string) ?? "Service page"}</h1>
          <p>Every text block on this service page, top to bottom.</p>
        </div>
        <a className="btn btn-ghost btn-sm" href={`/${slug}/`} target="_blank" rel="noopener">
          View on site ↗
        </a>
      </div>
      {error && <p className="msg err">{error}</p>}
      {item && (
        <div className="bk-two">
          <div className="bk-card">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <JsonEditor initial={item as any} action={saveServiceAction} hidden={{ slug, sha: sha ?? "" }} />
          </div>
          <div style={{ position: "sticky", top: 20 }}>
            <TokenHelp />
          </div>
        </div>
      )}
    </>
  );
}
